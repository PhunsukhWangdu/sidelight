#!/usr/bin/env node
'use strict'

const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const name = 'layout-article'
const source = path.join(__dirname, '..', 'skills', name)
const home = os.homedir()
const configured = process.env.CODEX_HOME || path.join(home, '.codex')
const root = path.resolve(configured)
const skills = path.join(root, 'skills')
const target = path.join(skills, name)
const shared = path.join(home, '.agents', 'skills', name)
const stat = file => fs.lstatSync(file, { throwIfNoEntry: false })

function install() {
  if (process.argv.length !== 2) throw new Error('Usage: node bin/install-folio.cjs')
  if (typeof require('node:util').parseArgs !== 'function') {
    throw new Error('Folio needs Node.js 18.3 or later. Check node --version.')
  }
  if (!path.isAbsolute(home) || !path.isAbsolute(configured)) {
    throw new Error('HOME and CODEX_HOME must be absolute paths.')
  }
  for (const dir of [root, skills]) {
    const info = stat(dir)
    if (info && !info.isDirectory()) throw new Error('Expected a directory without a link: ' + dir)
  }
  for (const dir of [target, shared]) {
    if (stat(dir)) throw new Error('Keeping existing path. Review before installing: ' + dir)
  }

  // Read the complete, explicit distribution before creating anything.
  const dirs = ['agents', 'references', 'scripts']
  for (const dir of [source, ...dirs.map(d => path.join(source, d))]) {
    if (!stat(dir)?.isDirectory()) throw new Error('Missing or linked source directory: ' + dir)
  }
  const files = [
    'agents/openai.yaml', 'references/build.md', 'references/figures.md', 'references/templates.md',
    'scripts/package.json', 'scripts/package-lock.json', 'scripts/article.css',
    'scripts/source.cjs', 'scripts/assets.cjs', 'scripts/figures.cjs', 'scripts/templates.cjs',
    'scripts/patterns.cjs', 'scripts/layouts.cjs', 'scripts/themes.cjs',
    'scripts/pages.cjs', 'scripts/folio.cjs', 'SKILL.md'
  ]
  const payload = files.map(file => {
    const src = path.join(source, file)
    if (!stat(src)?.isFile()) throw new Error('Missing or linked source file: ' + src)
    return [file, fs.readFileSync(src)]
  })

  fs.mkdirSync(skills, { recursive: true })
  const stage = fs.mkdtempSync(path.join(skills, '.folio-'))
  try {
    for (const dir of dirs) fs.mkdirSync(path.join(stage, dir))
    const entry = payload.pop()
    for (const [file, bytes] of payload) fs.writeFileSync(path.join(stage, file), bytes, { flag: 'wx' })
    const cwd = path.join(stage, 'scripts')
    const result = spawnSync('npm', ['ci', '--no-audit', '--no-fund', '--ignore-scripts'], {
      cwd, stdio: 'inherit', shell: process.platform === 'win32'
    })
    if (result.status !== 0) throw Error('Install dependencies with npm and retry.')
    fs.mkdirSync(target)
    for (const dir of dirs) fs.renameSync(path.join(stage, dir), path.join(target, dir))
    // Expose the skill only once its renderer and references are ready.
    fs.writeFileSync(path.join(target, entry[0]), entry[1], { flag: 'wx' })
  } finally {
    fs.rmSync(stage, { recursive: true, force: true })
  }
  console.log('Installed Folio at ' + target + '\nStart a new Codex chat and use $layout-article.')
}

try { install() } catch (error) {
  console.error('Folio: ' + error.message)
  process.exitCode = 1
}
