const fs = require('node:fs')
const path = require('node:path')
const { spawn, spawnSync } = require('node:child_process')
const { once } = require('node:events')
const { frame } = require('./scene.cjs')()

function rasterizer(d) {
  const dep = '@resvg/resvg-js'
  let Resvg
  try {
    const file = require.resolve(dep, { paths: [path.resolve('.trace-tools'), __dirname] })
    Resvg = require(file).Resvg
  } catch (err) {
    throw Error(
      'PNG and MP4 need the optional rasterizer. In the current directory run npm install --no-save --prefix .trace-tools @resvg/resvg-js@2.6.2, or use --formats html,svg. ' +
        err.message
    )
  }
  // A system-wide font scan for every frame can dominate video rendering.
  const windows = process.env.WINDIR || 'C:/Windows'
  const latin = [
    '/System/Library/Fonts/Supplemental/Arial.ttf',
    '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
    windows + '/Fonts/arial.ttf',
    windows + '/Fonts/arialbd.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf',
    '/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf',
  ].filter((f) => fs.existsSync(f))
  const cjk = [
    '/System/Library/Fonts/Hiragino Sans GB.ttc',
    windows + '/Fonts/msyh.ttc',
    windows + '/Fonts/msyhbd.ttc',
    '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
    '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',
  ].filter((f) => fs.existsSync(f))
  const extra = process.env.TRACE_FONTS ? process.env.TRACE_FONTS.split(path.delimiter) : []
  for (const f of extra) if (!fs.existsSync(f)) throw Error('Missing TRACE_FONTS file ' + f)
  const needsCJK = /\p{Script=Han}/u.test(JSON.stringify(d))
  const fontFiles = [...extra, ...latin, ...(needsCJK ? cjk : [])]
  const loadSystemFonts = !latin.length || (needsCJK && !cjk.length && !extra.length)
  if (loadSystemFonts)
    console.warn(
      'Scanning system fonts. Check all labels in the output. Set TRACE_FONTS to include additional fonts.'
    )
  const font = { fontFiles, loadSystemFonts, defaultFontFamily: 'Arial', sansSerifFamily: 'DejaVu Sans' }
  return (svg) => new Resvg(svg, { font }).render()
}

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true })
  if (r.error?.code === 'ENOENT')
    throw Error('MP4 requires ' + cmd + ' on PATH. Install FFmpeg with FFprobe or omit mp4.')
  if (r.error || r.status !== 0) throw Error(cmd + ' failed: ' + (r.error?.message || r.stderr.trim()))
  return r.stdout
}

function checkMedia(voice, seconds) {
  const encoders = run('ffmpeg', ['-v', 'error', '-encoders'])
  if (!/\blibx264\b/.test(encoders)) throw Error('MP4 needs an FFmpeg build with libx264')
  run('ffprobe', ['-version'])
  if (!voice) return
  if (!fs.statSync(voice).isFile()) throw Error('Expected a WAV file for --voice')
  const duration = Number(
    run('ffprobe', [
      '-v',
      'error',
      '-f',
      'wav',
      '-show_entries',
      'format=duration',
      '-of',
      'default=nw=1:nk=1',
      voice,
    ])
  )
  if (!Number.isFinite(duration) || Math.abs(duration - seconds) > 0.25) {
    throw Error(
      'Narration lasts ' + duration + ' seconds. Match the ' + seconds + '-second timeline (±0.25 seconds).'
    )
  }
}

async function video(d, render, output, voice, seconds) {
  const fps = 24
  const args = [
    '-v',
    'error',
    '-nostdin',
    '-n',
    '-f',
    'rawvideo',
    '-s',
    '1280x720',
    '-pix_fmt',
    'rgba',
    '-r',
    String(fps),
    '-i',
    'pipe:0',
  ]
  if (voice)
    args.push(
      '-f',
      'wav',
      '-i',
      voice,
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-af',
      'apad',
      '-c:a',
      'aac',
      '-b:a',
      '160k'
    )
  args.push(
    '-t',
    String(seconds),
    '-vf',
    'scale=in_range=full:out_range=tv:out_color_matrix=bt709',
    '-colorspace',
    'bt709',
    '-color_trc',
    'bt709',
    '-color_primaries',
    'bt709',
    '-c:v',
    'libx264',
    '-crf',
    '18',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    output
  )
  const proc = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true })
  const exit = once(proc, 'close')
  const stream = proc.stdin
  let pipeError
  stream.on('error', (err) => {
    pipeError = err
  })
  try {
    for (const [i, s] of d.steps.entries()) {
      let pixels
      const moves = i > 0 && JSON.stringify(s.positions) !== JSON.stringify(d.steps[i - 1].positions)
      for (let n = 0; n < fps * s.seconds; n++) {
        if (pipeError) throw pipeError
        if (!n || (moves && n <= 17)) {
          const t = moves ? n / 17 : 1
          pixels = render(frame(d, i, t)).pixels
        }
        if (!stream.write(pixels)) await once(stream, 'drain')
      }
    }
    stream.end()
    const [status] = await exit
    if (status !== 0) throw Error('FFmpeg stopped with status ' + status)
  } catch (e) {
    proc.kill()
    await exit.catch(() => {})
    throw e
  }
  const check = JSON.parse(
    run('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration:stream=codec_name,width,height,nb_frames',
      '-of',
      'json',
      output,
    ])
  )
  const streamInfo = check.streams.find((t) => t.codec_name === 'h264')
  if (
    streamInfo?.width !== 1280 ||
    streamInfo.height !== 720 ||
    +streamInfo.nb_frames !== fps * seconds ||
    Math.abs(+check.format.duration - seconds) > 0.1 ||
    (voice && !check.streams.some((t) => t.codec_name === 'aac'))
  ) {
    throw Error('Rendered video failed duration, stream or frame-count checks')
  }
}

module.exports = { rasterizer, checkMedia, video }
