#!/usr/bin/env node
// Node 18+. No package installation or network calls at startup.
const fs = require('node:fs')
const path = require('node:path')
const validate = require('./validate.cjs')
const html = require('./viewer.cjs')
const { frame, describe } = require('./scene.cjs')()
const { rasterizer, checkMedia, video } = require('./media.cjs')
const help = `Trace · Render one lesson offline
  node render.cjs LESSON.json --check
  node render.cjs LESSON.json --out NEW_DIRECTORY [--formats html,svg,png,mp4] [--voice TRACK.wav] [--alternate]

Default: html,svg plus the source and a text alternative. Use --formats svg for a diagram only.
PNG and MP4 add a rasterizer. MP4 also needs FFmpeg with libx264 and FFprobe.
An optional narration track must match the lesson duration. Without one, the movie is silent.
See references/authoring.md inside the skill.`

function parse(args) {
  if (!args.length || args.includes('--help')) return null
  const [file, ...flags] = args
  const options = { file, formats: ['html', 'svg'] }
  for (let j = 0; j < flags.length; j++) {
    const arg = flags[j]
    if (arg === '--alternate') {
      options.alternate = true
      continue
    }
    if (arg === '--check') {
      options.check = true
      continue
    }
    if (!['--formats', '--out', '--voice'].includes(arg)) throw Error('Unexpected option ' + arg)
    const v = flags[++j]
    if (!v || v.startsWith('--')) throw Error('Missing value after ' + arg)
    if (arg === '--formats') options.formats = v.split(',')
    else options[arg.slice(2)] = path.resolve(v)
  }
  if (options.formats.some((v) => !['html', 'svg', 'png', 'mp4'].includes(v)))
    throw Error('Allowed formats: html,svg,png,mp4')
  if (!options.out && !options.check) throw Error('Choose a new directory with --out, or use --check')
  if (options.voice && !options.formats.includes('mp4')) throw Error('--voice requires --formats mp4')
  return options
}
function timings(d) {
  const stamp = (t) => new Date(t * 1000).toISOString().slice(11, 19) + '.000'
  let elapsed = 0,
    cues = 'WEBVTT\n\n'
  const transcript = [d.title, d.note, d.comparison?.labels[0] || '', '']
  for (const [i, s] of d.steps.entries()) {
    const start = stamp(elapsed)
    elapsed += s.seconds
    const range = start + ' --> ' + stamp(elapsed)
    const caption = s.caption.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    cues += range + '\n' + caption + '\n\n'
    transcript.push(range + ' · ' + s.id, describe(d, i), '')
  }
  transcript.push(...d.sources, '')
  return { seconds: elapsed, cues, transcript: transcript.join('\n') }
}
async function run(args) {
  const opts = parse(args)
  if (!opts) return console.log(help)
  if (fs.statSync(opts.file).size > 524288) throw Error('Lesson JSON exceeds 512 KiB')
  const d = validate(JSON.parse(fs.readFileSync(opts.file, 'utf8')))
  if (opts.alternate) {
    if (!d.comparison) throw Error('--alternate needs a comparison in the lesson')
    const initial = d.steps
    d.steps = d.comparison.steps
    d.comparison.steps = initial
    d.comparison.labels.reverse()
  }
  const { seconds, cues, transcript } = timings(d)
  const summary = d.steps.length + ' steps, ' + seconds + ' seconds, poster ' + d.poster
  if (opts.check) return console.log('Valid lesson layout · ' + summary)
  const { out, formats, voice } = opts
  const movie = formats.includes('mp4')
  if (fs.existsSync(out)) throw Error('Choose a new output folder. Refusing to overwrite ' + out)
  const render = movie || formats.includes('png') ? rasterizer(d) : null
  if (movie) checkMedia(voice, seconds)
  const poster = frame(
    d,
    d.steps.findIndex((s) => s.id === d.poster)
  )
  fs.mkdirSync(path.dirname(out), { recursive: true })
  const stage = fs.mkdtempSync(path.join(path.dirname(out), '.trace-'))
  const put = (ext, data) => fs.writeFileSync(path.join(stage, 'trace.' + ext), data, { flag: 'wx' })
  try {
    put('json', JSON.stringify(d, null, 2) + '\n')
    put('txt', transcript)
    if (formats.includes('svg')) put('svg', poster)
    if (formats.includes('html')) put('html', html(d))
    if (formats.includes('png')) put('png', render(poster).asPng())
    if (movie) {
      put('vtt', cues)
      await video(d, render, path.join(stage, 'trace.mp4'), voice, seconds)
    }
    if (fs.existsSync(out))
      throw Error('Output folder was created by another process. Choose a different path.')
    fs.renameSync(stage, out)
    console.log(
      'Rendered ' +
        out +
        ' · ' +
        summary +
        ' · ' +
        formats.join(', ') +
        (movie ? (voice ? ' (WAV narration)' : ' (silent with captions)') : '')
    )
  } finally {
    fs.rmSync(stage, { recursive: true, force: true })
  }
}
if (require.main === module)
  run(process.argv.slice(2)).catch((err) => {
    console.error('Trace: ' + err.message)
    process.exitCode = 1
  })
module.exports = { run, timings }
