#!/usr/bin/env node
'use strict'

// Local bookkeeping only. Judgment about evidence and prose stays with the author.
const fs = require('node:fs')
const os = require('node:os')
const { join, resolve, dirname, isAbsolute } = require('node:path')
const { randomUUID, createHash } = require('node:crypto')
const home = process.env.WEAVE_HOME || join(os.homedir(), '.weave-notes')
const files = ['article.md', 'points.jsonl', 'questions.md', 'changes.md']
const kinds = 'question observation ai quote judgment hypothesis correction unread'.split(' ')
const stat = p => fs.lstatSync(p, { throwIfNoEntry: false })
const nonempty = s => typeof s === 'string' && s.trim() !== ''
const number = i => String(i).padStart(3, '0')
const fail = message => { throw new Error(message) }
const mkdir = dir => fs.mkdirSync(dir, { mode: 0o700 })
const directory = dir => stat(dir)?.isDirectory() || fail('Expected a plain directory: ' + dir)
const read = file => {
  const info = stat(file)
  if (!info?.isFile() || info.nlink !== 1) fail('Missing or linked file: ' + file)
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(fs.readFileSync(file))
}
function write(file, text) {
  if (stat(file) && !stat(file).isFile()) fail('Refusing to replace ' + file)
  const tmp = file + '.' + randomUUID()
  fs.writeFileSync(tmp, text, { flag: 'wx', mode: 0o600 })
  fs.renameSync(tmp, file)
}
function store() {
  if (!isAbsolute(home)) fail('Use an absolute WEAVE_HOME.')
  let parent = resolve(home)
  while (!stat(parent)) parent = dirname(parent)
  directory(parent)
  for (let dir = fs.realpathSync(parent); ; dir = dirname(dir)) {
    if (stat(join(dir, '.git')) || stat(join(dir, 'SKILL.md'))) fail('Keep notes outside repositories and skills.')
    if (dir === dirname(dir)) break
  }
  return resolve(home)
}
function rows(text, label) {
  if (!text) return []
  return text.trimEnd().split('\n').map((line, i) => {
    try {
      const row = JSON.parse(line)
      if (row && typeof row === 'object' && !Array.isArray(row)) return row
    } catch {}
    fail(label + ': invalid record at line ' + (i + 1))
  })
}
function sources(text) {
  const records = rows(text, 'sources')
  records.forEach(({ id, kind, origin, text }, i) => {
    if (id !== 'S' + number(i + 1) || !kinds.includes(kind) || !nonempty(origin) ||
        (kind === 'unread' ? text !== '' : !nonempty(text))) fail('Invalid source line ' + (i + 1))
  })
  return records
}
const cell = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/([\\|`*_\[\]])/g, '\\$1').replace(/\s+/g, ' ')
function index(records) {
  return ['# Sources · 来源索引', '', '[Raw text · 原文](sources.jsonl) · S001 = line 1', '',
    '| ID | Kind · 类型 | Origin · 来源 | Opening · 开头 |', '|---|---|---|---|',
    ...records.map(({ id, kind, origin, text }) =>
      `| ${id} | ${kind} | ${cell(origin)} | ${cell(text.slice(0, 72))}${text.length > 72 ? '…' : ''} |`), ''].join('\n')
}
function add(dir, kind, origin) {
  if (!kinds.includes(kind) || !nonempty(origin)) fail('Expected a source kind and origin.')
  const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(fs.readFileSync(0))
  if (kind === 'unread' ? text !== '' : !nonempty(text)) fail('Only unread sources take empty input.')
  const file = join(dir, 'sources.jsonl')
  const raw = read(file)
  const records = sources(raw)
  const same = records.find(r => r.kind === kind && r.origin === origin && r.text === text)
  const id = same?.id || 'S' + number(records.length + 1)
  if (!same) {
    if (raw && !raw.endsWith('\n')) fail('Incomplete source log.')
    const entry = { id, kind, origin, text }
    fs.appendFileSync(file, JSON.stringify(entry) + '\n')
    records.push(entry)
  }
  write(join(dir, 'sources.md'), index(records))
  console.log(id, same ? 'duplicate' : 'added')
}

// Match within the named section, not just anywhere in the file.
function sections(article) {
  const result = new Map()
  let heading, fence
  for (const line of article.split(/\r?\n/)) {
    if (fence) {
      if (line.trim().startsWith(fence)) fence = null
      continue
    }
    const code = line.match(/^\s*(`{3,}|~{3,})/)
    if (code) { fence = code[1]; continue }
    const title = line.match(/^#{1,6}\s+(.+?)\s*$/)
    if (title) {
      heading = title[1]
      if (result.has(heading)) fail('Repeated heading: ' + heading)
      result.set(heading, '')
    } else if (heading) result.set(heading, result.get(heading) + line + '\n')
  }
  return result
}
function audit(records, bundle, prior) {
  const points = rows(bundle['points.jsonl'], 'points')
  const byId = new Map(points.map(p => [p.id, p]))
  const refs = new Map(records.map(s => [s.id, s]))
  const locations = sections(bundle['article.md'])
  const used = new Set(), issues = []
  const pending = new Set(bundle['questions.md'].match(/\b[KS]\d{3,}\b/g))
  const report = ['# Coverage · 知识点核对表', '', '[Sources · 来源](sources.md) · [Article · 正文](article.md) · [Open · 待确认](questions.md)', '',
    '| ID | Claim · 知识点 | Evidence · 原文片段 | State · 去向 | Section / excerpt · 位置或摘句 |',
    '|---|---|---|---|---|']
  for (const file of files) if (!nonempty(bundle[file])) issues.push('Empty ' + file)
  if (!points.length || !records.length) issues.push('Need sources and points.')
  for (const { id, refs: old } of rows(prior, 'previous points')) {
    if (!byId.has(id)) issues.push(id + ' missing from previous version')
    else for (const key of Object.keys(old)) {
      if (!Object.hasOwn(byId.get(id).refs || {}, key)) issues.push(id + ' lost source ' + key)
    }
  }
  for (const p of points) {
    const { id, state, section, anchor, target, claim } = p
    const error = reason => issues.push(id + ' ' + reason)
    if (typeof id !== 'string' || !/^K\d{3,}$/.test(id) || id !== 'K' + number(Number(id.slice(1))) ||
        id === 'K000' || byId.get(id) !== p || !nonempty(claim)) error('invalid or duplicate point')
    const spans = Object.entries(p.refs || {})
    if (!spans.length) error('no evidence')
    for (const [key, excerpt] of spans) {
      if (!nonempty(excerpt) || !refs.get(key)?.text.includes(excerpt)) error('invalid evidence ' + key)
      else used.add(key)
    }
    let place = ''
    if (['body', 'appendix'].includes(state)) {
      place = section + ' → ' + anchor
      if (!nonempty(anchor) || !locations.get(section)?.includes(anchor)) error('missing passage: ' + place)
    } else if (state === 'pending') {
      place = 'questions.md'
      if (!pending.has(id)) error('missing in questions.md')
    } else if (['merged', 'corrected'].includes(state)) {
      place = target
      if (!['body', 'appendix', 'pending'].includes(byId.get(target)?.state)) error('invalid target ' + target)
    } else error('uncovered: ' + state)
    const evidence = spans.map(([key, excerpt]) => key + ' “' + excerpt + '”').join(' / ')
    report.push('| ' + [id, claim, evidence, state, place].map(cell).join(' | ') + ' |')
  }
  for (const s of records) {
    if (s.kind !== 'unread' && !used.has(s.id)) issues.push(s.id + ' no mapped point')
    if (s.kind === 'unread' && !pending.has(s.id) && !records.some(r =>
      r.origin === s.origin && r.kind !== 'unread' && Number(r.id.slice(1)) > Number(s.id.slice(1)))) {
      issues.push(s.id + ' unread, missing in questions.md')
    }
  }
  report.push('', '## Gaps · 未覆盖', '', ...(issues.length ? issues.map(s => '- ' + cell(s)) : ['None detected mechanically · 机械核对未发现缺项，语义仍需人工核对。']), '')
  return { issues, coverage: report.join('\n'), pointCount: points.length }
}
function reportAudit(records, pointCount, issues) {
  console.log(`${records.length} sources · ${pointCount} points · ${issues.length} issue${issues.length === 1 ? '' : 's'}`)
  if (issues.length) fail(issues.join('\n'))
}

function load(dir) {
  return Object.fromEntries(files.map(name => [name, read(join(dir, name))]))
}
function put(dir, bundle) {
  for (const [name, text] of Object.entries(bundle)) write(join(dir, name), text)
}
// Pair unchanged lines in order. Include both sets of differences so a preserved
// author edit is visible even when it matches the corresponding draft line.
function differences(title, before, after) {
  const diff = ['## ' + title, '']
  for (const file of files) {
    if (before?.[file] === after?.[file]) continue
    diff.push('### ' + file, '')
    const a = (before?.[file] ?? '').split('\n'), b = (after?.[file] ?? '').split('\n')
    const positions = new Map()
    for (let j = b.length - 1; j >= 0; j--) {
      if (!positions.has(b[j])) positions.set(b[j], [])
      positions.get(b[j]).push(j)
    }
    let next = 0
    for (let i = 0; i < a.length; i++) {
      const matches = positions.get(a[i]) || []
      while (matches.at(-1) < next) matches.pop()
      const j = matches.pop()
      if (j === undefined) diff.push('    - ' + (i + 1) + ' ' + a[i])
      else {
        while (next < j) diff.push('    + ' + (next + 1) + ' ' + b[next++])
        next = j + 1
      }
    }
    while (next < b.length) diff.push('    + ' + (next + 1) + ' ' + b[next++])
    diff.push('')
  }
  return diff
}
function review(dir, cmd, reviewed) {
  const history = join(dir, 'history'), draft = join(dir, 'draft')
  directory(history)
  const n = Math.max(0, ...fs.readdirSync(history).filter(s => /^\d+$/.test(s)).map(Number))
  const previous = join(history, number(n))
  if (n) directory(previous)
  const last = n ? load(previous) : null
  const live = n || files.some(file => stat(join(dir, file))) ? load(dir) : null
  const raw = read(join(dir, 'sources.jsonl'))
  const records = sources(raw)
  const baseline = JSON.stringify({ live, sources: createHash('sha256').update(raw).digest('hex') })
  if (cmd === 'draft') {
    if (stat(draft)) fail('A draft already exists. Review it or run check before continuing: ' + draft)
    mkdir(draft)
    put(draft, live || Object.fromEntries(files.map(f => [f, ''])))
    write(join(draft, 'base.json'), baseline)
    console.log(draft)
    return
  }
  const open = stat(draft)
  if (open) directory(draft)
  if (cmd === 'save' && !open) fail('Start a draft first.')
  const candidate = open ? load(draft) : live
  if (!candidate) fail('No article yet.')
  const { issues, coverage, pointCount } = audit(records, candidate, last?.['points.jsonl'])
  const edited = JSON.stringify(last) !== JSON.stringify(live)
  if (open) {
    write(join(draft, 'coverage.md'), coverage.replace('(sources.md)', '(../sources.md)'))
    const stale = read(join(draft, 'base.json')) !== baseline
    if (stale || edited) {
      const diff = ['# Review changes · 请核对差异', '',
        ...differences('Saved → live · 人工改动', last, live),
        ...differences('Live → draft · 拟议修改', live, candidate)]
      write(join(draft, 'conflict.md'), diff.join('\n') + '\n')
      if (stale || !reviewed) issues.push((stale ? 'Stale draft. Keep a copy, start a fresh draft and reapply your edits. See' : 'Hand edits. Compare the versions in') + ' draft/conflict.md')
    }
  } else if (edited) {
    issues.push('Hand edits since the last save. Run draft, then check to compare changes.')
  }
  reportAudit(records, pointCount, issues)
  if (cmd !== 'save') return
  const version = join(history, number(n + 1))
  mkdir(version)
  if (live && edited) {
    mkdir(join(version, 'before'))
    put(join(version, 'before'), live)
  }
  const bundle = { ...candidate, 'coverage.md': coverage }
  put(version, { ...candidate, 'coverage.md': coverage.replace('(sources.md)', '(../../sources.md)') })
  put(dir, bundle)
  // Only remove files created by this workflow. Keep any other draft material.
  for (const name of [...files, 'base.json', 'coverage.md', 'conflict.md']) {
    const file = join(draft, name)
    if (stat(file)?.isFile()) fs.unlinkSync(file)
  }
  if (fs.readdirSync(draft).length === 0) fs.rmdirSync(draft)
  else {
    // Keep the author's files intact without making a finished draft look open.
    const extras = join(version, 'extras')
    fs.renameSync(draft, extras)
    console.warn('Extra draft files retained in ' + extras)
  }
  console.log('Saved ' + version)
}

function main([cmd, slug, ...args]) {
  if (cmd === 'verify' && slug && !args.length) {
    directory(slug)
    const records = sources(read(join(slug, 'sources.jsonl')))
    const check = audit(records, load(slug))
    if (read(join(slug, 'coverage.md')) !== check.coverage) check.issues.push('Stale coverage.md. Compare it with points.jsonl.')
    if (read(join(slug, 'sources.md')) !== index(records)) check.issues.push('Stale sources.md. Compare it with sources.jsonl.')
    reportAudit(records, check.pointCount, check.issues)
    return
  }
  const root = store()
  if (cmd === 'list' && !slug) {
    if (stat(root)) for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
      const file = join(root, entry.name, 'topic.md')
      if (entry.isDirectory() && stat(file)?.isFile()) console.log(entry.name, read(file).split('\n')[0])
    }
    return
  }
  const reviewed = cmd === 'save' && args.length === 1 && args[0] === '--reviewed'
  const counts = { init: 1, add: 2, status: 0, draft: 0, check: 0, save: 0 }
  if (!slug || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(slug) || (!reviewed && counts[cmd] !== args.length)) {
    fail('Usage: list | init SLUG TITLE | add SLUG KIND ORIGIN | status|draft|check|save SLUG | verify PATH')
  }
  const dir = join(root, slug)
  if (cmd === 'init') {
    if (!nonempty(args[0])) fail('Missing title.')
    fs.mkdirSync(root, { recursive: true, mode: 0o700 })
    mkdir(dir)
    mkdir(join(dir, 'history'))
    put(dir, { 'topic.md': '# ' + args[0] + '\n', 'sources.jsonl': '', 'sources.md': index([]) })
    console.log(dir)
    return
  }
  directory(dir)
  if (stat(join(dir, '.git'))) fail('Keep notes outside repositories.')
  if (cmd === 'status') {
    console.log(dir, stat(join(dir, 'draft')) ? 'draft open' : '', '\n' + read(join(dir, 'topic.md')) + read(join(dir, 'sources.md')))
    return
  }
  const lock = join(dir, '.lock')
  mkdir(lock)
  try {
    if (cmd === 'add') add(dir, ...args)
    else review(dir, cmd, reviewed)
  } finally { fs.rmdirSync(lock) }
}
try { main(process.argv.slice(2)) } catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
