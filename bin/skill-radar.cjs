#!/usr/bin/env node
'use strict'

// A user-scoped rule plus a manually callable skill. No prompt interception.
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { createHash, randomUUID } = require('node:crypto')
const { version } = require('../package.json')
const root = path.resolve(process.env.CODEX_HOME || path.join(os.homedir(), '.codex'))
const dest = path.join(root, 'skills', 'skill-radar')
const shared = path.join(os.homedir(), '.agents', 'skills', 'skill-radar', 'SKILL.md')
const manifest = path.join(root, 'skill-radar.json')
const targets = ['AGENTS.md', 'AGENTS.override.md']
const files = ['SKILL.md', 'agents/openai.yaml']
const begin = '<!-- skill-radar:start -->'
const end = '<!-- skill-radar:end -->'
const rule = [
  begin,
  '## Skill Radar · automatic reminders',
  'At the start of a task or a genuine change of stage, consider the skills available in this conversation. Prefer a specific match for the project. At most once per stage, if one skill would clearly save work or prevent a specific mistake, mention its exact $name and the immediate benefit in one short sentence in the user’s language. Continue the requested task without waiting. If already using it, explain it once in the normal progress note.',
  'Skip Skill Radar itself, unavailable skills, repeated suggestions, trivial edits, strict output formats and skills already named or declined. Stay quiet if unsure. A suggestion alone never invokes another skill or authorizes extra work. Do not read other chats, scan files or record prompts to make a suggestion.',
  'If the user pauses reminders (including “暂停技能提醒”), stay quiet for this chat until explicitly resumed. Answer direct skill questions on request.',
  end
].join('\n')
const hash = data => createHash('sha256').update(data).digest('hex')
const check = (ok, reason) => { if (!ok) throw new Error(reason) }
const stat = file => fs.lstatSync(file, { throwIfNoEntry: false })
const exists = file => Boolean(stat(file))
const skillPresent = () => [path.join(dest, 'SKILL.md'), shared].some(f => fs.statSync(f, { throwIfNoEntry: false })?.isFile())
function read(file) {
  const info = stat(file)
  if (!info) return null
  check(info.isFile(), 'Expected a regular file, not a link or directory: ' + file)
  return fs.readFileSync(file)
}
function text(data) {
  if (!data) return ''
  const s = data.toString('utf8')
  check(Buffer.from(s).equals(data) && !s.includes('\0'), 'Expected UTF-8 text. No changes made.')
  return s
}
function instructions(file) {
  const bytes = read(path.join(root, file))
  return { bytes, value: text(bytes) }
}
function state(data) {
  if (!data) return null
  const s = JSON.parse(text(data))
  check(s?.schema === 1 && targets.includes(s.target) &&
    typeof s.existed === 'boolean' && typeof s.owned === 'boolean' &&
    (s.block === null || (typeof s.block === 'string' &&
      s.block.replace(/\r\n/g, '\n').replace(/^\n/, '') === rule + '\n')) &&
    (!s.owned || files.every(f => /^[0-9a-f]{64}$/.test(s.digests?.[f]))),
    'Unrecognized skill-radar.json. Inspect it before continuing.')
  return s
}

// Use the override only when it actually supplies global guidance.
function activeTarget() {
  return instructions(targets[1]).value.trim() ? targets[1] : targets[0]
}
function inspect(old, action, adopt) {
  const current = action === 'off' || action === 'uninstall' ? null : activeTarget()
  const target = old?.target || current || targets[0]
  const { bytes, value } = instructions(target)
  let rest = value
  if (old?.block) {
    check(value.includes(old.block), 'The managed rule was edited or removed. Restore it before retrying.')
    // If later text follows a rule that supplied a missing line break,
    // keep that break between the user's two sections.
    const i = value.indexOf(old.block)
    const after = value.slice(i + old.block.length)
    const separator = after && i > 0 && value[i-1] !== '\n' ? old.block.slice(0,old.block.indexOf(begin)) : ''
    rest = value.slice(0,i) + separator + after
  } else if (adopt && !old && value.includes(begin)) {
    const i = value.indexOf(begin), j = value.indexOf(end)
    check(j > i && value[j-1] === '\n' && (i === 0 || value[i-1] === '\n') &&
      /^\r?\n/.test(value.slice(i+begin.length)) &&
      !value.slice(i+begin.length).includes(begin) &&
      /^(\r?\n|$)/.test(value.slice(j+end.length)),
      'Ambiguous existing rule. No changes made.')
    rest = value.slice(0, i) + value.slice(j+end.length).replace(/^\r?\n/, '')
  }
  check(!rest.includes(begin) && !rest.includes(end),
    'Existing or conflicting Skill Radar markers. Review them first. Only use install --adopt for one intact legacy block.')
  if (current && current !== target && action !== 'status') {
    throw new Error('The active global file changed. Run uninstall, then install again.')
  }
  return { target, current, bytes, value, rest }
}
function checkDirs() {
  for (const d of [path.dirname(dest), dest, path.join(dest, 'agents')]) {
    check(!exists(d) || stat(d).isDirectory(), 'Cannot manage a linked or non-directory skill path: ' + d)
  }
}

// Compare the original bytes before replacement. A failed later write rolls
// back only files that still match what this process just wrote.
function replace(file, before, after) {
  const seen = read(file)
  check(seen === null ? before === null : before !== null && before.equals(seen),
    'Concurrent edit detected: ' + file)
  if (after === null) {
    if (seen) fs.unlinkSync(file)
    return
  }
  const temp = file + '.' + randomUUID() + '.tmp'
  try {
    fs.writeFileSync(temp, after, { mode: 0o600, flag: 'wx' })
    if (seen) fs.chmodSync(temp, stat(file).mode & 0o777)
    fs.renameSync(temp, file)
  } finally {
    if (exists(temp)) fs.unlinkSync(temp)
  }
}
function commit(changes) {
  const done = []
  try {
    for (const [file, a, b] of changes) {
      if (a === b || (a && b && a.equals(b))) continue
      replace(file, a, b)
      done.push([file, b, a])
    }
  } catch (error) {
    for (const args of done.reverse()) {
      try { replace(...args) } catch (e) { console.error('Check rollback:', e.message) }
    }
    throw error
  }
}
function run(action, adopt) {
  const previous = read(manifest)
  const old = state(previous)
  if (!old && action !== 'install') {
    if (action === 'on') throw new Error('Run install first.')
    console.log('Skill Radar · not managed by this installer')
    return
  }
  const { target, current, bytes, value, rest } = inspect(old, action, adopt)
  const cfg = path.join(root, target)
  const s = old ? { ...old, digests: { ...old.digests } } : { schema: 1, version, target, existed: bytes !== null, owned: false, digests: {}, block: null }
  const changes = []
  if (s.owned) checkDirs()
  if (action === 'status') {
    const mode = !s.block ? 'OFF' : target === current ? 'ON' : 'SHADOWED'
    console.log('Skill Radar ' + s.version + ' · ' + mode + ' · ' + cfg)
    console.log(s.owned ? 'Skill: managed' : 'Skill: pre-existing, kept separately')
    if (mode === 'SHADOWED' || !skillPresent()) {
      console.error(mode === 'SHADOWED'
        ? 'Check the active global file. Uninstall and install again to use it.'
        : 'Missing skill file. Check the skill location and run install again.')
      process.exitCode = 1
    }
    return
  }
  if (action === 'install' && !s.owned) {
    if (exists(path.join(dest, 'SKILL.md')) || exists(shared)) {
      check(skillPresent(),
        'Broken existing skill path. Resolve it before installing.')
      console.log('Keeping the existing Skill Radar skill.')
    } else {
      checkDirs()
      check(!exists(dest), 'Existing skill folder without SKILL.md. Resolve it before installing.')
      s.owned = true
    }
  }
  if (action === 'install' && s.owned) {
    for (const f of files) {
      const local = path.join(dest, f)
      const before = read(local)
      const after = fs.readFileSync(path.join(__dirname, '..', 'skills', 'skill-radar', f))
      check(!before || hash(before) === s.digests[f], 'Keeping modified skill file. Review before upgrading: ' + local)
      changes.push([local, before, after])
      s.digests[f] = hash(after)
    }
    fs.mkdirSync(path.join(dest, 'agents'), { recursive: true })
  }
  const enable = action === 'install' || action === 'on'
  const eol = rest.includes('\r\n') ? '\r\n' : '\n'
  if (enable && !s.block) {
    s.existed = bytes !== null
    s.block = (rest && !rest.endsWith('\n') ? eol : '') + rule.replaceAll('\n', eol) + eol
  }
  if (!enable) s.block = null
  if (action === 'install') s.version = version
  const next = enable ? (old?.block ? value : rest + s.block) : rest
  const removeFile = !enable && old?.block && !rest && !s.existed
  if (next !== value || removeFile) changes.push([cfg, bytes, removeFile ? null : Buffer.from(next)])
  if (action === 'uninstall' && s.owned) {
    for (const f of files) {
      const file = path.join(dest, f)
      if (!exists(file)) continue
      const content = stat(file).isFile() ? read(file) : null
      if (content && hash(content) === s.digests[f]) changes.push([file, content, null])
      else console.log('Preserved modified file: ' + file)
    }
  }
  changes.push([manifest, previous, action === 'uninstall' ? null : Buffer.from(JSON.stringify(s,null,2)+'\n')])
  commit(changes)
  if (action === 'uninstall' && s.owned) {
    for (const dir of [path.join(dest, 'agents'), dest]) {
      if (exists(dir) && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir)
    }
  }
  const result = action === 'uninstall' ? 'uninstalled' : enable ? 'ON' : 'OFF'
  console.log('Skill Radar ' + version + ' · ' + result + ' · ' + target)
  console.log('Applies to new Codex chats in this home.')
}
function main() {
  const [arg, flag, ...extra] = process.argv.slice(2)
  const action = ({enable:'on', disable:'off'})[arg] || arg
  if (!arg || ['--help','-h','help'].includes(arg)) {
    console.log('skill-radar install [--adopt] | status | off | on | uninstall')
    console.log('--adopt replaces a reviewed legacy Skill Radar block. Uninstall removes the replacement.')
    return
  }
  check(['install','status','on','off','uninstall'].includes(action) && !extra.length &&
    (!flag || (action === 'install' && flag === '--adopt')), 'Invalid arguments. See --help.')
  if (action === 'status' || (!exists(root) && action !== 'install')) return run(action, false)
  fs.mkdirSync(root, {recursive:true})
  const lock = path.join(root, '.skill-radar.lock')
  fs.mkdirSync(lock)
  try { run(action, flag === '--adopt') } finally { fs.rmdirSync(lock) }
}
try { main() } catch (error) {
  console.error('Skill Radar: ' + error.message)
  process.exitCode = 1
}
