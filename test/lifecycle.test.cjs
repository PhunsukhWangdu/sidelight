'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const cli = path.resolve(__dirname, '../bin/skill-radar.cjs')
function fixture(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'radar test '))
  t.after(() => fs.rmSync(home, {force:true,recursive:true}))
  const root = path.join(home,'custom codex')
  const env = {...process.env, HOME:home, USERPROFILE:home, CODEX_HOME:root}
  const cfg = path.join(root,'AGENTS.md')
  const override = path.join(root,'AGENTS.override.md')
  const dir = path.join(root,'skills','skill-radar')
  const md = path.join(dir,'SKILL.md')
  const meta = path.join(root,'skill-radar.json')
  const invoke = (...args) => spawnSync(process.execPath,[cli,...args],{env,cwd:home,encoding:'utf8'})
  const run = (...args) => {
    const r = invoke(...args)
    assert.equal(r.status,0,r.stderr)
    return r.stdout
  }
  const reject = (...args) => assert.notEqual(invoke(...args).status,0)
  return {home,root,env,cfg,override,dir,md,meta,run,reject}
}
function write(file,s) {
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file,s)
}
const read = file => fs.readFileSync(file,'utf8')
const exists = fs.existsSync
const marker = '<!-- skill-radar:start -->'

test('status is read-only and install does not require an existing Codex home', t=>{
  const {run,root,cfg,md,meta}=fixture(t)
  assert.match(run('status'),/not managed/)
  assert.equal(exists(root),false)
  run('install')
  assert.match(run('status'),/0.2.0 · ON/)
  assert.ok(read(md).includes('name: skill-radar'))
  assert.ok(read(cfg).includes(marker))
  run('uninstall')
  for (const f of [cfg,md,meta]) assert.equal(exists(f),false)
  run('uninstall')
})
for (const initial of ['', 'no trailing newline', '中文偏好\r\n# title\r\n', '\uFEFFother\n\n']) {
  test('exact round trip '+JSON.stringify(initial),t=>{
    const {run,cfg,md}=fixture(t)
    write(cfg,initial)
    run('install')
    const first = read(cfg)
    run('install')
    run('on')
    assert.equal(first,read(cfg))
    assert.equal(first.split(marker).length,2)
    run('off')
    run('disable')
    assert.match(run('status'),/OFF/)
    assert.ok(exists(md))
    assert.equal(read(cfg),initial)
    run('enable')
    assert.equal(read(cfg),first)
    run('uninstall')
    assert.equal(read(cfg),initial)
  })
}
test('text added before and after the rule survives uninstall',t=>{
  const {run,cfg}=fixture(t)
  write(cfg,'base\n')
  run('install')
  write(cfg,'other\n'+read(cfg)+'tail\n')
  run('uninstall')
  assert.equal(read(cfg),'other\nbase\ntail\n')
})
test('later appends stay on their own line when the original had no trailing newline',t=>{
  const {run,cfg}=fixture(t)
  for(const eol of ['\n','\r\n']) {
    const initial='first'+eol+'second'
    write(cfg,initial)
    run('install')
    fs.appendFileSync(cfg,'third'+eol)
    run('off')
    assert.equal(read(cfg),initial+eol+'third'+eol)
    run('on')
    run('uninstall')
    assert.equal(read(cfg),initial+eol+'third'+eol)
  }
})
test('refuse to adopt an end marker inside a preference line',t=>{
  const {cfg,reject}=fixture(t)
  const input=marker+'\nlegacy\nkeep this <!-- skill-radar:end -->\n'
  write(cfg,input)
  reject('install','--adopt')
  assert.equal(read(cfg),input)
})
test('user-owned skill and extra files are kept',t=>{
  const {run,md,dir}=fixture(t)
  write(md,'custom copy')
  run('install')
  run('uninstall')
  assert.equal(read(md),'custom copy')
  assert.deepEqual(fs.readdirSync(dir),['SKILL.md'])
})
test('a shared skill is reused without creating a second copy',t=>{
  const {run,home,dir}=fixture(t)
  const shared=path.join(home,'.agents','skills','skill-radar','SKILL.md')
  write(shared,'shared')
  run('install')
  assert.ok(!exists(dir))
  run('uninstall')
  assert.equal(read(shared),'shared')
})
test('user edits survive upgrade attempts and uninstall',t=>{
  const {run,md,dir,reject}=fixture(t)
  run('install')
  write(md,'notes')
  write(path.join(dir,'local.txt'),'keep')
  reject('install')
  assert.match(run('uninstall'),/Preserved/)
  assert.equal(read(md),'notes')
  assert.equal(read(path.join(dir,'local.txt')),'keep')
})
test('edits inside the managed block fail closed',t=>{
  const {run,cfg,reject,md}=fixture(t)
  run('install')
  const edited=read(cfg).replace('automatic reminders','manual edit')
  write(cfg,edited)
  reject('off')
  reject('uninstall')
  assert.equal(read(cfg),edited)
  assert.ok(exists(md))
})
test('override gets the active rule while normal instructions stay untouched',t=>{
  const {run,cfg,override}=fixture(t)
  write(cfg,'base')
  write(override,'priority\n')
  run('install')
  assert.equal(read(cfg),'base')
  assert.ok(read(override).includes(marker))
  run('off')
  assert.equal(read(override),'priority\n')
  run('on')
  run('uninstall')
  assert.equal(read(override),'priority\n')
})
test('a later override is detected without moving or duplicating instructions',t=>{
  const {run,override,reject}=fixture(t)
  run('install')
  write(override,'new')
  reject('status')
  reject('install')
  run('uninstall')
  assert.equal(read(override),'new')
})
test('legacy rules require explicit adoption, ambiguous markers always fail',t=>{
  const {run,cfg,dir,reject}=fixture(t)
  const legacy=marker+'\nlegacy\n<!-- skill-radar:end -->\n'
  write(cfg,legacy+legacy)
  reject('install','--adopt')
  assert.ok(!exists(dir))
  write(cfg,'head\n'+legacy+'tail')
  reject('install')
  run('install','--adopt')
  assert.equal(read(cfg).split(marker).length,2)
  run('uninstall')
  assert.equal(read(cfg),'head\ntail')
})
test('missing end marker, invalid bytes and unknown arguments make no changes',t=>{
  const {cfg,dir,reject}=fixture(t)
  for (const input of [Buffer.from(marker),Buffer.from([0xff,0x00])]) {
    write(cfg,input)
    reject('install','--adopt')
    reject('invalid')
    assert.deepEqual(fs.readFileSync(cfg),input)
    assert.ok(!exists(dir))
  }
})
test('refuse linked global instructions', {skip:process.platform==='win32'},t=>{
  const {home,dir,cfg,reject}=fixture(t)
  const outside=path.join(home,'outside')
  write(outside,'keep')
  fs.mkdirSync(path.dirname(cfg))
  fs.symlinkSync(outside,cfg)
  reject('install')
  assert.equal(read(outside),'keep')
  assert.ok(!exists(dir))
})
test('concurrent manager and corrupt state are rejected',t=>{
  const {root,meta,reject,cfg}=fixture(t)
  const lock=path.join(root,'.skill-radar.lock')
  fs.mkdirSync(lock,{recursive:true})
  reject('install')
  fs.rmdirSync(lock)
  write(meta,'{"schema":1,"target":"../../other"}')
  reject('install')
  assert.ok(!exists(cfg))
})
test('defaults to the home directory without CODEX_HOME',t=>{
  const {home,env,run}=fixture(t)
  delete env.CODEX_HOME
  run('install')
  assert.ok(read(path.join(home,'.codex','AGENTS.md')).includes(marker))
  run('uninstall')
})
test('two fresh project contexts see the toggle and keep project rules', {skip: !process.env.RADAR_TEST_CODEX},t=>{
  const {home,run,env}=fixture(t)
  const projects=['checkout','dashboard'].map(name=>{
    const cwd=path.join(home,name)
    write(path.join(cwd,'AGENTS.md'),'Keep local rules for '+name)
    return cwd
  })
  for (const action of ['install','off','on','uninstall']) {
    run(action)
    for(const cwd of projects) {
      const r=spawnSync('codex',['debug','prompt-input','Test task'],{cwd,env,encoding:'utf8',timeout:30000,maxBuffer:8*1024*1024})
      assert.equal(r.status,0,r.stderr)
      const context=JSON.stringify(JSON.parse(r.stdout))
      assert.ok(context.includes('Keep local rules for '+path.basename(cwd)))
      assert.equal(context.split(marker).length-1,['install','on'].includes(action)?1:0)
      assert.equal(context.includes('skill-radar/SKILL.md'),action!=='uninstall')
      console.log(path.basename(cwd),action,'reminders:',context.includes(marker),'skill:',context.includes('skill-radar/SKILL.md'))
    }
  }
})

test('reinstall restores a missing manual skill without taking ownership of any surviving copy',t=>{
  const {run,reject,home,dir,md}=fixture(t)
  const shared=path.join(home,'.agents','skills','skill-radar','SKILL.md')
  write(shared,'shared')
  run('install')
  fs.unlinkSync(shared)
  reject('status')
  run('install')
  assert.ok(read(md).includes('name: skill-radar'))
  assert.match(run('status'),/Skill: managed/)
  run('uninstall')
  assert.ok(!exists(dir))
})

test('a directory in place of the skill file cannot pass a status check', t=>{
  const {run,reject,md}=fixture(t)
  run('install')
  fs.unlinkSync(md)
  fs.mkdirSync(md)
  reject('status')
  run('uninstall')
  assert.ok(fs.statSync(md).isDirectory())
})
