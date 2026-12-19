'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const installer = path.resolve(__dirname, '../bin/install-weave.cjs')
const source = path.resolve(__dirname, '../skills/weave-notes')
function fixture(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'weave 安装 '))
  t.after(() => fs.rmSync(home, { recursive: true, force: true }))
  const root = path.join(home, 'custom codex')
  const env = { ...process.env, HOME: home, USERPROFILE: home, CODEX_HOME: root }
  const target = path.join(root, 'skills', 'weave-notes')
  const shared = path.join(home, '.agents', 'skills', 'weave-notes')
  const run = (...args) => spawnSync(process.execPath, [installer, ...args], { env, cwd: home, encoding: 'utf8' })
  return { home, root, env, target, shared, run }
}
function write(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text)
}

test('Weave installs only its own files, preserving instructions and neighboring skills', t => {
  const { root, target, run } = fixture(t)
  const instructions = path.join(root, 'AGENTS.md')
  const neighbor = path.join(root, 'skills', 'skill-radar', 'SKILL.md')
  write(instructions, 'my rules\r\n')
  write(neighbor, 'my radar')
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(fs.readdirSync(root).sort(), ['AGENTS.md', 'skills'])
  assert.equal(fs.readFileSync(instructions, 'utf8'), 'my rules\r\n')
  assert.equal(fs.readFileSync(neighbor, 'utf8'), 'my radar')
  assert.deepEqual(fs.readdirSync(path.dirname(target)).sort(), ['skill-radar', 'weave-notes'])
  for (const file of ['SKILL.md', 'agents/openai.yaml', 'references/workflow.md', 'scripts/weave.cjs']) {
    assert.deepEqual(fs.readFileSync(path.join(target, file)), fs.readFileSync(path.join(source, file)))
  }
  write(path.join(target, 'SKILL.md'), 'hand edit')
  assert.equal(run().status, 1)
  assert.equal(fs.readFileSync(path.join(target, 'SKILL.md'), 'utf8'), 'hand edit')
})

test('Weave uses ~/.codex by default and refuses ambiguous invocations', t => {
  const { home, env, run } = fixture(t)
  env.CODEX_HOME = 'relative'
  assert.equal(run().status, 1)
  assert.deepEqual(fs.readdirSync(home), [])
  delete env.CODEX_HOME
  assert.equal(run('--force').status, 1)
  assert.deepEqual(fs.readdirSync(home), [])
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  assert.ok(fs.existsSync(path.join(home, '.codex', 'skills', 'weave-notes', 'SKILL.md')))
})

test('Weave leaves even an empty target or a shared installation untouched', t => {
  const { root, shared, target, run } = fixture(t)
  const existing = path.join(shared, 'SKILL.md')
  write(existing, 'another copy')
  assert.equal(run().status, 1)
  assert.equal(fs.readFileSync(existing, 'utf8'), 'another copy')
  assert.equal(fs.existsSync(root), false)
  fs.renameSync(shared, shared + '-saved')
  fs.mkdirSync(target, { recursive: true })
  assert.equal(run().status, 1)
  assert.deepEqual(fs.readdirSync(target), [])
})

test('An incomplete source tree leaves no installation and extra files stay behind', t => {
  const { home, env, root, target } = fixture(t)
  const copy = path.join(home, 'bin', 'install-weave.cjs')
  const skill = path.join(home, 'skills', 'weave-notes')
  write(copy, fs.readFileSync(installer))
  for (const file of ['agents/openai.yaml', 'references/workflow.md', 'scripts/weave.cjs', 'private.md']) {
    write(path.join(skill, file), 'fixture')
  }
  const run = () => spawnSync(process.execPath, [copy], { env, cwd: home, encoding: 'utf8' })
  assert.equal(run().status, 1)
  assert.equal(fs.existsSync(root), false)
  write(path.join(skill, 'SKILL.md'), 'fixture')
  assert.equal(run().status, 0)
  assert.equal(fs.existsSync(path.join(target, 'private.md')), false)
})

test('Weave declines redirected and dangling install paths', { skip: process.platform === 'win32' }, t => {
  const { home, root, env, shared, target, run } = fixture(t)
  const outside = path.join(home, 'outside')
  fs.mkdirSync(outside)
  env.CODEX_HOME += '/'
  for (const link of [root, path.dirname(target), target, shared]) {
    fs.mkdirSync(path.dirname(link), { recursive: true })
    fs.symlinkSync(link === shared ? outside + '-missing' : outside, link)
    assert.equal(run().status, 1)
    assert.ok(fs.lstatSync(link).isSymbolicLink())
    assert.deepEqual(fs.readdirSync(outside), [])
    fs.unlinkSync(link)
  }
  assert.equal(fs.existsSync(target), false)
})

test('Codex discovers the isolated Weave installation', { skip: !process.env.WEAVE_TEST_CODEX }, t => {
  const { env, home, run } = fixture(t)
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  const prompt = spawnSync('codex', ['debug', 'prompt-input', 'Test task'], {
    cwd: home, env, encoding: 'utf8', timeout: 30000, maxBuffer: 8 * 1024 * 1024
  })
  assert.equal(prompt.status, 0, prompt.stderr)
  assert.ok(JSON.stringify(JSON.parse(prompt.stdout)).includes('weave-notes/SKILL.md'))
})
