// Materialize only public, tracked files from the index into a new directory.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const cwd = path.join(__dirname,'..')
if (process.argv.length!==3) throw Error('Usage: node tools/build-site.cjs NEW_DIRECTORY')
const dest = path.resolve(process.argv[2])
fs.mkdirSync(dest)
fs.writeFileSync(path.join(dest,'.nojekyll'),'')
const git=(...args)=>execFileSync('git',args,{cwd,maxBuffer:32*1024*1024})
const tracked=git('ls-files','-z','--','docs','assets','examples/weave').toString().split('\0')
for(const file of tracked){
  if(!(/^docs\/(?:.*\/)?[^/]+\.(?:html|js|css|svg|jpg|png|gif|mp4|vtt|zip|json|txt)$/.test(file)
    || /^assets\/(?:skill-radar|weave\/weave)(?:\.zh-CN)?\.mp4$/.test(file)
    || /^examples\/weave\/article(?:\.en)?\.md$/.test(file))) continue
  const to=path.join(dest,file.replace(/^docs\//,''))
  fs.mkdirSync(path.dirname(to),{recursive:true})
  let body=git('show',':'+file)
  if(/^docs\/weave\/.*\.html$/.test(file)){
    body=body.toString().replaceAll('../../assets/weave/','../assets/weave/')
      .replaceAll('../../examples/weave/article','../examples/weave/article')
      .replaceAll('../../examples/weave/','https://github.com/PhunsukhWangdu/sidelight/blob/main/examples/weave/')
  }
  if(/^docs\/[^/]+\.html$/.test(file))body=body.toString().replaceAll('../assets/skill-radar','assets/skill-radar')
  if(file.startsWith('docs/radar/') && file.endsWith('.html')) body=body.toString().replaceAll('../../assets/skill-radar','../assets/skill-radar')
  fs.writeFileSync(to,body)
}
