/* Verify a release without installing the graphics or voice dependencies. */
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const script = require('./script.json');
const {run, S} = require('./motion.cjs');
const root = process.argv[2] ?? path.resolve(__dirname, '../../../docs/trace/media');

// Independent implementation. Store timestamps and select the oldest key.
for (const policy of ['FIFO','LRU']) for (const size of [3,4]) {
  const active = new Map();
  let faults = 0;
  const ordered = ()=>Array.from(active.keys()).sort((a,b)=>active.get(a)-active.get(b));
  script.pages.forEach((page,time)=>{
    let evicted = null;
    const hit = active.has(page);
    if (!hit) {
      faults++;
      if (active.size === size) {
        evicted = ordered()[0];
        active.delete(evicted);
      }
    }
    if (!hit || policy === 'LRU')active.set(page,time);
    assert.deepEqual(run[policy][size-3][time+1],{page,hit,evicted,faults,line:ordered()});
  });
  console.log(policy,size,'slots,',faults,'faults');
}
const probe = file=>JSON.parse(execFileSync('ffprobe',[
  '-v','error','-show_streams','-of','json',path.join(root,file)
])).streams;
const stamp = s=>s.split(':').reduce((sum,n)=>sum*60+Number(n),0);
for (const product of ['lesson','teaser']) for (const lang of ['en','zh']) {
  const name=product+'-'+lang;
  const [v,a]=probe(name+'.mp4');
  assert.equal(v.codec_name,'h264');
  assert.equal(a.codec_name,'aac');
  assert.equal(a.tags.language,lang==='en'?'eng':'zho');
  assert.deepEqual([v.width,v.height],[1920,1080]);
  assert.equal(Number(v.nb_frames),Math.round(S*v.duration));
  assert(Math.abs(v.duration-a.duration)<.05);
  const [lo,hi] = product==='lesson'?[45,90]:[15,25];
  assert(v.duration>=lo && v.duration<=hi);
  const captions=fs.readFileSync(path.join(root,name+'.vtt'),'utf8').trim().split(/\r?\n\r?\n/);
  assert.equal(captions.shift(),'WEBVTT');
  const words = script[product].flatMap(shot=>shot[lang==='en'?3:4].split('|').map(p=>p.trim()));
  assert.equal(captions.length,words.length);
  let prior=0;
  captions.forEach((block,i)=>{
    const [time,phrase]=block.split(/\r?\n/);
    const [start,end]=time.split(' --> ').map(stamp);
    assert(start>=prior && start<end && end<=v.duration);
    assert.equal(phrase, words[i]);
    prior=end;
  });
  const poster=product==='teaser'?name:(lang==='en'?'poster':'poster-zh');
  const [image]=probe(poster+'.png');
  assert.deepEqual([image.width,image.height],[1920,1080]);
  // Decode every frame and audio packet to catch incomplete files.
  execFileSync('ffmpeg',['-v','error','-xerror','-i',path.join(root,name+'.mp4'),'-f','null','-']);
  console.log(name, Number(v.duration),'seconds,',captions.length,'caption cues');
}
const [gif]=probe('trace.gif');
assert.equal(gif.codec_name,'gif');
assert(Number(gif.nb_frames)>2);
console.log('All queue states, sound and picture durations, captions, posters and GIF verified.');
