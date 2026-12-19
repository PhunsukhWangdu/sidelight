/* Every tile in the film is positioned from the page history below. A row shows
   eviction order, not physical addresses. The leftmost item leaves first. */
const {pages} = require('./script.json');
const assert = require('node:assert/strict');

function simulate(capacity, policy) {
  const line = [], history = [{line: [], faults: 0}];
  for (const page of pages) {
    const i = line.indexOf(page);
    const hit = i >= 0;
    const evicted = !hit && line.length === capacity ? line.shift() : null;
    if (!hit) line.push(page);
    if (hit && policy === 'LRU') line.push(line.splice(i, 1)[0]);
    history.push({line: line.slice(), faults: history.at(-1).faults + Number(!hit), page, hit, evicted});
  }
  return history;
}
const run = Object.fromEntries(['FIFO','LRU'].map(r=>[r,[3,4].map(c=>simulate(c,r))]));
assert.deepEqual(run.FIFO.map(a=>a[11].line), [[5,3,4],[1,2,3,4]]);
assert.deepEqual(run.FIFO.map(a=>a[12].faults), [9,10]);
assert.deepEqual(run.LRU.map(a=>a[12].faults), [10,8]);

// Local beats, scaled to each actual take. The last value is animation length in seconds.
const beats = {
  setup: [[0,0,0]],
  fill: [[0,0,0],[.17,1,.62],[.46,2,.62],[.74,3,.62]],
  queue: [[0,3,0]],
  four: [[0,3,0],[.19,4,.92]],
  lead: [[0,4,0],[.12,5,.74],[.48,6,.74]],
  rule: [[0,6,0]],
  five: [[0,6,0],[.24,7,1.02]],
  tie: [[0,7,0],[.10,8,.68],[.44,9,.7]],
  watch: [[0,9,0],[.04,10,.63]],
  drop: [[0,10,0],[.23,11,.96]],
  ask: [[0,11,0]],
  reveal: [[0,11,0],[.06,12,.82]],
  lru: [[0,0,0],[.20,1,.41],[.34,2,.41],[.48,3,.41],[.62,4,.41]],
  lruhit: [[0,4,0],[.02,5,.84],[.23,6,.84],[.65,7,.9]],
  lrulast: [[0,7,0],[.01,8,.46],[.17,9,.46],[.33,10,.46],[.49,11,.46],[.65,12,.46]]
};
const S = 24;
const limit = t=>Math.max(0,Math.min(1,t));
const smooth = t=>limit(t)**2*(3-2*limit(t));
const out = t=>1-(1-limit(t))**3;
const mix = (a,b,t)=>a+(b-a)*t;
const cream='#F3F5E9', sage='#A7C3BC', mint='#98FFD1', rose='#FF90AC', ink='#071917';
const ink2='#0B2220', dark='#173330', border='#31534C', amber='#FFE6AA';
const sans='"Helvetica Neue", "Arial", "Hiragino Sans GB", "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const mono='"Menlo", "DejaVu Sans Mono", monospace';

function draw(g, zh, scene, frame, opts={}) {
  const {tag, title, length} = scene;
  const time = frame/S, u = frame/length;
  const enzh = (en,cn)=>zh?cn:en;
  const rule = tag.startsWith('lru') ? 'LRU' : 'FIFO';
  const t = out(time/.53);
  function alpha(opacity, fn){g.save();g.globalAlpha*=limit(opacity);fn();g.restore()}
  function path(stroke,width,fn,fill) {
    g.beginPath();fn();
    if (fill) {g.fillStyle=fill;g.fill()}
    if (stroke) {g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
  }
  function line(x,y,X,Y,color,width=1.5){path(color,width,()=>{g.moveTo(x,y);g.lineTo(X,Y)})}
  function box(x,y,w,h,r,fill,edge,width=1.5){
    path(edge,width,()=>g.roundRect(x,y,w,h,r),fill);
  }
  function dot(x,y,r,c){path(null,0,()=>g.arc(x,y,r,0,2*Math.PI),c)}
  function txt(str,x,y,size,col=cream,bold=true,align='left',max=2000,family=sans){
    str=String(str); const font = s=>(bold?'700 ':'400 ')+s+'px '+family;
    g.font=font(size);
    const actual=g.measureText(str).width;
    if(actual>max)g.font=font(size*max/actual);
    g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y);
  }
  function logo(x,y,k=1){
    g.save();g.translate(x,y);g.scale(k,k);
    for (let j of [-1,1]) {
      const col=j===-1?mint:rose;
      path(col,4.5,()=>{g.moveTo(0,0);g.bezierCurveTo(23,0,21,12*j,45,12*j)});
      dot(45,12*j,4.6,col);
    }
    dot(0,0,5,cream);
    txt('Trace',60,0,32);
    g.restore();
  }
  function top(label){
    logo(62,51);
    line(225,36,225,66,border);
    txt('SIDELIGHT',248,52,19,sage,true,'left',250,mono);
    txt(label,1218,52,22,mint,true,'right',560);
    line(60,90,1220,90,border,1);
  }
  function headline(text){
    alpha(.75+.25*t,()=>txt(text,59,146+7*(1-t),zh?48:49,cream,true,'left',1160));
  }
  function tile(x,y,s,n,mark='normal'){
    const kept=n===5;
    const outgoing=mark==='out', hit=mark==='hit', load=mark==='load';
    const fill=outgoing?rose:kept?mint:hit?'#215D49':'#24433E';
    const stroke=outgoing?rose:hit?mint:load?rose:kept?mint:'#486760';
    const w=stroke===rose||hit?3.5:1.7;
    const r=s*.115,k=s*.185;
    g.save();g.translate(x,y);
    // Small folded corner identifies each page, even without colour.
    path(stroke,w,()=>{
      g.moveTo(r,0);g.lineTo(s-k,0);g.lineTo(s,k);
      g.lineTo(s,s-r);g.quadraticCurveTo(s,s,s-r,s);
      g.lineTo(r,s);g.quadraticCurveTo(0,s,0,s-r);
      g.lineTo(0,r);g.quadraticCurveTo(0,0,r,0);g.closePath();
    },fill);
    path(null,0,()=>{g.moveTo(s-k,0);g.lineTo(s-k,k);g.lineTo(s,k);g.closePath()},kept||outgoing?'#163F35':'#76978E');
    txt(n,s*.49,s*.519,s*.61,kept||outgoing?ink:cream,true,'center');
    g.restore();
  }
  function backdrop(){
    g.fillStyle=ink;g.fillRect(0,0,1280,720);
    const glow=g.createRadialGradient(970,0,20,930,90,910);
    glow.addColorStop(0,'#143833');glow.addColorStop(1,ink);
    g.fillStyle=glow;g.fillRect(0,0,1280,720);
  }
  function marquee(){
    top(enzh('THE MEMORY EXPERIMENT   /   01','内存实验   /   01'));
    const hero=tag==='open';
    const lines = hero ? enzh(['More memory.','More page faults?'],['多一格内存，','缺页反而更多？']) :
      enzh(['Ask a question.', 'Watch the answer.'],['说出问题，', '看懂原理。']);
    alpha(.8+.2*t,()=>{
      txt(lines[0],55,265-12*t,zh?87:79,cream,true,'left',716);
      txt(lines[1],55,357-12*t,zh?87:79,hero?rose:mint,true,'left',716);
      txt(hero?enzh('12 requests    /    3 slots vs 4','读取 12 次    /    3 格对 4 格'):enzh('Diagram    +    animation    +    interactive replay','原理图    +    讲解动画    +    交互重播'),61,475,hero?32:30,sage,false,'left',750,sans);
    });
    // Radiating lines and a fan of numbered pages establish the visual language.
    for(let j=0;j<7;j++){
      alpha(.50-j*.065,()=>path('#477E6F',1.8,()=>g.arc(1024,356,177+23*j,0,2*Math.PI)));
    }
    [[4,24,43,-.20],[3,5,22,-.09],[2,-10,-4,.01],[5,-45,-29,.13]].forEach(([n,x,y,rot],j)=>{
      const v=out((time-j*.055)/.72);
      g.save();g.translate(1034+x,349+y+38*(1-v));g.rotate(rot*v);
      g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=25;g.shadowOffsetY=11;
      tile(-110,-110,220,n);g.restore();
    });
  }
  function summary(){
    const reveal=tag==='limit';
    top(enzh('TOTAL PAGE FAULTS','累计缺页次数'));
    headline(title);
    const labels=[[enzh('3 slots','3 格'),310],[enzh('4 slots','4 格'),675]];
    labels.forEach(([label,x])=>txt(label,x+72,237,27,sage,true,'center'));
    const names = reveal?['FIFO']:['FIFO','LRU'];
    for(let i=0;i<names.length;i++){
      const y=(reveal?367:327)+i*152, name=names[i];
      const [a,b]=run[name].map(row=>row.at(-1).faults);
      const color=b>a?rose:mint;
      box(60,y-63,1160,126,17,ink2,border);
      txt(name,91,y,42,cream,true,'left',170,mono);
      txt(a,382,y,85,cream,true,'center');
      const v=out((time-.18-.2*i)/.56);
      line(487,y,487+155*v,y,sage,3);
      if(v>.9)for(const dy of [-1,1])line(625,y-10*dy,642,y,sage,3);
      alpha(v,()=>{
        txt(b,747,y,85,color,true,'center');
        box(882,y-34,290,68,34,color);
        txt(b>a?enzh('1 extra fault','多缺 1 次'):enzh('2 fewer faults','少缺 2 次'),1027,y+1,32,ink,true,'center');
      });
    }
    if(reveal)txt(enzh('Page faults count loads. They do not tell you elapsed time.','缺页次数记录加载次数，不能直接当成运行时间。'),61,524,32,sage,false,'left',1145);
    else txt('github.com/PhunsukhWangdu/sidelight',61,590,25,mint,false,'left',1160,mono);
  }
  function board(){
    const list = opts.teaser && tag==='watch' ? [[0,10,0]] : beats[tag];
    const [start,index,seconds] = list.filter(b=>b[0]<=u).at(-1);
    const a = seconds?limit((frame-length*start)/(S*seconds)):1;
    const page = pages[index-1];
    const ask=tag==='ask';
    const atEnd=tag==='reveal'&&index===12;
    const lab = rule==='FIFO'?enzh('First in, first out','先来先出'):enzh('Least recently used','最久没用的页先走');
    top(rule+'    /    '+lab);
    headline(title);
    txt(enzh('Read','读页'),60,227,25,sage);
    const pitch=86.5, offset=226;
    for(let k=0;k<12;k++){
      const x=offset+k*pitch, active=index===k+1, pending=index<k+1;
      const next=ask&&k===11;
      box(x-36,201,72,52,11,active?cream:pending?ink2:dark,next?mint:active?cream:border,next?3:1.4);
      txt(pages[k],x,228,30,active?ink:pending?cream:sage,true,'center');
      if(active)box(x-19,262,38,4,2,mint);
      if(next)txt('?',x+24,214,16,mint,true,'center');
    }
    const yTitle=307, x0=242, pitchX=122, size=105;
    txt(enzh('Memory','内存'),60,yTitle,23,sage);
    txt(enzh('First out','左侧先换走'),x0,yTitle,23,sage);
    txt(enzh('This read','本次读取'),805,yTitle,23,sage);
    txt(enzh('Faults','累计缺页'),1218,yTitle,23,sage,true,'right');
    for(let j=0;j<2;j++){
      const y=390+154*j, count=j+3;
      const history=run[rule][j], state=history[index], prev=history[Math.max(0,index-1)];
      const progress=smooth((a-.23)/.59), loaded=out((a-.48)/.5), leave=smooth(a/.46);
      const hit=state.hit, accent=hit?mint:rose;
      txt(count,60,y,63);
      txt(enzh('slots','格'),111,y+6,25,sage,false);
      const urgent=['rule','queue','watch'].includes(tag)&&a===1;
      for(let k=0;k<count;k++){
        const x=x0+pitchX*k;
        g.setLineDash([6,6]);
        box(x,y-size/2,size,size,13,'#0D221F','#4B7367',2);
        g.setLineDash([]);
      }
      if(state.evicted && leave<1){
        alpha(1-leave,()=>tile(x0-57*leave,y-size/2-17*leave,size,state.evicted,'out'));
      }
      // For LRU hits the accessed page travels above its neighbours, then settles last.
      const moving=hit&&rule==='LRU'&&prev.line.indexOf(page)!==state.line.indexOf(page);
      for(let k=0;k<state.line.length;k++){
        const num=state.line[k], old=prev.line.indexOf(num);
        if(moving&&page===num)continue;
        const column=old<0?k+.49*(1-loaded):mix(old,k,progress);
        const visible=old<0?loaded:1;
        const focus=page===num&&a>.52&&!['queue','rule','watch','ask'].includes(tag);
        alpha(visible,()=>tile(x0+column*pitchX,y-size/2,size,num,focus?(hit?'hit':'load'):'normal'));
      }
      if(moving){
        const from=prev.line.indexOf(page), dest=state.line.indexOf(page);
        const x=x0+mix(from,dest,progress)*pitchX;
        tile(x,y-size/2-32*Math.sin(progress*Math.PI),size,page,'hit');
      }
      if(urgent&&(state.line.length===count)){
        const pulse=.46+.44*Math.cos(time*3);
        alpha(pulse,()=>box(x0-6,y-size/2-6,size+12,size+12,17,null,amber,3));
        if(tag!=='watch')dot(x0-17,y,5,amber);
      }
      let main=hit?enzh('Hit','命中'):enzh('Fault','缺页');
      let note=hit?(rule==='FIFO'?enzh('Keep '+page,page+' 留在原位'):enzh('Use '+page+' again',page+' 排到右边')):
        state.evicted?enzh('Drop '+state.evicted+'   /   Load '+page,'换走 '+state.evicted+'，放入 '+page):enzh('Load '+page,'放入 '+page);
      if(!index){main=enzh('Empty','空');note=enzh('Ready to read','等待读取')}
      if(ask){main=enzh('Hit or fault?','命中还是缺页？');note=enzh('Next up   /   5','下一次读 5')}
      if(atEnd&&hit)note=enzh('5 is still here','5 还在这里');
      alpha(.15+.85*smooth((a-.06)/.4),()=>{
        txt(main,805,y-17,37,ask?cream:index?accent:sage,true,'left',254);
        txt(note,805,y+26,24,sage,false,'left',258);
      });
      const n=a<.57?prev.faults:state.faults;
      const bump=prev.faults!==state.faults?Math.sin(Math.PI*loaded):0;
      txt(n,1218,y,78+8*bump,atEnd?(j?rose:mint):n>0&&!hit&&!ask?rose:cream,true,'right');
      if(!j)line(60,y+77,1220,y+77,border,1.4);
    }
    if(ask)box(60,624,1160*(1-limit(u)),4,2,mint);
    else line(60,625,1220,625,border,1.3);
  }
  backdrop();
  if(tag==='open'||tag==='end')marquee();
  else if(tag==='compare'||tag==='limit')summary();
  else board();
  if(opts.poster){
    txt(enzh('12 requests    /    3 slots vs 4    /    A page replacement experiment','12 次读取    /    3 格对 4 格    /    内存换页实验'),61,673,24,sage,false);
  } else if(opts.teaser) {
    txt(tag==='end'?'$trace-concept':enzh('SIMULATION    /    PAGE REPLACEMENT','可复算模拟    /    内存换页'),62,tag==='end'?576:646,20,sage,false,'left',590,zh?sans:mono);
    txt(tag==='end'?'github.com/PhunsukhWangdu/sidelight':'PhunsukhWangdu / sidelight',1218,tag==='end'?576:646,21,mint,false,'right',590,mono);
  }
}
module.exports={draw, beats, run, S};
