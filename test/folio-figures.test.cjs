'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { render } = require('../skills/layout-article/scripts/figures.cjs')
const mailEN = require('../examples/folio/mail.en.json').figures[0]
const mailZH = require('../examples/folio/mail.json').figures[0]

const nodes = svg => [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>(.*?)<\/text>/g)]
  .map(([, x, y, value]) => ({ x: +x, y: +y, value }))
const arrows = svg => [...svg.matchAll(/<path d="M([\d.]+) ([\d.]+)V([\d.]+)/g)]
  .map(([, x, start, end]) => ({ x: +x, start: +start, end: +end }))

for (const [lang, mail, read, unread] of [
  ['en', mailEN, 'Read', 'Unread'],
  ['zh-CN', mailZH, '已读', '未读']
]) {
  test('two email paths start together, then diverge on the second tap · ' + lang, () => {
    // Regression: reserving space for the envelope once rejected “Unread”.
    const svg = render(mail, { lang })
    assert.equal(svg, render(mail, { lang }))
    assert.ok(svg.includes('<title>' + mail.alt + '</title>'))
    assert.ok(svg.includes('xml:lang="' + lang + '"'))
    const labels = nodes(svg)
    const states = labels.filter(t => t.value === read || t.value === unread)
    assert.deepEqual(states.map(t => t.value), [unread, unread, read, read, read, unread])
    assert.equal(arrows(svg).length, 4)
    for (let i = 0; i < 3; i++) {
      const [left, right] = states.slice(i * 2)
      assert.equal(left.y, right.y)
      const step = labels.find(t => t.value === mail.rows[i][0])
      assert.ok(left.x < step.x && step.x < right.x && Math.abs(left.y - step.y) < 3)
      if (!i) continue
      for (let j = 0; j < 2; j++) {
        const a = arrows(svg)[(i - 1) * 2 + j]
        assert.equal(a.x, labels.find(t => t.value === mail.columns[j]).x)
        assert.ok(states[(i - 1) * 2].y < a.start && a.start < a.end && a.end < left.y)
      }
    }
  })
}

test('non-sequential comparisons and containment do not imply transitions', () => {
  const comparison = render({
    type: 'compare', alt: 'The columns use different units.', caption: 'Check the units.',
    columns: ['Time', 'Length'], rows: [['Unit', 'seconds', 'meters']]
  })
  assert.deepEqual(arrows(comparison), [])
  const layers = render({
    type: 'layers', alt: 'Two applications share one group.', caption: 'Applications and services.',
    layers: [{ label: 'Apps', items: ['Mail', 'Calendar'] }, { label: 'Services', items: ['Sync'] }]
  })
  assert.deepEqual(nodes(layers).map(n => n.value), ['Apps', 'Mail', 'Calendar', 'Services', 'Sync'])
  assert.deepEqual(arrows(layers), [])
})

test('each branch reaches its own endpoint, even with different step counts', () => {
  const flow = {
    type: 'flow', alt: 'If ready, export. Otherwise revise.', caption: 'Check before exporting.',
    steps: ['Read', 'Ready?'],
    branches: [{ when: 'Yes', steps: ['Preview', 'Export'] }, { when: 'No', steps: ['Revise'] }]
  }
  const svg = render(flow)
  const labels = nodes(svg)
  const at = value => labels.find(t => t.value === value)
  assert.equal(at('Yes').x, at('Export').x)
  assert.equal(at('No').x, at('Revise').x)
  assert.ok(at('Yes').x < at('Ready?').x && at('No').x > at('Ready?').x)
  assert.ok(at('Ready?').y < at('Yes').y && at('Yes').y < at('Preview').y && at('Preview').y < at('Export').y)
  assert.equal(arrows(svg).length, 6)
  assert.ok(arrows(svg).every(a => a.start < a.end))
  assert.equal(arrows(render({ ...flow, branches: undefined })).length, 1)
  assert.throws(() => render({ ...flow, branches: [flow.branches[0]] }), /branches/)
  assert.throws(() => render({ ...flow, branches: flow.branches.map(b => ({ ...b, when: 'Yes' })) }), /distinct/)
})

const bars = {
  type: 'bars', alt: 'Six successes, two retries and no failures.', caption: 'Six of eight succeeded.',
  source: 'Synthetic example', period: 'Day 1', unit: 'attempts', denominator: '8 attempts',
  values: [['Success', 6], ['Retry', 2], ['Failed', 0]]
}

test('bars have an exact zero baseline, explicit scale, units, period, source and denominator', () => {
  function tracks(spec) {
    const svg = render(spec)
    return [...svg.matchAll(/<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)" height="12"/g)]
      .map(([, x, width]) => [+x, +width])
  }
  const [track, full, track2, third, track3] = tracks(bars)
  assert.deepEqual([track2, track3, full], [track, track, track])
  assert.equal(full[0], third[0])
  assert.ok(Math.abs(full[1] / third[1] - 3) < 1e-10)
  const labels = nodes(render(bars)).map(t => t.value)
  assert.deepEqual(labels, [
    'Day 1 · attempts', 'Success', '6', 'Retry', '2', 'Failed', '0', '0', '6',
    'Base · 8 attempts', 'Source · Synthetic example'
  ])
  const percent = { ...bars, unit: '%', values: [['Success', 75], ['Retry', 25]] }
  assert.equal(tracks(percent)[1][1], full[1] * 0.75)
  assert.ok(nodes(render(percent)).some(t => t.value === '100'))
  const zeros = { ...bars, values: [['Failed', 0]] }
  assert.deepEqual(tracks(zeros), [track])
  assert.doesNotMatch(render(zeros), /NaN|Infinity/)
})

test('incomplete evidence, invalid counts and ambiguous series stop chart creation', () => {
  for (const field of ['source', 'period', 'unit', 'denominator']) {
    for (const value of [undefined, '', '  ', 'TBD', '未提供']) {
      assert.throws(() => render({ ...bars, [field]: value }), new RegExp(field))
    }
  }
  for (const source of ['未注明来源', '无来源', 'No source', 'Not provided']) {
    assert.throws(() => render({ ...bars, source }), /source/)
  }
  assert.throws(() => render({ ...bars, unit: '%', denominator: '0 attempts' }), /denominator/)
  for (const value of [NaN, Infinity, -1, null, '2', Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => render({ ...bars, values: [['A', value]] }), /bar value/)
  }
  assert.throws(() => render({ ...bars, unit: '%', values: [['A', 101]] }), /bar value/)
  assert.throws(() => render({ ...bars, values: [['A', 2], [' A ', 3]] }), /Duplicate/)
})

test('labels remain plain text, preserve Unicode and fail explicitly if too long', () => {
  const flow = { type: 'flow', alt: '"A" & B', caption: 'A < B', steps: ['<b>A</b>', '完成'] }
  const svg = render(flow, { accent: '#ffffff' })
  assert.match(svg, /aria-label="&quot;A&quot; &amp; B"/)
  assert.ok(svg.includes('&lt;b&gt;A&lt;/b&gt;') && svg.includes('完成'))
  assert.doesNotMatch(svg, /<b>|<script|href=|url\(/)
  assert.throws(() => render({ ...flow, steps: ['A', 'B'.repeat(50)] }), /Shorten/)
  assert.throws(() => render({ ...flow, steps: ['A', '\x00'] }), /Invalid label/)
  assert.throws(() => render({ ...flow, alt: '' }), /alt/)
  assert.throws(() => render({ ...flow, type: 'constructor' }), /Unknown diagram/)
  assert.throws(() => render(flow, { accent: 'red' }), /accent/)
  assert.throws(() => render({ ...mailEN, rows: [['Start', 'Read', 'Lost']] }), /mail state/)
})

test('a short English pickup label fits intact opposite a shorter state', () => {
  const pair = {
    type: 'compare', alt: 'The app moves noon orders to tomorrow.', caption: 'Check the noon order.',
    columns: ['Sign', 'App'], rows: [['11:59', 'Today', 'Today'], ['12:00', 'Today', 'Tomorrow']]
  }
  const labels = nodes(render(pair))
  assert.deepEqual(labels.slice(-3).map(t => t.value), ['12:00', 'Today', 'Tomorrow'])
  assert.equal(labels.at(-1).y, labels.at(-2).y)
  assert.throws(() => render({ ...pair, rows: [['12:00', 'Today', 'M'.repeat(30)]] }), /Shorten/)
})
