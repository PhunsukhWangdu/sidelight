#!/usr/bin/env node
'use strict'
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const source = path.resolve(__dirname, '../../skills/write-primer')
// Only ship the skill. Omit examples, test results and any local notes.
const primerReferences = require('./references.cjs')

function directory(dir) {
  const entry = fs.lstatSync(dir, {throwIfNoEntry: false})
  if (!entry) fs.mkdirSync(dir)
  else if (!entry.isDirectory()) throw new Error('Expected a directory, without a link, at ' + dir)
  return dir
}

function install(args) {
  if (args.length !== 1 || !path.isAbsolute(args[0])) {
    throw new Error(`Usage: node ${path.relative(process.cwd(), process.argv[1])} /absolute/path/to/existing-project`)
  }
  const project = path.resolve(args[0])
  if (!fs.lstatSync(project).isDirectory()) throw new Error('Use a real project directory')
  const root = fs.realpathSync.native(project)
  const home = fs.realpathSync.native(os.homedir())
  const globalDirs = [path.join(home, '.agents'), path.join(home, '.codex'), process.env.CODEX_HOME]
  if (root === home || root === path.parse(root).root || globalDirs.some(dir => {
    if (!dir || !fs.existsSync(dir)) return false
    const base = fs.realpathSync.native(dir)
    return root === base || root.startsWith(base + path.sep)
  })) throw new Error('Choose a project outside global configuration directories')

  // Preflight the entire package before changing the project.
  const files = ['agents/openai.yaml', ...primerReferences(source), 'SKILL.md']
  const contents = files.map(name => {
    const file = path.join(source, name)
    if (fs.realpathSync(file) !== file || !fs.statSync(file).isFile()) {
      throw new Error('Expected a regular skill file at ' + file)
    }
    return [name, fs.readFileSync(file)]
  })
  const agents = directory(path.join(root, '.agents'))
  const skills = directory(path.join(agents, 'skills'))
  const target = path.join(skills, 'write-primer')
  fs.mkdirSync(target) // Exclusive, even if a previous copy is empty.
  fs.mkdirSync(path.join(target, 'agents'))
  fs.mkdirSync(path.join(target, 'references'))
  for (const [name, data] of contents) {
    fs.writeFileSync(path.join(target, name), data, {flag: 'wx'})
  }
  console.log('Installed Primer in ' + target)
}

try {
  install(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
