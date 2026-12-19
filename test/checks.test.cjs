'use strict'
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')
const fs = require('node:fs')
const root = path.resolve(__dirname, '..')
const example = path.join(root, 'examples/checks')
const pickup = require('../examples/checks/pickup.cjs')

test('Paired Cases finds the only minute on which the pickup rules disagree', () => {
  const differences = []
  for (let minute = 0; minute < 1440; minute++) {
    const stamp = [Math.floor(minute / 60), minute % 60].map(v => String(v).padStart(2, '0')).join(':')
    const {rule, shortcut} = pickup(stamp)
    if (rule !== shortcut) differences.push(stamp)
  }
  assert.deepEqual(differences, ['12:00'])
  assert.deepEqual(pickup('11:59'), {rule:'today', shortcut:'today'})
  assert.deepEqual(pickup('12:00'), {rule:'today', shortcut:'tomorrow'})
  for (const invalid of ['24:00','11:60','noon',undefined]) assert.throws(() => pickup(invalid))
})

test('First Run Review reproduces the documented path error and both guides give a working correction', () => {
  const command = ['examples/checks/pickup.cjs', '12:00']
  const run = cwd => spawnSync(process.execPath, command, {cwd, encoding:'utf8'})
  const missing = run(example)
  assert.notEqual(missing.status, 0)
  assert.match(missing.stderr, /MODULE_NOT_FOUND/)
  const corrected = run(root)
  assert.equal(corrected.status, 0, corrected.stderr)
  assert.equal(corrected.stdout.trim(), '12:00 · rule today · shortcut tomorrow')
  for (const name of ['README.md', 'README.zh-CN.md']) {
    const text = fs.readFileSync(path.join(example, name),'utf8')
    assert.ok(text.includes(corrected.stdout.trim()))
    for (const id of ['first-run-review', 'paired-cases']) {
      assert.ok(text.includes('node bin/skill.cjs install '+id))
      assert.ok(text.includes('$'+id+' '))
    }
  }
})

test('both lunch walkthroughs keep the two outer orders fixed when the rule changes', () => {
  const lesson = require('../examples/checks/walkthrough.cjs')
  for (const zh of [false,true]) {
    const model = lesson(zh)
    assert.equal(model.steps[0].pause,true)
    assert.deepEqual(model.steps[1].positions,[0,0,1])
    assert.deepEqual(model.comparison.steps[1].positions,[0,2,1])
    assert.deepEqual(model.steps[2].positions,[0,0,2])
    assert.deepEqual(model.comparison.steps[2].positions,[0,2,2])
    const article = fs.readFileSync(path.join(root,'docs/folio/samples/noon-trace'+(zh?'.zh-CN':'')+'.html'),'utf8')
    assert.ok(article.includes(model.title))
    for (const label of model.comparison.labels) assert.ok(article.includes(label))
  }
})
