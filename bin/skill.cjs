#!/usr/bin/env node
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const {spawnSync} = require('node:child_process')
const names = {
  'skill-radar':'Skill Radar', 'answer-map':'Sketch', 'trace-concept':'Trace',
  'weave-notes':'Weave', 'write-primer':'Primer', 'plain-edit':'Plain', 'layout-article':'Folio',
  'first-run-review':'First Run Review', 'paired-cases':'Paired Cases'
}
const root = process.env.CODEX_HOME || path.join(os.homedir(), '.codex')
const dir = path.join(root, 'skills')
const stat = file => fs.lstatSync(file, {throwIfNoEntry:false})
const usage = 'node bin/skill.cjs list | install NAME | status NAME | uninstall NAME'
const delegate = (file,...args) => {
  const result = spawnSync(process.execPath,[path.join(__dirname,file),...args],{stdio:'inherit'})
  process.exitCode = result.status ?? 1
}
// Only ship known files, even when a checkout contains private notes or drafts.
const extras = {
  'answer-map':['scripts/render.cjs','references/render.md'],
  'trace-concept':[
    'scripts/render.cjs','scripts/scene.cjs','scripts/viewer.cjs','scripts/validate.cjs','scripts/media.cjs',
    'references/authoring.md','references/authoring.zh-CN.md','samples/cache.json','samples/basis.zh.json'
  ]
}
function files(folder,name) {
  const other = name === 'write-primer' ? require('../tools/primer/references.cjs')(folder) : extras[name] || []
  const paths=['SKILL.md','agents/openai.yaml',...other]
  for(const rel of paths){
    const file=path.join(folder,rel)
    if(!stat(folder)?.isDirectory() || !stat(path.dirname(file))?.isDirectory() || !stat(file)?.isFile())
      throw Error('Missing or linked distribution file: '+file)
  }
  return paths
}
function main(action='list',requested,...extra) {
  if (action==='list' && !requested) {
    console.log(usage)
    for (const [id,title] of Object.entries(names)) console.log(id.padEnd(20)+title)
    return
  }
  const name = Object.keys(names).find(id=> id===requested || names[id].toLowerCase()===requested?.toLowerCase())
  if (!name || !['install','status','uninstall'].includes(action)||extra.length) throw Error(usage)
  if (!path.isAbsolute(root)) throw Error('Use an absolute CODEX_HOME')
  if (name==='skill-radar') return delegate('skill-radar.cjs',action)
  const shared=path.join(os.homedir(),'.agents','skills',name)
  const target=path.join(dir,name)
  const managed=path.join(root,'sidelight-installs')
  const marker=path.join(managed,name+'.json')
  for(const parent of [root,dir,managed]) {
    if(stat(parent)&&!stat(parent).isDirectory()) throw Error('Expected a directory without links: '+parent)
  }
  const local=stat(target)
  const installed=local?.isDirectory() && stat(path.join(target,'SKILL.md'))?.isFile()
  const tracked=stat(marker)?.isFile()
  if(action==='status') {
    console.log((installed?'PRESENT':local?'INCOMPLETE':'ABSENT')+' '+target+(tracked?' (managed)':''))
    if(stat(shared)) console.log('Shared path also exists: '+shared)
    return
  }
  if(action==='uninstall') {
    if(!tracked||!installed) throw Error('No matching managed install. Existing files kept: '+target)
    const meta=JSON.parse(fs.readFileSync(marker,'utf8'))
    if(meta.name!==name||meta.target!==target||meta.birth!==local.birthtimeMs||meta.inode!==local.ino)
      throw Error('Installation changed. Review this folder manually: '+target)
    const backup=fs.mkdtempSync(path.join(managed,name+'-'))
    fs.renameSync(target,path.join(backup,name))
    fs.unlinkSync(marker)
    console.log('Removed from Codex. Files preserved in '+backup)
    return
  }
  if(local||stat(shared)||stat(marker)) throw Error('Keeping an existing path. Inspect before installing: '+(local?target:stat(shared)?shared:marker))
  fs.mkdirSync(managed,{recursive:true,mode:0o700})
  if(name==='layout-article'||name==='weave-notes'){
    delegate(name==='layout-article'?'install-folio.cjs':'install-weave.cjs')
    if(process.exitCode!==0) return
  } else {
    const src=path.join(__dirname,'..','skills',name)
    const payload=files(src,name)
    if(!payload.includes('SKILL.md')||!fs.readFileSync(path.join(src,'SKILL.md'),'utf8').includes('name: '+name)) throw Error('Invalid skill: '+name)
    fs.mkdirSync(dir,{recursive:true})
    const stage=fs.mkdtempSync(path.join(managed,'stage-'))
    try {
      for (const file of payload) {
        fs.mkdirSync(path.dirname(path.join(stage,file)),{recursive:true})
        fs.copyFileSync(path.join(src,file),path.join(stage,file),fs.constants.COPYFILE_EXCL)
      }
      fs.mkdirSync(target)
      for (const file of fs.readdirSync(stage).filter(f=>f!=='SKILL.md').concat('SKILL.md'))
        fs.renameSync(path.join(stage,file),path.join(target,file))
    } finally { fs.rmSync(stage,{recursive:true,force:true}) }
    console.log('Installed '+names[name]+' at '+target+'\nStart a new Codex chat and use $'+name+'.')
  }
  const s=stat(target)
  fs.writeFileSync(marker,JSON.stringify({name,target,birth:s.birthtimeMs,inode:s.ino})+'\n',{flag:'wx',mode:0o600})
}
try{ main(...process.argv.slice(2)) }catch(e){console.error(e.message);process.exitCode=1}
