'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { render } = require('../skills/layout-article/scripts/figures.cjs')

const trace = {
  type: 'trace', title: 'Follow a call', from: ['cart.js', 'Call'], via: ['pay.js', 'Define'],
  branches: [['card.js', 'Charge'], ['order.js', 'Save']], edges: ['Read', 'Run', 'Write']
}
const prefix = { type: 'prefix', title: 'Cache', parts: ['Task', 'Search', 'File', 'Reply'] }
const cycle = {
  type: 'cycle', title: 'Feedback', center: 'LiveRL',
  steps: [['Serve', 'Answer'], ['Listen', 'Ask'], ['Score', 'Learn'], ['Update', 'Deploy']]
}
const gate = {
  type: 'gate', title: 'Ready?', start: 'End task', check: 'Run tests',
  fail: ['Retry', 'Fix errors'], pass: ['Pass', 'Send logs']
}
const labels = svg => [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)" [^>]+>(.*?)<\/text>/g)]
  .map(([, x, y, value]) => ({ x: +x, y: +y, value }))

test('file traces keep named edges attached to the correct branch, including a third file', () => {
  const pair = labels(render(trace))
  const get = value => pair.find(t => t.value === value)
  assert.ok(get('cart.js').y < get('Read').y && get('Read').y < get('pay.js').y)
  assert.ok(get('card.js').x < get('order.js').x && get('Run').x < get('Write').x)
  const tree = labels(render({ ...trace, branches: [...trace.branches, ['mail.js', 'Receipt']],
    edges: [...trace.edges, 'Notify'] }))
  assert.deepEqual(tree.slice(-9).map(t => t.value),
    ['Run', 'card.js', 'Charge', 'Write', 'order.js', 'Save', 'Notify', 'mail.js', 'Receipt'])
  assert.doesNotMatch(render({ ...trace, edges: undefined }), />Notify</)
})

test('the cache grows exactly one part per row and keeps each reused part in the same column', () => {
  const cells = labels(render(prefix))
  prefix.parts.forEach((part, i) => {
    const column = cells.filter(t => t.value === part)
    assert.equal(column.length, prefix.parts.length - i)
    assert.equal(new Set(column.map(t => t.x)).size, 1)
  })
  assert.deepEqual(cells.slice(-2).map(c => c.value), ['Reused prefix', 'New content'])
  assert.match(render({ ...prefix, parts: ['目标', '检索结果'] }, { lang: 'zh-CN' }), /复用的前缀/)
  assert.match(render({ ...prefix, legend: ['Kept', 'Added'] }), />Added</)
})

test('the four steps advance clockwise around the center, while a gate keeps the retry on the left', () => {
  const p = Object.fromEntries(labels(render(cycle)).map(t => [t.value, t]))
  assert.ok(p.Serve.y < p.LiveRL.y && p.LiveRL.y < p.Score.y)
  assert.ok(p.Update.x < p.LiveRL.x && p.LiveRL.x < p.Listen.x)
  const g = Object.fromEntries(labels(render(gate)).map(t => [t.value, t]))
  assert.ok(g['End task'].y < g['Run tests'].y && g['Run tests'].y < g.Retry.y)
  assert.ok(g.Retry.x < g.Pass.x && g['Fix errors'].x < g['Send logs'].x)
})

test('multiline labels extend the canvas, notes stay last, and embedded markup is escaped', () => {
  for (const spec of [
    { ...trace, via: ['文件 B', '查阅此处的函数定义和调用代码'] },
    { ...prefix, parts: ['目标', '代码搜索结果', '测试文件'] },
    { ...cycle, center: '下一轮改进的起点' },
    { ...gate, check: '必须同时通过类型检查、代码检查和部署测试' }
  ]) {
    const svg = render({ ...spec, note: '<script>&' }, { lang: 'zh-CN', theme: 'blueprint' })
    const height = Number(svg.match(/viewBox="0 0 360 ([\d.]+)"/)[1])
    const entries = labels(svg)
    assert.doesNotMatch(svg, /NaN|Infinity|undefined|<script>/)
    assert.equal(entries.at(-1).value, '&lt;script&gt;&amp;')
    assert.ok(entries.every(l => l.x > 0 && l.x < 360 && l.y > 0 && l.y < height))
    assert.ok(entries.slice(0, -1).every(l => entries.at(-1).y - l.y > 15))
  }
})

test('invalid shapes, ambiguous outcomes and unbreakable words fail before drawing', () => {
  for (const [spec, error] of [
    [{ ...trace, branches: [] }, /branches/], [{ ...trace, edges: ['x'] }, /edges/],
    [{ ...trace, via: ['bad'] }, /via/], [{ ...prefix, parts: ['one'] }, /parts/],
    [{ ...prefix, legend: ['New', 'New'] }, /distinct/], [{ ...cycle, steps: [] }, /steps/],
    [{ ...cycle, center: 'W'.repeat(25) }, /Shorten/], [{ ...gate, fail: ['Pass', 'Stop'] }, /distinct/],
    [{ ...gate, check: ' ' }, /Invalid/], [{ ...gate, pass: null }, /pass/]
  ]) assert.throws(() => render(spec), error)
})
