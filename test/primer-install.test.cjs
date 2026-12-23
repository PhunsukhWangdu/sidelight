'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const {spawnSync} = require('node:child_process')

const cli = path.join(__dirname, '../tools/primer/install.cjs')
const source = path.resolve(__dirname, '../skills/write-primer')

function fixture(t, installer = cli) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'Primer test '))
  t.after(() => fs.rmSync(home, {recursive: true, force: true}))
  const project = path.join(home, '项目 A')
  const other = path.join(home, 'project B')
  const codex = path.join(home, 'custom codex')
  for (const dir of [project, other, codex]) fs.mkdirSync(dir)
  const target = path.join(project, '.agents', 'skills', 'write-primer')
  const env = {...process.env, HOME: home, USERPROFILE: home, CODEX_HOME: codex}
  function run(...args) {
    return spawnSync(process.execPath, [installer, ...args], {env, cwd: other, encoding: 'utf8'})
  }
  function install() {
    const r = run(project)
    assert.equal(r.status, 0, r.stderr)
  }
  return {home, project, other, codex, target, env, run, install}
}

test('copies the skill files from any cwd and preserves local instructions and edits', t => {
  const {home, project, codex, target, run, install} = fixture(t)
  const rules = path.join(project, 'AGENTS.md')
  fs.writeFileSync(rules, 'keep')
  install()
  for (const file of ['SKILL.md', 'agents/openai.yaml', 'references/common.md', 'references/ai-tech.md', 'references/finance.md', 'references/review.md']) {
    assert.deepEqual(fs.readFileSync(path.join(target, file)), fs.readFileSync(path.join(source, file)))
  }
  const copy = path.join(target, 'SKILL.md')
  fs.writeFileSync(copy, 'edited')
  assert.equal(run(project).status, 1)
  assert.equal(fs.readFileSync(copy, 'utf8'), 'edited')
  assert.equal(fs.readFileSync(rules, 'utf8'), 'keep')
  assert.equal(fs.existsSync(path.join(home, '.agents')), false)
  assert.deepEqual(fs.readdirSync(codex), [])
})

test('requires one absolute, existing, non-global target', t => {
  const {home, project, other, codex, run} = fixture(t)
  for (const args of [[], ['.'], [project, other], [home], [codex], [path.join(project, 'missing')]]) {
    assert.equal(run(...args).status, 1)
  }
  for (const dir of [home, project, other, codex]) assert.equal(fs.existsSync(path.join(dir, '.agents')), false)
})

test('refuses existing empty destination and linked directories', {skip: process.platform === 'win32'}, t => {
  const {home, project, other, target, run} = fixture(t)
  const link = path.join(home, 'linked project')
  fs.symlinkSync(other, link)
  assert.equal(run(link + path.sep).status, 1)
  for (const dir of [path.join(project, '.agents'), path.dirname(target), target]) {
    fs.mkdirSync(path.dirname(dir), {recursive: true})
    fs.symlinkSync(other, dir)
    assert.equal(run(project).status, 1)
    assert.deepEqual(fs.readdirSync(other), [])
    fs.unlinkSync(dir)
  }
  fs.mkdirSync(target)
  assert.equal(run(project).status, 1)
  assert.deepEqual(fs.readdirSync(target), [])
})

test('Codex discovers Primer only in the selected project', {skip: process.env.PRIMER_TEST_CODEX !== '1'}, t => {
  const {project, other, env, install} = fixture(t)
  function discovered(cwd) {
    const result = spawnSync('codex', ['debug', 'prompt-input', 'Test task'], {
      cwd, env, encoding: 'utf8', timeout: 30000, maxBuffer: 8 * 1024 * 1024
    })
    assert.equal(result.status, 0, result.stderr || String(result.error))
    return JSON.stringify(JSON.parse(result.stdout)).includes('write-primer/SKILL.md')
  }
  assert.equal(discovered(project), false)
  install()
  assert.equal(discovered(project), true)
  assert.equal(discovered(other), false)
})

test('published project command still installs only registered runtime files', t => {
  const legacy = path.resolve(__dirname, '../examples/primer/tools/install.cjs')
  const {install, target} = fixture(t, legacy)
  install()
  assert.deepEqual(fs.readdirSync(target).sort(), ['SKILL.md', 'agents', 'references'])
  assert.deepEqual(fs.readdirSync(path.join(target, 'agents')), ['openai.yaml'])
  const body = fs.readFileSync(path.join(target, 'SKILL.md'), 'utf8')
  // Match both markdown link format [](references/xxx.md) and backtick format `references/xxx.md`
  const linkMatches = Array.from(body.matchAll(/\]\(references\/([a-z0-9-]+\.md)\)/g), m => m[1])
  const backtickMatches = Array.from(body.matchAll(/`references\/([a-z0-9-]+\.md)`/g), m => m[1])
  const listed = [...new Set([...linkMatches, ...backtickMatches])]
  // Filter out local-only files that should never be distributed
  const distributed = listed.filter(f => f !== 'author.local.md' && f !== 'style.md')
  assert.deepEqual(fs.readdirSync(path.join(target, 'references')).sort(), distributed.sort())
})
