'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { spawnSync } = require('node:child_process')
const { render } = require('../skills/layout-article/scripts/figures.cjs')
const { themes, selectTheme } = require('../skills/layout-article/scripts/themes.cjs')
const { lang, figures } = require('../examples/folio/patterns.json')
const samples = Object.fromEntries(figures.map(f => [f.type, f]))
const styles = ['press', 'blueprint', 'journal', 'field', 'metro', 'terminal', 'studio']
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]))
const words = svg => [...svg.matchAll(/<text ([^>]+)>([^<]*)<\/text>/g)].map(m => ({ ...attributes(m[1]), value: m[2] }))

test('each of the eight example diagrams renders repeatably under all seven themes', () => {
  assert.deepEqual(Object.keys(samples).sort(), ['brief', 'cycle', 'gate', 'lanes', 'matrix', 'prefix', 'timeline', 'trace'])
  for (const spec of figures) {
    const outputs = new Set()
    for (const theme of styles) {
      const svg = render(spec, { lang, theme })
      assert.equal(svg, render(spec, { lang, theme }))
      assert.doesNotMatch(svg, /NaN|Infinity|undefined|href=|<script/)
      assert.ok(svg.includes('<title>' + spec.title + '</title>'))
      const height = Number(svg.match(/viewBox="0 0 360 ([\d.]+)"/)[1])
      const text = words(svg)
      assert.ok(text.length > 2)
      assert.ok(text.every(t => +t.x > 0 && +t.x < 360 && +t.y > 0 && +t.y < height), spec.type + ' in ' + theme)
      if (spec.note) assert.ok(text.map(t => t.value).join('').endsWith(spec.note))
      outputs.add(svg)
    }
    assert.equal(outputs.size, styles.length)
  }
})

test('fields, rows, lanes and steps retain their order and escape untrusted labels', () => {
  for (const [type, key] of [['brief', 'fields'], ['matrix', 'rows'], ['lanes', 'lanes'], ['timeline', 'steps']]) {
    const spec = samples[type]
    const values = spec[key].map(r => [...r])
    values[0][1] = '<b>&'
    const svg = render({ ...spec, [key]: values }, { lang })
    assert.doesNotMatch(svg, /<b>/)
    const copy = words(svg).map(t => t.value).join('')
    const before = type === 'lanes' ? spec.from : type === 'brief' ? spec.subject : ''
    assert.equal(copy, spec.title + before + values.flat().join('').replace('<b>&', '&lt;b&gt;&amp;') + (spec.to || ''))
  }
})

test('themes change the reading layout and long studio labels can use a full row', () => {
  const tracks = samples.lanes
  const positions = (theme, spec) => {
    const all = words(render(spec, { lang, theme }))
    return spec.lanes.map(([name]) => all.find(t => t.value === name))
  }
  const columns = positions('studio', tracks)
  assert.equal(new Set(columns.map(t => t.x)).size, 3)
  assert.equal(new Set(columns.map(t => t.y)).size, 1)
  const wide = { ...tracks, lanes: [['Database', 'Run migrations'], ['Site', 'ComponentConfiguration']] }
  for (const group of [positions('metro', tracks), positions('studio', wide)]) {
    assert.equal(new Set(group.map(t => t.x)).size, 1)
    assert.ok(+group[0].y < +group[1].y)
  }
})

test('one-based timeline focus highlights exactly the chosen step, including after wrapping', () => {
  const steps = [['Draft', 'Set a scope'], ['Check', 'Check the results on a narrow screen before sharing'], ['Send', 'Mail it']]
  const selected = focus => {
    const svg = render({ type: 'timeline', title: 'Process', steps, focus }, { theme: 'journal' })
    const boxes = [...svg.matchAll(/<rect ([^>]+)\/>/g)].map(m => attributes(m[1]))
      .filter(box => box.fill === themes.journal.highlight)
    return words(svg).filter(t => boxes.some(b => +b.y < +t.y && +t.y < +b.y + +b.height)).map(t => t.value)
  }
  assert.deepEqual(selected(undefined), [])
  assert.deepEqual(selected(1), steps[0])
  assert.equal(selected(2).join(' '), steps[1].join(' '))
  assert.deepEqual(selected(3), steps[2])
})

test('layout data must have complete, distinct labels and a valid focus', () => {
  for (const [type, fields, reason] of [
    ['brief', { subject: ' ' }, /Invalid/],
    ['brief', { fields: [['Goal', 'One'], [' Goal ', 'Two']] }, /distinct/],
    ['matrix', { rows: [['One', 'Two'], ['A', 'B', 'C']] }, /row/],
    ['matrix', { rows: [['A', 'W'.repeat(100), 'B'], ['D', 'E', 'F']] }, /Shorten/],
    ['lanes', { lanes: [['One', 'Two']] }, /lanes/],
    ['lanes', { to: null }, /Invalid/],
    ['timeline', { steps: Array(7).fill(['A', 'B']) }, /steps/]
  ]) assert.throws(() => render({ ...samples[type], ...fields }), reason)
  for (const focus of [0, -1, 1.5, '2', null, samples.timeline.steps.length + 1]) {
    assert.throws(() => render({ ...samples.timeline, focus }), /focus/)
  }
})

test('article topics select a visual language, with style defaults for a neutral title', () => {
  for (const [title, theme] of [
    ['并行协作', 'metro'], ['Parallel jobs', 'metro'], ['调试记录', 'terminal'], ['Shell commands', 'terminal'],
    ['实验手记', 'field'], ['Field notes', 'field'], ['设计访谈', 'studio'], ['Product design', 'studio'],
    ['The latest news', 'journal'], ['A contest', 'journal']
  ]) assert.equal(selectTheme(title, 'essay'), theme)
  for (const [style, theme] of [['story', 'press'], ['tutorial', 'blueprint'], ['essay', 'journal']]) {
    assert.equal(selectTheme('A quiet day', style), theme)
  }
})

const cli = path.resolve(__dirname, '../skills/layout-article/scripts/folio.cjs')
const installed = fs.existsSync(path.join(path.dirname(cli), 'node_modules/markdown-it'))
test('draw applies figure overrides before CLI flags and CLI flags before the plan', {
  skip: !installed && 'Install Folio dependencies first'
}, t => {
  const tmp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'folio layouts '))
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }))
  const local = { ...samples.lanes, theme: 'terminal', accent: '#432580' }
  const plan = { lang, theme: 'field', figures: [samples.brief, local] }
  fs.writeFileSync(path.join(tmp, 'plan.json'), JSON.stringify(plan))
  for (const [out, flags, theme] of [['base', [], 'field'], ['changed', ['--theme', 'metro'], 'metro']]) {
    const result = spawnSync(process.execPath, [cli, 'draw', 'plan.json', out, ...flags], { cwd: tmp, encoding: 'utf8' })
    assert.equal(result.status, 0, result.stderr)
    for (const spec of plan.figures) {
      const base = path.join(tmp, out, spec.id)
      const expected = render(spec, { lang, theme: spec.theme || theme, accent: spec.accent })
      assert.equal(fs.readFileSync(base + '.svg', 'utf8'), expected)
      assert.equal(fs.readFileSync(base + '.png').readUInt32BE(16), 1260)
    }
  }
})
