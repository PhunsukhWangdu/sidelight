'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const cli = path.resolve(__dirname, '../skills/weave-notes/scripts/weave.cjs')
const demo = path.resolve(__dirname, '../examples/weave')
const read = p => fs.readFileSync(p, 'utf8')
const write = (p, s) => fs.writeFileSync(p, s)
const lines = p => read(p).trimEnd().split('\n').map(line => JSON.parse(line))
const records = lines(path.join(demo, 'sources.jsonl'))
const files = ['article.md', 'points.jsonl', 'questions.md', 'changes.md']

// Each step runs in a fresh process without a shared conversation or working directory.
function topic(t) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'weave 中文 '))
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }))
  const env = { ...process.env, HOME: tmp, USERPROFILE: tmp, WEAVE_HOME: path.join(tmp, 'private') }
  const dir = path.join(env.WEAVE_HOME, 'radar')
  const file = name => path.join(dir, name)
  const draft = name => file('draft/' + name)
  const call = (args, input = '', expected = 0) => {
    const r = spawnSync(process.execPath, [cli, ...args], { env, cwd: tmp, input, encoding: 'utf8' })
    assert.equal(r.status, expected, r.stdout + r.stderr)
    return r.stdout + r.stderr
  }
  const run = (...args) => call(args)
  const reject = (...args) => call(args, '', 1)
  const add = ({ kind, origin, text }) => call(['add', 'radar', kind, origin], text)
  function prepare() {
    run('draft', 'radar')
    for (const f of files) write(draft(f), read(path.join(demo, f)))
  }
  // Undo only the correction in G. Keep the single published example as the fixture.
  function prepareFirst() {
    prepare()
    const changes = read(draft('changes.md')).split('\n').filter(s => s.startsWith('> '))
    assert.equal(changes.length, 2)
    const [before, after] = changes.map(s => s.slice(2))
    const article = read(draft('article.md'))
    assert.ok(article.includes(after))
    write(draft('article.md'), article.replace(after, () => before))
    const points = lines(draft('points.jsonl')).filter(p => !Object.hasOwn(p.refs, 'S007'))
    assert.equal(points.length, 16)
    write(draft('points.jsonl'), points.map(p => JSON.stringify(p)).join('\n') + '\n')
    write(draft('changes.md'), '初稿，收录 A–F。\n')
  }
  function initialVersion() {
    for (const record of records.slice(0, 6)) add(record)
    prepareFirst()
    run('save', 'radar')
  }
  run('init', 'radar', '技能清单')
  return { tmp, env, file, draft, add, prepare, prepareFirst, initialVersion, run, reject }
}

test('collection stops before drafting, reuses exact imports, and keeps distinct provenance', t => {
  const { file, add, run } = topic(t)
  const note = { kind: 'ai', origin: 'answer 1', text: '可能是 cache。\r\n中文 + English\n' }
  add(note)
  const raw = read(file('sources.jsonl'))
  assert.match(add(note), /S001 duplicate/)
  assert.equal(read(file('sources.jsonl')), raw)
  add({ ...note, origin: 'answer 2' })
  assert.ok(read(file('sources.jsonl')).startsWith(raw))
  assert.deepEqual(lines(file('sources.jsonl')).map(r => r.text), [note.text, note.text])
  assert.equal(fs.existsSync(file('article.md')), false)
  run('init', 'other', '另一个主题')
  assert.match(run('list'), /radar # 技能清单/)
  assert.match(run('list'), /other # 另一个主题/)
  assert.doesNotMatch(run('status', 'other'), /cache/)
})

test('replay A–F, resume, add G, remove the billing limit and restore just that passage', t => {
  const { run, reject, initialVersion, add, file, draft, prepare } = topic(t)
  run('verify', demo)
  initialVersion()
  assert.match(run('verify', path.dirname(file('article.md'))), /6 sources · 16 points · 0 issues/)
  assert.match(run('status', 'radar'), /S006/)
  assert.match(add(records[3]), /S004 duplicate/)
  add(records[6])
  prepare()
  const article = read(draft('article.md'))
  const v1 = read(file('article.md'))
  assert.equal(article.split('\n').filter((line, i) => line !== v1.split('\n')[i]).length, 1)
  const deleted = article.replace('实际计费还取决于缓存和客户端。', '')
  write(draft('article.md'), deleted)
  const result = reject('save', 'radar')
  assert.match(result, /K012 missing passage: 关掉提醒，目录还在吗？ → 实际计费还取决于缓存和客户端。/)
  assert.equal(read(file('article.md')), v1)
  write(draft('article.md'), article)
  const fixed = run('save', 'radar')
  console.log(result.trim() + '\nRestored: ' + fixed.split('\n')[0])
  assert.equal(read(file('history/001/article.md')), v1)
  assert.equal(read(file('article.md')), article)
  for (const f of ['sources.jsonl', 'coverage.md', ...files]) assert.equal(read(file(f)), read(path.join(demo, f)))
})

test('first extraction still needs a clause-by-clause review when a point was never recorded', t => {
  const { add, prepareFirst, draft, run } = topic(t)
  for (const record of records.slice(0, 6)) add(record)
  prepareFirst()
  write(draft('article.md'), read(draft('article.md')).replace('实际计费还取决于缓存和客户端。', ''))
  const points = lines(draft('points.jsonl')).filter(p => p.id !== 'K012')
  write(draft('points.jsonl'), points.map(p => JSON.stringify(p)).join('\n') + '\n')
  // E is still cited for manual invocation. The missing billing clause has no anchor.
  const result = run('check', 'radar')
  console.log('Unextracted caveat: ' + result.trim())
  assert.match(result, /6 sources · 15 points · 0 issues/)
  assert.ok(records[4].text.includes('实际计费与缓存、客户端有关。'))
  assert.ok(!points.some(p => p.refs.S005?.includes('实际计费')))
})

test('reject lost IDs, invalid citations, false locations, missing decisions and recursive merges', t => {
  const { initialVersion, run, draft, reject } = topic(t)
  initialVersion()
  run('draft', 'radar')
  const original = lines(draft('points.jsonl'))
  const cases = [
    [ps => ps.splice(11, 1), /K012 missing from previous/],
    [ps => ps.push(ps[0]), /K001 invalid or duplicate/],
    [ps => { ps[10].refs.S004 = '每轮扣 207' }, /K011 invalid evidence S004/],
    [ps => { ps[4].refs.S099 = '规则' }, /K005 invalid evidence S099/],
    [ps => { ps[11].section = ps[0].section }, /K012 missing passage/],
    [ps => { ps[3].state = 'missing' }, /K004 uncovered/],
    [ps => { ps[15].target = 'K016' }, /K016 invalid target/]
  ]
  for (const [edit, error] of cases) {
    const copy = structuredClone(original)
    edit(copy)
    write(draft('points.jsonl'), copy.map(p => JSON.stringify(p)).join('\n') + '\n')
    assert.match(reject('check', 'radar'), error)
  }
  write(draft('points.jsonl'), original.map(p => JSON.stringify(p)).join('\n') + '\n')
  write(draft('questions.md'), '全部解决')
  assert.match(reject('check', 'radar'), /K003 missing in questions/)
})

test('the author keeps manual edits from before a revision and can inspect both proposals', t => {
  const { initialVersion, file, draft, run, reject } = topic(t)
  initialVersion()
  const live = read(file('article.md')).replace('你刚请', '【作者手改】你刚请')
  write(file('article.md'), live)
  run('draft', 'radar')
  assert.equal(read(draft('article.md')), live)
  assert.match(reject('check', 'radar'), /Hand edits/)
  assert.match(read(draft('conflict.md')), /作者手改/)
  assert.doesNotMatch(read(draft('conflict.md')), /实际计费还取决于/)
  write(draft('article.md'), live.replace('【作者手改】', '【拟改】'))
  assert.match(reject('save', 'radar'), /Hand edits/)
  assert.equal(read(file('article.md')), live)
  assert.match(read(draft('conflict.md')), /作者手改[\s\S]*拟改/)
  write(draft('article.md'), live + '\n补充说明。\n')
  run('save', 'radar', '--reviewed')
  assert.equal(read(file('history/002/before/article.md')), live)
  assert.equal(read(file('article.md')), live + '\n补充说明。\n')
})

test('changes made while drafting cannot be bypassed by --reviewed', t => {
  const { initialVersion, run, reject, file, draft } = topic(t)
  initialVersion()
  run('draft', 'radar')
  const live = read(file('article.md')) + '新的手改\n'
  write(file('article.md'), live)
  assert.match(reject('save', 'radar', '--reviewed'), /Stale draft/)
  assert.match(read(draft('conflict.md')), /新的手改/)
  assert.equal(read(file('article.md')), live)
  reject('draft', 'radar')
})

test('an unread link stays open and cannot support a claim, a newer contrary judgment needs a decision', t => {
  const { initialVersion, run, reject, add, draft } = topic(t)
  initialVersion()
  add({ kind: 'unread', origin: 'private-link', text: '' })
  add({ kind: 'judgment', origin: 'later', text: '关掉就没有清单。' })
  run('draft', 'radar')
  assert.match(reject('check', 'radar'), /S007 unread[\s\S]*S008 no mapped point/)
  const po = { id: 'K017', state: 'pending', claim: '新说法与对照冲突，缺少设置记录。', refs: { S008: '关掉就没有清单。', S004: '开关前后清单逐字相同' } }
  const points = read(draft('points.jsonl'))
  write(draft('questions.md'), read(draft('questions.md')) + '\nS007 未读，请粘贴原文。K017 请提供同配置对照。')
  write(draft('points.jsonl'), points + JSON.stringify({ ...po, refs: { S007: '猜测' } }) + '\n')
  assert.match(reject('check', 'radar'), /invalid evidence S007/)
  write(draft('points.jsonl'), points + JSON.stringify(po) + '\n')
  run('save', 'radar')
})

test('private store refuses repository paths, traversal, redirected raw files and simultaneous writers', t => {
  const { env, file, reject, tmp } = topic(t)
  reject('status', '../radar')
  fs.mkdirSync(file('.lock'))
  reject('add', 'radar', 'unread', 'link')
  fs.rmdirSync(file('.lock'))
  const outside = path.join(tmp, 'outside')
  write(outside, 'keep')
  fs.unlinkSync(file('sources.jsonl'))
  fs.linkSync(outside, file('sources.jsonl'))
  assert.match(reject('add', 'radar', 'unread', 'link'), /linked file/)
  assert.equal(read(outside), 'keep')
  fs.mkdirSync(path.join(tmp, '.git'))
  env.WEAVE_HOME = path.join(tmp, 'project-notes')
  assert.match(reject('init', 'topic', 'private'), /outside repositories/)
  assert.equal(fs.existsSync(env.WEAVE_HOME), false)
})

test('check detects hand edits after saving even before opening a new draft', t => {
  const { initialVersion, file, run, reject } = topic(t)
  initialVersion()
  run('check', 'radar')
  const edited = read(file('article.md')) + '\n保留这段手写的结尾。\n'
  write(file('article.md'), edited)
  const warning = reject('check', 'radar')
  assert.match(warning, /Hand edits/)
  assert.doesNotMatch(warning, /0 issues/)
  assert.equal(read(file('article.md')), edited)
  assert.ok(!fs.existsSync(file('draft')))
})

test('a retained attachment does not block the next revision', t => {
  const { initialVersion, file, draft, run } = topic(t)
  initialVersion()
  run('draft', 'radar')
  write(draft('附注.txt'), '保留给编辑看的短句')
  run('save', 'radar')
  assert.equal(read(file('history/002/extras/附注.txt')), '保留给编辑看的短句')
  assert.doesNotMatch(run('status', 'radar'), /draft open/)
  run('check', 'radar')
  run('draft', 'radar')
  assert.equal(read(draft('article.md')), read(file('article.md')))
})
