// Weave motion study · all measurements in 1920 × 1080 canvas coordinates.
'use strict'
const { createCanvas, Path2D } = require('@napi-rs/canvas')

const w = 1920, h = 1080
const canvas = createCanvas(w,h), ctx = canvas.getContext('2d')
const ink = '#123e32', mint = '#afcead', gold = '#f9d567', paper = '#fffcef', accent = '#ab4828'
const serif = '"Charter", "Songti SC"', sans = '"Avenir Next", "Hiragino Sans GB"', mono = 'Menlo'
// Only the checked-in public example feeds this storyboard. The seven brief
// captions below are adaptations for the screen, not verbatim quotations.
const fs = require('node:fs')
const { join } = require('node:path')
const read = file => fs.readFileSync(join(__dirname,'../../examples/weave',file),'utf8').trim()
const records = file => read(file).split(/\r?\n/).map(line => JSON.parse(line))
const sources = records('sources.jsonl')
const letters = sources.map(note => note.origin[0]).join('')
const article = [read('article.en.md'),read('article.md')]
const title = article.map(body => body.split(/\r?\n/)[0].slice(2))
const billing = records('points.jsonl').find(point => point.id==='K012')
const caveat = ['Billing also depends on caching and the client.',billing.anchor]
if (letters!=='ABCDEFG' || !sources[3].text.includes('113 个技能') ||
    !sources[6].text.includes('只比较了新对话输入长度') ||
    !sources[4].text.includes(billing.refs.S005) ||
    article.some((body,i)=>!body.includes(caveat[i]) || !body.includes('207 tokens'))) {
  throw new Error('Review the storyboard against the edited example before rendering.')
}

const notes = [
  ['80+ skills. Read them all?', '80 多份说明都要读？'],
  ['A background listener?', '有程序在后台监听？'],
  ['A tip won’t start a skill.', '推荐不会启动技能。'],
  ['113 skills, same list.', '113 个技能，清单没变。'],
  ['Caching affects billing.', '缓存影响计费。'],
  ['What if I turn it off?', '关掉提醒，清单还在吗？'],
  ['Only new chats tested.', '只比较了新对话。']
]
const clamp = a => Math.min(1, Math.max(0, a))
const lerp = (a,b,p) => a + (b-a)*p
const ease = p => p*p*(3-2*p)
const out = p => 1-(1-p)**3
const anim = (t, start, length, curve = ease) => curve(clamp((t-start)/length))
const layer = f => { ctx.save(); f(); ctx.restore() }
function pose(x,y,r,s,fn) {
  layer(() => { ctx.translate(x,y); ctx.rotate(r); ctx.scale(s,s); fn() })
}
function style(fill, width) {
  if (width) {
    ctx.strokeStyle = fill
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke()
  } else {
    ctx.fillStyle = fill
    ctx.fill()
  }
}
function rect(x,y,dx,dy,fill,r = 0) {
  ctx.beginPath()
  ctx.roundRect(x,y,dx,dy,r)
  style(fill)
}
function path(d,fill,width) {
  const p = new Path2D(d)
  if (width) {
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = fill
    ctx.stroke(p)
  } else { ctx.fillStyle = fill; ctx.fill(p) }
}
function dot(x,y,r,color) {
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2)
  style(color)
}
function shade(fn,strength = .15,dy = 14) {
  layer(() => {
    ctx.shadowColor = 'rgba(8,33,22,'+strength+')'
    ctx.shadowBlur = 23
    ctx.shadowOffsetY = dy
    ctx.shadowOffsetX = 2
    fn()
  })
}
// Prefer exact font sizes. Fit individual bilingual lines within their column.
function text(str,x,y,size,color=ink,family=sans,weight=600,max=1800,align='left') {
  const font = n => weight+' '+n+'px '+family
  ctx.font = font(size)
  const natural = ctx.measureText(str).width
  if (natural>max) ctx.font = font(size * max/natural)
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = color
  ctx.fillText(str,x,y)
  return ctx.measureText(str).width
}
function swash(x,y,width,height,p=1,c=gold) {
  if(p<=0)return
  pose(x,y,0,1,()=>{
    const a = width*p
    path(`M-9 3 Q${a*.61} -6 ${a} 2 l-7 ${height-4} Q${a*.65} ${height+3} -16 ${height+1} Z`,c)
  })
}
function drawStroke(d,len,progress,color,width) {
  if (progress<=0)return
  layer(()=>{
    ctx.setLineDash([len*progress,len+900])
    path(d,color,width)
  })
}
function mark(x,y,s,dark) {
  pose(x,y,0,s,()=>{
    const a = dark ? paper : ink
    path('M0 1h9l13 32h-9z',a)
    path('M13 33 26 1h9L22 33z', dark ? '#8cc19e':'#44816a')
    path('M19 1h9l13 32h-9z',a)
    path('M32 33 45 1h9L41 33z',dark ? gold : '#e4ae13')
  })
}
function header(zh) {
  mark(97,65,1.23,true)
  text('Weave',183,108,56,paper,'Georgia',400)
  text(zh?'样例演示  /  交互为示意':'EXAMPLE   /   SIMULATED INTERACTION',1820,102,35,'#d5e2cf',sans,600,990,'right')
}
function card(x,y,angle,s,f,i,zh) {
  pose(x,y,angle,s,()=>{
    const back = i===6?gold:i===3?'#d6e8ca':paper
    shade(()=>rect(-418,-66,836,132,back,5),.25,10)
    dot(-350,0,35,i===6?ink:'#e5e9d9')
    text(letters[i],-350,14,39,i===6?paper:ink,mono,500,52,'center')
    text(notes[i][+zh],-278,18,51,ink,sans,600,654)
    if (i===6) drawStroke('M-282 32 Q-150 22 353 29',645,f,ink,3.5)
  })
}
function intro(t,zh) {
  const exit = anim(t,3.19,.50)
  layer(()=>{
    ctx.globalAlpha = 1-exit
    ctx.translate(-190*exit,0)
    const appear = anim(t,0,.65,out)
    text(zh?'七段碎片，写成一篇文章':'SEVEN NOTES. ONE ARTICLE.',100,305,40,mint,sans,600,740)
    text(zh?'每一轮都要':'207 tokens',94,515+(1-appear)*24,zh?135:152,paper,serif,700,776)
    const line = zh?'多扣 207 tokens？':'every turn?'
    text(line,91,696+(1-appear)*35,zh?114:150,gold,serif,700,805)
    drawStroke('M105 747 C204 713 507 712 765 747 Q683 745 562 754',915,anim(t,.81,.7),gold,6)
    drawStroke('M88 761 Q228 728 532 737',470,anim(t,1.15,.5),gold,2.6)
    drawStroke('M525 829 C568 979 889 951 949 902',520,anim(t,1.8,.75),gold,5)
    drawStroke('M895 897 L951 901 Q930 922 933 951',120,anim(t,2.49,.23),gold,5)
  })
  const xs=[1411,1376,1401,1370,1416,1382,1405]
  const rs=[-.035,.018,-.015,.019,-.014,.02,-.015]
  for (let i=0;i<7;i++) {
    const q=anim(t,.11*i-.18,.71,out)
    const k=anim(t,3.19+.052*i,.68)
    const dx=xs[i]+(1-q)*(38+2*i)
    const dy=227+116*i+(1-q)*36
    const angle=rs[i]+(1-q)*.048+.007*Math.sin(t*2+i)
    card(lerp(dx,962,k),lerp(dy,584,k),lerp(angle,0,k),1-k*.12,anim(t,2.51,.55),i,zh)
  }
}
function cursor(x,y,click,fade) {
  layer(()=>{
    ctx.globalAlpha*=fade
    if(click>0&&click<1) layer(()=>{
      ctx.globalAlpha*=1-click
      ctx.beginPath();ctx.arc(x,y,20+click*90,0,Math.PI*2);style(ink,6)
    })
    pose(x,y,-.08,1-.18*Math.sin(Math.PI*anim(click,0,.56)),()=>{
      const shape='M0 0 L4 89 L25 69 L44 109 L65 98 L46 59 L76 57 Z'
      shade(()=>path(shape,'#fffef3',11),.2,7)
      path(shape,ink)
    })
  })
}
function page(t,zh) {
  const grow=anim(t,3.93,.72)
  const zoom=anim(t,8.29,.72)
  const x=lerp(578,98,grow),y=lerp(527,170,grow)
  const width=1920-2*x,height=lerp(116,819,grow)
  const cursorX = zh?1388:1150
  const cursorY = 846
  // Hold the selected number under the camera during the push in.
  pose(cursorX,cursorY,0,1+zoom*.093,()=>{
    ctx.translate(-cursorX,-cursorY)
    pose(960,580,.016*grow,1,()=>rect(x-960+11,y-580+11,width,height,'#d7d6ba',6))
    shade(()=>rect(x,y,width,height,paper,6))
    layer(()=>{
      ctx.beginPath();ctx.rect(x,y,width,height);ctx.clip()
      ctx.globalAlpha *= anim(t,4.37,.29)
      const rise = 30*(1-grow)
      ctx.translate(0,rise)
      text(zh?'成稿节选   /   Skill Radar':'ARTICLE EXCERPT   /   SKILL RADAR',198,276,37,'#44745e',sans,600)
      text(title[+zh],193,416,zh?88:111,ink,serif,700,1558)
      rect(197,466,1524,3,'#bdc6b1')
      const first=anim(t,4.52,.32,out)
      layer(()=>{
        ctx.globalAlpha *= first
        text(zh?'清单列出名称和路径。推荐一个技能不会启动它。':'A suggestion doesn’t run the skill.',198,586+20*(1-first),64,ink,sans,500,1525)
      })
      const second=anim(t,4.78,.52,out)
      layer(()=>{
        ctx.globalAlpha *= second
        ctx.translate(0,24*(1-second))
        text(zh?'这次对照里，113 个技能的清单逐字相同。':'In one test, the list of 113 skills stayed the same.',198,706,64,ink,sans,500,1525)
        const lead=zh?'打开提醒后，新对话的输入多了约':'Reminders added about'
        const a = text(lead,198,838,63,ink,sans,500,zh?925:698)
        const numX = 219+a
        swash(numX-3,773,418,94,anim(t,5.67,.6))
        const numW=text('207 tokens',numX,838,78,ink,serif,700,410)
        text(zh?'。':'at chat start.',numX+numW+(zh?6:25),838,63,ink,sans,500,1690-numX-numW)
      })
    })
    const u=anim(t,6.72,1.16)
    cursor(1872+180*u+(cursorX-2052)*u,1150-295*u-78*Math.sin(Math.PI*u),anim(t,7.99,.58),anim(t,6.7,.25)*(1-zoom))
  })
}
function trace(t,zh) {
  const enter=anim(t,8.61,.65,out)
  layer(()=>{
    ctx.translate(-80*(1-enter),0)
    text(zh?'点击数字，回到原文':'FOLLOW THE NUMBER',97,325,43,mint,sans,600,652)
    text('207',78,643,365,gold,serif,700,604)
    text('tokens',96,792,138,paper,serif,400,640)
    drawStroke('M105 847 C143 800 394 805 555 838 Q479 833 432 840',605,anim(t,9.24,.66),gold,5)
  })
  const a=anim(t,8.85,.72), b=anim(t,10.25,.72)
  drawStroke('M717 514 C790 514 731 360 854 360',310,a,gold,5)
  drawStroke('M717 514 C832 514 670 781 859 781',451,b,gold,5)
  if (a>0) dot(717,514,11*a,gold)
  for (let i=0;i<2;i++) {
    const show=anim(t,[8.88,10.28][i],.73,out)
    const y=[369,791][i]
    layer(()=>{
      ctx.globalAlpha*=show
      pose(1323+390*(1-show),y+43*(1-show),[.011,-.013][i]+(1-show)*.08,1,()=>{
        const back=i?'#ffeb9f':paper
        shade(()=>rect(-507,-188,1014,376,back,5))
        dot(-437,-106,39,ink)
        text(i?'G':'D',-437,-91,43,paper,mono,500,80,'center')
        const caption=i?(zh?'后续纠正':'CORRECTION'):(zh?'测试记录':'TEST NOTE')
        text(caption,-372,-91,39,ink,sans,700)
        text(sources[i?6:3].id,442,-91,34,'#51715b',mono,500,170,'right')
        const lines = i
          ? (zh?['这次只比较了','新对话的输入长度。']:['Only the input at the start','of a new chat was measured.'])
          : (zh?['同一组 113 个技能，','打开提醒增加约 207 tokens。']:['Same 113 skills. Reminders','added about 207 tokens.'])
        lines.forEach((s,k)=>text(s,-449,17+101*k,zh?72:71,ink,sans,600,902))
        if(i)drawStroke(zh?'M-452 141 Q-183 132 120 143':'M-450 136 Q-257 131 -87 140',zh?587:379,anim(t,11.38,.57),ink,4)
      })
    })
  }
  const show=anim(t,11.96,.42,out)
  layer(()=>{
    ctx.globalAlpha*=show
    text(zh?'这次没测每轮费用。':'No per-turn cost measured.',99,974+(1-show)*26,53,paper,sans,600,655)
  })
}
function audit(t,zh) {
  const erase=anim(t,14.85,.84)
  const miss=anim(t,15.62,.49,out)
  const source=anim(t,16.13,.65,out)
  const fix=anim(t,17.97,.6)
  const ok=anim(t,18.62,.54)
  const sheetY=lerp(314,204,source)
  // The sentence is deliberately cut from a test copy. The preselected
  // wording is checked against the sentence recorded for K012.
  pose(960,sheetY,0,1,()=>{
    shade(()=>rect(-859,0,1718,465,paper,6))
    const label=fix>.1 ? (zh?'草稿副本   /   补回限定条件':'TEST COPY   /   CAVEAT RESTORED')
      : (zh?'草稿副本   /   刻意删去一句':'TEST COPY   /   REMOVE ONE SENTENCE')
    text(label,-780,91,38,'#557962',sans,600,1430)
    text(zh?'这次没测后续每一轮，更没测账单。':'The test didn’t measure later turns or charges.',-784,223,78,ink,serif,700,1570)
    const limit=caveat[+zh]
    const tint = fix>0?'#d5e8ce':'#ffe599'
    const length=zh?1195:1575
    swash(-774,284,length,100,fix>0?fix:1-erase,tint)
    layer(()=>{
      ctx.beginPath()
      ctx.rect(-794,270,(length+24)*(fix>0?fix:1-erase),135)
      ctx.clip()
      text(limit,-784,359,78,ink,serif,700,1550)
    })
    layer(()=>{
      ctx.globalAlpha *= miss*(1-anim(t,17.77,.2))
      text(zh?'缺少限定条件':'Missing caveat',-780,357,68,accent,sans,600)
      text(billing.id,775,355,57,accent,mono,500,240,'right')
      ctx.setLineDash([17,13])
      path('M-780 390 H776',accent,4)
    })
    const x=-794+(length+24)*(1-erase)
    if(erase>0&&erase<1) rect(x,279,7,109,accent)
  })
  if (source>0) layer(()=>{
    ctx.globalAlpha *= source
    pose(960,855+247*(1-source),-.015+.043*(1-source),1,()=>{
      shade(()=>rect(-805,-130,1610,260,'#ffecac',5))
      dot(-717,0,48,ink)
      text('E',-717,19,55,paper,mono,500,95,'center')
      text(zh?'原文   /   S005':'SOURCE NOTE   /   S005',-624,-41,38,'#526342',sans,600)
      text(zh?billing.refs.S005:'Caching and the client affect billing.',-627,62,72,ink,sans,600,1280)
      drawStroke('M625 -20 L663 29 Q710 -36 772 -95',240,ok,'#206348',16)
      layer(()=>{
        ctx.globalAlpha*=ok
        text(billing.id,704,87,36,'#206348',mono,500,175,'center')
      })
    })
  })
}
function outro(t,zh) {
  const a=anim(t,20.8,.95,out)
  pose(960,496+(1-a)*58,0,.9+.1*a,()=>{
    mark(-500,-154,4.34,true)
    text('Weave',-228,-7,244,paper,'Georgia',400,740)
    text(zh?'七段碎片，一篇文章。':'Seven notes. One article.',0,166,91,paper,serif,700,1550,'center')
    text('$weave-notes',0,356,74,gold,mono,500,1340,'center')
    drawStroke('M-286 397 Q-178 374 282 387 L191 393',697,anim(t,21.75,.6),gold,5)
  })
}
// A broad folded-paper wipe separates the evidence and the audit.
// The logo and interaction label stay still for the first four shots.
function wipe(t,start,from,to,fill) {
  const p=anim(t,start,.91)
  if(p===0) return from()
  if(p===1) return to()
  const x=lerp(-660,2160,p)
  const boundary=`M${x} -50 l-140 1200`
  layer(()=>{ctx.clip(new Path2D(boundary+' H2500 V-50 Z'));from()})
  layer(()=>{ctx.clip(new Path2D(boundary+' H-1100 V-50 Z'));to()})
  path(boundary+' h530 l140 -1200 Z',fill)
  path(boundary+' h30 l140 -1200 Z','#fffce559')
}
function scene(t,zh) {
  rect(0,0,w,h,ink)
  if(t<4.43) {
    if(t<4.28)intro(t,zh)
    if(t>3.94)page(t,zh)
  } else if(t<13) {
    wipe(t,8.28,()=>page(t,zh),()=>trace(t,zh),gold)
  } else if(t<20) {
    wipe(t,13.5,()=>trace(t,zh),()=>audit(t,zh),mint)
  } else {
    wipe(t,20.42,()=>audit(t,zh),()=>outro(t,zh),gold)
  }
  if(t<21.33)layer(()=>{
    ctx.globalAlpha=1-anim(t,20.31,.24)
    rect(0,0,w,138,ink)
    header(zh)
  })
  return canvas
}

module.exports=scene
