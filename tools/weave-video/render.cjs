'use strict'

const { spawn, execFileSync } = require('node:child_process')
const { once } = require('node:events')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const draw = require('./draw.cjs')
const score = require('./score.cjs')

const seconds=24, fps=30, rate=48000
const out=path.resolve(process.argv[2] || path.join(__dirname,'../../assets/weave'))
const output=zh=>path.join(out,zh?'weave.zh-CN.mp4':'weave.mp4')

async function film(zh,sound) {
  const dest=output(zh)
  const encoder=spawn('ffmpeg',[
    '-hide_banner','-loglevel','error','-y',
    '-f','rawvideo','-s','1920x1080','-pix_fmt','rgba','-r',String(fps),'-i','pipe:0',
    '-f','f32le','-ar',String(rate),'-ac','2','-i',sound,
    '-vf','scale=out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p',
    '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
    '-c:v','libx264','-preset','medium','-crf','18','-g','60',
    '-c:a','aac','-b:a','160k','-movflags','+faststart',
    '-metadata','title='+(zh?'Weave · 七段碎片，一篇文章。':'Weave · Seven notes. One article.'),dest
  ],{stdio:['pipe','inherit','inherit']})
  const done=once(encoder,'close')
  for(let i=0;i<seconds*fps;i++) {
    const data=draw(i/fps,zh).data()
    if(!encoder.stdin.write(data)) await once(encoder.stdin,'drain')
  }
  encoder.stdin.end()
  const [code]=await done
  if(code!==0)throw new Error('FFmpeg failed with code '+code)
  console.log(dest,fs.statSync(dest).size)
}

function preview() {
  const dest=path.join(out,'weave.gif')
  // Sample the English film and restrict palette work to changing regions.
  const palette='fps=7,scale=672:-1:flags=lanczos,split[a][b];'+
    '[a]palettegen=max_colors=50:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle'
  execFileSync('ffmpeg',['-loglevel','error','-y','-i',output(false),'-filter_complex',
    palette,'-loop','0',dest],{stdio:'inherit'})
  console.log(dest,fs.statSync(dest).size)
}
async function main() {
  fs.mkdirSync(out,{recursive:true})
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'weave-audio-'))
  try {
    const sound=path.join(tmp,'score.f32le')
    fs.writeFileSync(sound,score(seconds,rate))
    for (const zh of [false,true])await film(zh,sound)
    preview()
  } finally {
    fs.rmSync(tmp,{recursive:true,force:true})
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})
