const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { spawnSync } = require('node:child_process')
const { pathToFileURL } = require('node:url')
const root = path.join(__dirname, '..', 'skills', 'trace-concept')
const gallery = path.join(__dirname, '..', 'examples', 'trace', 'engine')
const { cases } = require('../examples/trace/engine/make.cjs')
const validate = require('../skills/trace-concept/scripts/validate.cjs')
const html = require('../skills/trace-concept/scripts/viewer.cjs')
const { frame } = require('../skills/trace-concept/scripts/scene.cjs')()
const { timings } = require('../skills/trace-concept/scripts/render.cjs')
const cache = require('../skills/trace-concept/samples/cache.json')
const basis = require('../skills/trace-concept/samples/basis.zh.json')

function tmp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'trace-lesson-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  return dir
}
function invoke(cwd, args, script = path.join(root, 'scripts', 'render.cjs'), env = process.env) {
  return spawnSync(process.execPath, [script, ...args], { cwd, env, encoding: 'utf8', timeout: 120000 })
}
function relay() {
  return {
    lang: 'en',
    title: 'Who holds the baton?',
    note: 'One handoff on a relay team.',
    sources: ['Assume that A hands the baton to B exactly once.'],
    view: 'route',
    stations: ['Ada', 'Ben'],
    objects: ['Baton'],
    poster: 'pass',
    steps: [
      {
        id: 'start',
        label: 'Ada starts.',
        caption: 'Who gets the baton next?',
        positions: [0],
        seconds: 2,
        pause: true,
      },
      {
        id: 'pass',
        label: 'Ben takes over.',
        caption: 'Ada passes the baton to Ben.',
        positions: [1],
        seconds: 2,
      },
    ],
  }
}

test('independent copy renders a new subject with no project dependencies', (t) => {
  const dir = tmp(t),
    installed = path.join(dir, 'installed skill')
  fs.cpSync(root, installed, { recursive: true })
  const file = path.join(dir, 'relay.json'),
    target = path.join(dir, 'new run')
  fs.writeFileSync(file, JSON.stringify(relay()))
  const env = { ...process.env, HOME: dir, USERPROFILE: dir, NODE_PATH: '', NODE_OPTIONS: '' }
  const run = () => invoke(dir, [file, '--out', target], path.join(installed, 'scripts', 'render.cjs'), env)
  const r = run()
  assert.equal(r.status, 0, r.stderr)
  assert.deepEqual(fs.readdirSync(target).sort(), ['trace.html', 'trace.json', 'trace.svg', 'trace.txt'])
  const saved = (ext) => fs.readFileSync(path.join(target, 'trace.' + ext), 'utf8')
  assert.deepEqual(JSON.parse(saved('json')), relay())
  assert.match(saved('txt'), /Baton → Ben/)
  assert.match(saved('svg'), /Ben takes over/)
  assert.ok(saved('html').includes('Ada starts.'))
  assert.ok(!saved('html').includes(dir))
  const before = saved('svg')
  assert.equal(run().status, 1)
  assert.equal(saved('svg'), before)
})

test('every bundled sample matches its model and gallery files', () => {
  for (const [name, generate] of cases) {
    const d = validate(generate())
    const sample = path.join(root, 'samples', name)
    assert.deepEqual(require(sample), d)
    const stem = path.join(gallery, name.slice(0, -5))
    assert.equal(fs.readFileSync(stem + '.html', 'utf8'), html(d))
    assert.equal(
      fs.readFileSync(stem + '.svg', 'utf8'),
      frame(
        d,
        d.steps.findIndex((s) => s.id === d.poster)
      )
    )
    for (const small of [true, false]) {
      for (let i = 0; i < d.steps.length; i++) {
        const drawn = frame(d, i, 1, small)
        assert.doesNotMatch(drawn, /NaN|undefined|Infinity/)
        assert.equal(drawn, frame(d, i, 1, small))
      }
    }
  }
})

test('one condition changes the cache model only from the second lookup', (t) => {
  const dir = tmp(t)
  assert.deepEqual(cache.steps.slice(0, 5), cache.comparison.steps.slice(0, 5))
  assert.equal(cache.steps[5].state[1], '$7')
  assert.equal(cache.comparison.steps[5].state[1], 'Empty')
  for (const [alternate, expected] of [
    [false, '1 read'],
    [true, '2 reads'],
  ]) {
    const output = alternate ? 'second' : 'first'
    const r = invoke(dir, [
      path.join(root, 'samples', 'cache.json'),
      '--out',
      output,
      '--formats',
      'svg',
      ...(alternate ? ['--alternate'] : []),
    ])
    assert.equal(r.status, 0, r.stderr)
    const data = JSON.parse(fs.readFileSync(path.join(dir, output, 'trace.json')))
    assert.equal(data.steps.at(-1).state.at(-1), expected)
    assert.equal(fs.existsSync(path.join(dir, output, 'trace.html')), false)
    assert.equal(fs.readFileSync(path.join(dir, output, 'trace.svg'), 'utf8'), frame(data, 6))
  }
})

test('the destination stays fixed while the number of grid steps changes', () => {
  for (const [i, expected] of [
    [1, [3, 2]],
    [3, [1, 2]],
    [5, [1, 1]],
  ]) {
    const [target, right, up] = basis.steps[i].positions
    assert.deepEqual(target, [0, 0, 3, 2])
    assert.deepEqual([target[2] / right[2], target[3] / up[3]], expected)
    assert.match(basis.steps[i].caption, new RegExp(expected.join(', ')))
  }
  assert.notEqual(frame(basis, 3, 0), frame(basis, 3, 1))
})

test('validation fails before writing incomplete or clipped lessons', (t) => {
  const dir = tmp(t)
  for (const edit of [
    (d) => {
      d.steps = []
    },
    (d) => {
      d.steps[0].seconds = 0
    },
    (d) => {
      d.steps[1].id = d.steps[0].id
    },
    (d) => {
      d.poster = 'unknown'
    },
    (d) => {
      d.steps[0].positions = [9]
    },
    (d) => {
      d.steps[0].state = ['missing']
    },
    (d) => {
      d.steps[1].pause = true
    },
    (d) => {
      d.steps[0].caption = 'w'.repeat(90)
    },
    (d) => {
      d.sources = []
    },
    (d) => {
      d.stations[0] = 'X'.repeat(40)
    },
    (d) => {
      d.steps[0].unexpected = true
    },
  ]) {
    const d = relay()
    edit(d)
    assert.throws(() => validate(d))
  }
  const bad = structuredClone(cache)
  bad.comparison.steps[0].id = 'other'
  assert.throws(() => validate(bad), /Align/)
  const edge = structuredClone(basis)
  edge.steps[1].positions[1][0] = 4.1
  assert.throws(() => validate(edge), /vectors/)
  fs.writeFileSync(path.join(dir, 'empty.json'), '{}')
  assert.equal(invoke(dir, ['empty.json', '--out', 'invalid']).status, 1)
  assert.equal(fs.existsSync(path.join(dir, 'invalid')), false)
})

test('captions and text labels survive markup and angle brackets as plain text', () => {
  const d = relay()
  d.steps[1].caption = 'A < B & C > D'
  d.note = '</script><img src="x"> and </details>'
  const page = html(validate(d))
  assert.ok(!page.includes(d.note))
  assert.equal(page.match(/<\/script>/g).length, 1)
  assert.match(frame(d, 1), /A &lt; B &amp; C &gt; D/)
  assert.match(timings(d).cues, /00:00:02.000 --> 00:00:04.000\nA &lt; B &amp; C &gt; D/)
})

test(
  'optional media export checks audio, captions, frame count and a clean failure',
  { skip: process.env.TRACE_TEST_MEDIA !== '1' },
  (t) => {
    const dir = tmp(t),
      file = path.join(dir, 'relay.json'),
      out = path.join(dir, 'media'),
      wav = path.join(dir, 'tone.wav')
    fs.writeFileSync(file, JSON.stringify(relay()))
    function tone(seconds) {
      const r = spawnSync('ffmpeg', [
        '-y',
        '-v',
        'error',
        '-f',
        'lavfi',
        '-i',
        'sine=frequency=330:duration=' + seconds,
        wav,
      ])
      assert.equal(r.status, 0, String(r.stderr))
    }
    const render = () => invoke(process.cwd(), [file, '--out', out, '--formats', 'mp4,png', '--voice', wav])
    tone(2)
    assert.match(render().stderr, /Narration lasts/)
    assert.equal(fs.existsSync(out), false)
    tone(4)
    const r = render()
    assert.equal(r.status, 0, r.stderr)
    const png = fs.readFileSync(path.join(out, 'trace.png'))
    assert.equal(png.readUInt32BE(16), 1280)
    assert.equal(png.readUInt32BE(20), 720)
    assert.equal(fs.readFileSync(path.join(out, 'trace.vtt'), 'utf8'), timings(relay()).cues)
    const video = path.join(out, 'trace.mp4')
    const probe = JSON.parse(
      spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', video]).stdout
    )
    assert.equal(probe.streams.find((s) => s.codec_name === 'h264').nb_frames, '96')
    assert.ok(probe.streams.some((s) => s.codec_name === 'aac'))
    assert.equal(spawnSync('ffmpeg', ['-v', 'error', '-i', video, '-f', 'null', '-']).status, 0)
  }
)

test(
  'optional browser checks mobile layout, pauses, condition switch, seek and replay',
  { skip: process.env.TRACE_TEST_BROWSER !== '1' },
  async (t) => {
    const browser = await require('playwright').chromium.launch({
      channel: process.env.TRACE_CHROME_CHANNEL || undefined,
      headless: true,
    })
    t.after(() => browser.close())
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.setDefaultTimeout(6000)
    for (const name of ['basis.zh', 'cache']) {
      await page.goto(pathToFileURL(path.join(gallery, name + '.html')).href)
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 })
        await page.waitForFunction(
          (w) => document.querySelector('svg').width.baseVal.value === (w <= 750 ? 660 : 1280),
          width
        )
        const problems = await page.evaluate(() => {
          const out = []
          for (const condition of [
            document.querySelector('#primary'),
            document.querySelector('#alternate'),
          ]) {
            if (condition) condition.click()
            const slider = document.getElementById('slider')
            for (let i = 1; i <= +slider.max; i++) {
              slider.value = i
              slider.dispatchEvent(new Event('input'))
              if (document.documentElement.scrollWidth > window.innerWidth) out.push('page overflow')
              const texts = [...document.querySelectorAll('svg text')]
              const rects = texts.map((t) => t.getBBox())
              for (let j = 0; j < texts.length; j++)
                for (let k = 0; k < j; k++) {
                  const a = rects[j],
                    b = rects[k]
                  if (
                    a.x + a.width > b.x &&
                    b.x + b.width > a.x &&
                    a.y + a.height > b.y &&
                    b.y + b.height > a.y
                  )
                    out.push([texts[j].textContent, texts[k].textContent])
                }
            }
          }
          return out
        })
        assert.deepEqual(problems, [])
      }
    }
    const live = page.locator('#read')
    assert.match(await live.textContent(), /2 reads/)
    await page.locator('#primary').click()
    assert.match(await live.textContent(), /1 read/)
    await page.locator('#back').click()
    await page.keyboard.press('ArrowLeft')
    assert.equal(await page.locator('#next').textContent(), 'Reveal')
    await page.locator('#first').click()
    await page.evaluate(() => {
      const schedule = window.setTimeout.bind(window)
      window.setTimeout = (f, t, ...args) => schedule(f, t === 6000 ? 15 : t, ...args)
    })
    await page.locator('#play').click()
    await page.waitForFunction(() => document.querySelector('#next').textContent === 'Reveal')
    assert.equal(await page.locator('#slider').inputValue(), '6')
    await page.locator('#next').click()
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.locator('#slider').inputValue(), '8')
    assert.equal(await page.locator('#play').textContent(), 'Replay')
    assert.deepEqual(errors, [])
  }
)

test('custom still compares actual shared and copied typed-array storage', () => {
  const { diagram, experiment } = require('../examples/trace/engine/typed-array.cjs')
  for (const next of [0, 7, 42, 255]) {
    const { after, copy, view } = experiment(next)
    assert.deepEqual(after, [3, next, 9])
    assert.deepEqual(view, [next, 9])
    assert.deepEqual(copy, [7, 9])
  }
  for (const zh of [true, false])
    assert.equal(
      fs.readFileSync(path.join(gallery, zh ? 'typed-array.zh.svg' : 'typed-array.svg'), 'utf8'),
      diagram(zh)
    )
})

test('six lines of Chinese text stay inside the mobile explanation panel', () => {
  const d = structuredClone(basis)
  d.steps[0].label = '第 2 秒，两个任务同时结束，第三个能提前做完吗？'
  d.steps[0].caption = '甲和乙同时结束了。假设丙要独自运行两秒才能做完，另一个空位也不能分担。那最后能省下几秒？如果一次做一个，第三个任务到什么时候才有机会开始呢？'
  const svg = frame(d, 0, 1, true)
  const ys = [...svg.matchAll(/<text [^>]* y="([0-9.]+)"/g)].map(m => Number(m[1])).filter(y => y > 723)
  assert.equal(ys.length, 6)
  assert.ok(Math.max(...ys) <= 980 - 28 - 15)
})
