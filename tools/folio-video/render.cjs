'use strict'

const assert = require('node:assert/strict')
const { spawn, execFileSync } = require('node:child_process')
const { once } = require('node:events')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { loadImage } = require('@napi-rs/canvas')
const { chromium } = require('playwright-core')
const storyboard = require('./draw.cjs')
const score = require('./sound.cjs')

const seconds = 22, fps = 30, rate = 48000
const taps = [17.68, 18.23, 18.98, 19.53]
const folder = path.join(__dirname, '../../docs/folio')
const out = path.resolve(process.argv[2] || path.join(folder, 'media'))
const output = zh => path.join(out, zh ? 'folio.zh-CN.mp4' : 'folio.mp4')

async function capture(browser, zh) {
  const width = 390, height = zh ? 804 : 846
  const page = await browser.newPage({
    viewport: { width, height }, deviceScaleFactor: 2, offline: true,
    hasTouch: true, isMobile: true, reducedMotion: 'reduce'
  })
  const file = path.join(folder, zh ? 'read.zh-CN.html' : 'read.html')
  await page.goto(pathToFileURL(file).href, { waitUntil: 'networkidle' })
  const fig = await page.locator('#paths').boundingBox()
  assert(fig.y > 0 && fig.y + fig.height < height, 'Check the figure on the phone')
  const grab = async () => loadImage(await page.screenshot({ animations: 'disabled' }))
  const shots = [await grab()], clicks = []
  for (const [i, time] of taps.entries()) {
    const side = i < 2 ? 'set' : 'toggle'
    const button = page.locator('[data-action="' + side + '"]')
    const b = await button.boundingBox()
    await button.tap()
    // Chrome paints a native tap highlight even with CSS animation disabled.
    await page.waitForTimeout(350)
    clicks.push({ time, side, x: b.x + b.width / 2, y: b.y + b.height / 2 })
    shots.push(await grab())
  }
  assert.deepEqual(await page.locator('.current').allTextContents(), zh ? ['已读', '未读'] : ['Read', 'Unread'])
  assert.deepEqual(await page.locator('.track .total').allTextContents(), ['2', '2'])
  await page.close()
  return { width, height, shots, clicks }
}

async function encode(zh, draw, sound) {
  const dest = output(zh)
  const cover = path.join(out, zh ? 'cover.zh-CN.png' : 'cover.png')
  fs.writeFileSync(cover, draw(12, true).toBuffer('image/png'))
  const encoder = spawn('ffmpeg', [
    '-loglevel', 'error', '-y',
    '-f', 'rawvideo', '-s', '1920x1080', '-pix_fmt', 'rgba', '-r', String(fps), '-i', 'pipe:0',
    '-f', 'f32le', '-ar', String(rate), '-ac', '2', '-i', sound,
    '-vf', 'scale=out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-g', '60',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart',
    '-metadata', 'title=' + (zh ? 'Folio · 一封邮件，连点两次。' : 'Folio · One email. Two clicks.'), dest
  ], { stdio: ['pipe', 'inherit', 'inherit'] })
  const done = once(encoder, 'close')
  for (let i = 0; i < fps * seconds; i++) {
    const frame = draw(i / fps).data()
    if (!encoder.stdin.write(frame)) await once(encoder.stdin, 'drain')
  }
  encoder.stdin.end()
  assert.equal((await done)[0], 0, 'Encoding failed')
  const data = fs.readFileSync(dest)
  assert(data.indexOf('moov') > 0 && data.indexOf('moov') < data.indexOf('mdat'))
  const info = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-show_streams', '-of', 'json', dest
  ], { encoding: 'utf8' }))
  const [v, a] = info.streams
  assert.deepEqual([v.codec_name, v.pix_fmt, v.width, v.height, Number(v.nb_frames), Number(v.duration)],
    ['h264', 'yuv420p', 1920, 1080, seconds * fps, seconds])
  assert.deepEqual([a.codec_name, Number(a.sample_rate), a.channels, Number(a.duration)], ['aac', rate, 2, seconds])
  console.log(dest, data.length)
}

function loop() {
  const gif = path.join(out, 'folio.gif')
  const filters = [
    'fps=7,scale=640:360:flags=lanczos,split[a][b]',
    '[a]palettegen=max_colors=48:stats_mode=diff[p]',
    '[b][p]paletteuse=dither=none:diff_mode=rectangle'
  ]
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', output(false), '-filter_complex',
    filters.join(';'), '-loop', '0', gif], { stdio: 'inherit' })
  console.log(gif, fs.statSync(gif).size)
}

async function main() {
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  let phones
  try {
    phones = await Promise.all([capture(browser, false), capture(browser, true)])
  } finally {
    await browser.close()
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'folio-sound-'))
  try {
    const sound = path.join(tmp, 'score.f32le')
    fs.writeFileSync(sound, score(seconds, rate, taps))
    for (const zh of [false, true]) await encode(zh, storyboard(zh, phones[Number(zh)]), sound)
    loop()
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
}

main().catch(error => { console.error(error); process.exitCode = 1 })
