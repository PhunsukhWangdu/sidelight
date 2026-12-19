#!/usr/bin/env node
'use strict'

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const name = 'weave-notes'
const source = path.join(__dirname, '..', 'skills', name)
const home = os.homedir()
const configured = process.env.CODEX_HOME || path.join(home, '.codex')
const root = path.resolve(configured)
const skills = path.join(root, 'skills')
const target = path.join(skills, name)
const shared = path.join(home, '.agents', 'skills', name)
const stat = file => fs.lstatSync(file, { throwIfNoEntry: false })

function install() {
  if (process.argv.length !== 2) throw new Error('Usage: node bin/install-weave.cjs')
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
  const files = ['agents/openai.yaml', 'references/workflow.md', 'scripts/weave.cjs', 'SKILL.md']
  const payload = files.map(file => {
    const src = path.join(source, file)
    if (!stat(src)?.isFile()) throw new Error('Missing or linked source file: ' + src)
    return [file, fs.readFileSync(src)]
  })

  fs.mkdirSync(skills, { recursive: true })
  fs.mkdirSync(target) // Exclusive, including when two installers run at once.
  for (const dir of dirs) fs.mkdirSync(path.join(target, dir))
  // Install SKILL.md last so Codex can't discover a half-installed skill.
  for (const [file, bytes] of payload) {
    fs.writeFileSync(path.join(target, file), bytes, { flag: 'wx' })
  }
  console.log('Installed Weave at ' + target + '\nStart a new Codex chat and use $weave-notes.')
}

try { install() } catch (error) {
  console.error('Weave: ' + error.message)
  process.exitCode = 1
}
