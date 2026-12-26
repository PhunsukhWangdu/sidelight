'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { render } = require('../skills/layout-article/scripts/figures.cjs')
const sample = require('../examples/folio/templates.json')
const byType = Object.fromEntries(sample.figures.map(f => [f.type, f]))
const labels = svg => [...svg.matchAll(/<text [^>]*>(.*?)<\/text>/g)].map(m => m[1])
const zh = { lang: 'zh-CN' }

test('six template plans render deterministically with article defaults or explicit themes', () => {
  assert.equal(Object.keys(byType).length, 6)
  for (const spec of sample.figures) {
    const results = new Set()
    for (const [style, theme] of [['tutorial','blueprint'],['essay','journal'],['story','press']]) {
      const svg = render(spec, { ...zh, style })
      assert.equal(svg, render(spec, { ...zh, theme }))
      assert.notEqual(svg, render(spec, { ...zh, theme, accent: '#773366' }))
      assert.equal(labels(svg)[0], spec.title)
      assert.doesNotMatch(svg, /NaN|Infinity|undefined|href=|<script/)
      results.add(svg)
    }
    for (const theme of ['terminal', 'studio', 'field', 'metro']) {
      const svg = render(spec, { ...zh, theme })
      assert.doesNotMatch(svg, /NaN|Infinity|undefined|href=|<script/)
      assert.equal(svg, render(spec, { ...zh, theme }))
      results.add(svg)
    }
    assert.equal(results.size, 7)
  }
})

test('replay checks actual end states even if rows are reversed or all fail', () => {
  const spec = { ...byType.replay, rows: byType.replay.rows.slice().reverse() }
  const verdicts = data => labels(render(data, zh)).filter(s => ['通过','失败'].includes(s))
  assert.deepEqual(verdicts(spec), ['通过','失败'])
  assert.deepEqual(verdicts({ ...spec, expected: '未知' }), ['失败','失败'])
  for (const symbol of ['star','bookmark','dot','heart']) {
    const svg = render({ ...spec, symbol })
    assert.deepEqual(labels(svg).filter(s => /^(Pass|Fail)$/.test(s)), ['Pass','Fail'])
    assert.equal((svg.match(/<g transform="translate/g) || []).length, 4)
  }
})

test('different subjects preserve order, column relationships and escaped text', () => {
  const svg = render({
    type: 'slices', title: 'Library', columns: ['Borrow', 'Return'],
    rows: [['Start', 'Scan ID', 'Scan book'], ['End', 'On loan', 'On shelf']]
  })
  const x = word => svg.match(new RegExp('<text x="(\\d+)" [^>]*>' + word + '</text>'))[1]
  assert.equal(x('Borrow'), x('On loan'))
  assert.equal(x('Return'), x('On shelf'))
  assert.notEqual(x('Borrow'), x('Return'))
  const levels = [['Architecture', 'One source'], ['Tests', 'A < B & C']]
  const svg2 = render({ type: 'pyramid', title: 'Layers', levels })
  assert.deepEqual(labels(svg2), ['Layers','Architecture','One source','Tests','A &lt; B &amp; C'])
  const widths = [...svg2.matchAll(/<path d="M(\d+) [\d.]+H(\d+)L/g)].map(m => m[2] - m[1])
  assert.equal(widths.length, 2)
  assert.ok(widths[0] > widths[1])
  const paths = ['trail','mountain','circuit'].map(scene => render({ ...byType.routes, scene }))
  assert.equal(new Set(paths).size, 3)
  assert.deepEqual(labels(paths[0]), labels(paths[1]))
  const groups = { ...byType.handoff, from: 'Final <script>', branches: [['Lead','A'],['Team','B','C']] }
  assert.deepEqual(labels(render(groups)).slice(1), ['Final &lt;script&gt;', 'Lead','A','Team','B','C'])
})

test('ambiguous, incomplete or oversized template data cannot silently clip', () => {
  for (const [key, fields, error] of [
    ['dialogue', { speakers: ['Me','Me'] }, /distinct/],
    ['dialogue', { turns: [['short']] }, /turn/],
    ['routes', { paths: [['one','detail']] }, /paths/],
    ['routes', { scene: 'missing' }, /scene/],
    ['slices', { rows: [['missing cells'],[]] }, /row/],
    ['replay', { symbol: 'constructor' }, /symbol/],
    ['replay', { active: '' }, /active/],
    ['replay', { expected: null }, /expected/],
    ['handoff', { branches: [['A','x'],['A','y']] }, /distinct/],
    ['pyramid', { levels: [['a','b']] }, /levels/],
    ['pyramid', { title: 'X'.repeat(70) }, /Shorten/],
    ['pyramid', { note: 'x\u0001' }, /Invalid/]
  ]) assert.throws(() => render({ ...byType[key], ...fields }), error)
  assert.throws(() => render(byType.routes, { theme: 'constructor' }), /theme/)
  assert.throws(() => render(byType.routes, { accent: 'blue' }), /accent/)
})

test('wide stage labels move above the corresponding pair and keep a text alternative', () => {
  const svg = render({ type: 'slices', title: 'Examples', columns: ['First', 'Second'],
    rows: [['Observation', 'One', 'Two'], ['Verification', 'Three', 'Four']] })
  assert.match(svg, /<desc>First · Second · Observation · One · Two · Verification · Three · Four<\/desc>/)
  assert.match(svg, /<text x="180" [^>]*>Verification<\/text>/)
  assert.match(svg, /<text x="93" [^>]*>Three<\/text>/)
})
