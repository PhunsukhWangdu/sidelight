/* Usage: node render.cjs ./takes ./media [lesson-en ...] */
const fs = require('node:fs');
const path = require('node:path');
const {spawn, execFileSync} = require('node:child_process');
const {once} = require('node:events');
const assert = require('node:assert/strict');
const {createCanvas} = require('@napi-rs/canvas');
const {draw, beats, run, S} = require('./motion.cjs');
const {pages} = require('./script.json');
const [work,dest,...only] = process.argv.slice(2);
if (!work || !dest) throw new Error('Specify the take directory and the media directory.');
fs.mkdirSync(dest,{recursive:true});

const hz = 24000;
function audioCut(segments, voice, start, duration){
  // The script marks readable phrase breaks. Align each one to a nearby quiet point.
  const weight = str=>Math.max(1,str.replace(/[\s\p{P}]/gu,'').length);
  const cuts=segments.map(s=>s.trim());
  const text=segments.join('');
  let used=0;
  const boundaries=[start];
  for(const row of cuts.slice(0,-1)){
    used+=weight(row);
    const ideal=start+duration*used/weight(text);
    const low=Math.max(boundaries.at(-1)+.6,ideal-.48);
    const high=Math.min(ideal+.48,start+duration-.6);
    let best=Infinity, at=ideal;
    for(let s=low;s<high;s+=.01){
      let power=0;
      for(let j=-600;j<=600;j+=5)power+=voice[Math.floor(s*hz)+j]**2;
      const score=power+0.19*Math.abs(s-ideal);
      if(score<best){at=s;best=score}
    }
    boundaries.push(at);
  }
  boundaries.push(start+duration+.1);
  return cuts.map((row,i)=>[boundaries[i],boundaries[i+1],row]);
}
function clock(s){
  return new Date(Math.round(s*1000)).toISOString().slice(11,23);
}
function makeCaptions(voice, cues) {
  const entries = cues.flatMap(c=>audioCut(c.segments,voice,c.onset/S,c.duration));
  assert(entries.every(([a,b],i)=>a<b && (!i||entries[i-1][1]<=a)));
  return 'WEBVTT\n\n'+entries.map(([a,b,s])=>clock(a)+' --> '+clock(b)+'\n'+s+'\n').join('\n');
}

// Short, original earcons. A distinct pitch follows each page number across edits.
function sound(voice, cues, teaser) {
  function pluck(start, frequency, gain, decay) {
    const base=Math.round(start*hz);
    for(let i=0;i<hz*decay*6&&i+base<voice.length;i++){
      const t=i/hz, w=2*Math.PI*t*frequency;
      const env=(1-Math.exp(-t/.008))*Math.exp(-t/decay);
      voice[base+i]+=gain*env*(Math.sin(w)+.26*Math.sin(2.002*w)+.08*Math.sin(3.01*w));
    }
  }
  for(const {tag,start,length} of cues) {
    const s=start/S;
    if(tag==='open'||tag==='end'||tag==='compare'||(teaser&&tag==='watch')){
      [196,293.665,493.883].forEach((n,i)=>pluck(s+.07+i*.105,n,.042,.21));
    }
    if(tag==='ask')for(let i=0;i<3;i++)pluck(s+length/S-1.65+i*.57,493.88,.032,.043);
    if(beats[tag] && !(teaser&&tag==='watch')){
      for(const [at,index,seconds] of beats[tag]){
        if(seconds===0)continue;
        const when=s+at*length/S+seconds*.57;
        const note=[261.63,293.66,329.63,392,493.88][pages[index-1]-1];
        pluck(when,note,.051,.07);
        if(tag==='reveal')pluck(when+.12,note*1.5,.042,.21);
      }
    }
  }
  return Buffer.from(voice.buffer,voice.byteOffset,voice.byteLength);
}

function sampleKey(scene, i) {
  // Reuse the last frame whenever everything has come to rest.
  const t=i/S, {tag,length}=scene;
  if(tag==='ask')return i;
  if(['open','end','limit','compare'].includes(tag))return Math.min(i,30);
  if(['rule','queue','watch'].includes(tag))return i;
  const current=beats[tag].filter(row=>row[0]*length<=i).at(-1);
  if(t<.56||i<current[0]*length+current[2]*S+1)return i;
  return 'still-'+current[1];
}

async function render(name) {
  const zh=name.endsWith('zh'), teaser=name.startsWith('teaser');
  const cues=JSON.parse(fs.readFileSync(path.join(work,name+'.json'),'utf8'));
  const bytes=fs.readFileSync(path.join(work,name+'.f32'));
  const voice=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
  const frames=cues.reduce((sum,c)=>sum+c.length,0);
  assert.equal(voice.length, frames*hz/S);
  fs.writeFileSync(path.join(dest,name+'.vtt'),makeCaptions(voice,cues));
  if(process.env.CAPTIONS_ONLY)return;
  const mix=path.join(work,name+'-mix.f32');
  fs.writeFileSync(mix,sound(voice,cues,teaser));

  const cv=createCanvas(1920,1080),ctx=cv.getContext('2d');
  ctx.scale(1.5,1.5);
  if(teaser){
    const question=cues.find(c=>c.tag==='ask');
    draw(ctx,zh,question,Math.ceil(question.length*.22),{poster:true});
    fs.writeFileSync(path.join(dest,name+'.png'),cv.toBuffer('image/png'));
  }else{
    draw(ctx,zh,cues[0],cues[0].length-1);
    fs.writeFileSync(path.join(dest,zh?'poster-zh.png':'poster.png'),cv.toBuffer('image/png'));
  }
  if(process.env.POSTERS_ONLY)return;
  const target=path.join(dest,name+'.mp4');
  const child=spawn('ffmpeg',['-loglevel','error','-y',
    '-f','rawvideo','-s','1920x1080','-pix_fmt','rgba','-r',String(S),'-i','pipe:0',
    '-f','f32le','-ar',String(hz),'-ac','1','-i',mix,
    '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709',
    '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
    '-c:v','libx264','-threads','4','-crf','17','-preset','veryfast','-pix_fmt','yuv420p',
    '-c:a','aac','-ar','48000','-b:a','128k','-metadata','title=Trace — '+cues[0].title,
    '-metadata:s:a:0','language='+(zh?'zho':'eng'),'-movflags','+faststart',target],
    {stdio:['pipe','inherit','inherit']});
  const exit=once(child,'close');
  child.stdin.on('error',e=>{throw e});
  for(const cue of cues) {
    let prior, frame;
    for(let i=0;i<cue.length;i++){
      const key=sampleKey(cue,i);
      if(key!==prior){
        draw(ctx,zh,cue,i,{teaser});
        frame=Buffer.from(cv.data());
        prior=key;
      }
      if(!child.stdin.write(frame))await once(child.stdin,'drain');
    }
  }
  child.stdin.end(); assert.equal((await exit)[0],0);
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',target]));
  const [v,a]=probe.streams;
  assert.equal(Number(v.nb_frames),frames);
  assert.equal(a.codec_name,'aac');assert.equal(v.codec_name,'h264');
  assert(Math.abs(v.duration-a.duration)<.05);
  console.log(name, v.duration, 'seconds', frames, 'frames');
  if(name==='teaser-en'){
    execFileSync('ffmpeg',['-y','-loglevel','error','-i',target,
      '-vf','fps=9,scale=740:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=100:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
      '-loop','0',path.join(dest,'trace.gif')]);
  }
}

(async()=>{
  const editions=only.length?only:['teaser-en','teaser-zh','lesson-en','lesson-zh'];
  for(const name of editions)await render(name);
  console.log('Verified final page faults for both capacities.',Object.values(run).map(pair=>pair.map(row=>row.at(-1).faults)));
})().catch(e=>{console.error(e);process.exitCode=1});
