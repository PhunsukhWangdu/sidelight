'use strict'
// Oldest candidate first. Positions describe replacement order, not physical movement.
function simulate(stream, capacity, policy) {
  if (!Array.isArray(stream) || stream.some(n=>!Number.isSafeInteger(n) || n<1)
    || !Number.isSafeInteger(capacity) || capacity<1 || !['FIFO','LRU'].includes(policy)) throw Error('Invalid experiment')
  const history=[{queue:[],faults:0,drop:null,hit:false}]
  for(const page of stream){
    const before=history[history.length-1], queue=before.queue.slice(), hit=queue.includes(page)
    let drop=null
    if(!hit){
      if(queue.length===capacity) drop=queue.shift()
      queue.push(page)
    }else if(policy==='LRU'){
      queue.splice(queue.indexOf(page),1)
      queue.push(page)
    }
    history.push({queue,drop,hit,faults:before.faults+Number(!hit)})
  }
  return history
}
if(typeof module==='object') module.exports=simulate
if(typeof document!=='undefined') start()
function start(){
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
  const zh=document.documentElement.lang==='zh-CN', l=(en,cn)=>zh?cn:en
  const original=[1,2,3,4,1,2,5,1,2,3,4,5]
  let stream=original.slice(), rule='FIFO', step=11, timer, vote='', running=false
  const init=new URLSearchParams(location.search)
  if(/^[1-5]{12}$/.test(init.get('q')))stream=Array.from(init.get('q'),Number)
  if(init.get('r')==='LRU') rule='LRU'
  if(/^(?:[0-9]|1[0-2])$/.test(init.get('s'))) step=Number(init.get('s'))
  const lang=$('#lang')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function draw(){
    const base=stream.join('')===original.join(''), fifo=rule==='FIFO', n=stream[step-1], next=stream[step]
    const two=[3,4].map(k=>simulate(stream,k,rule)), [a,b]=two.map(t=>t[step])
    const rows=[]
    for(const [j,state] of [a,b].entries()){
      const row=$('#row'+j), slots=row.querySelector('.slots')
      const old=new Map(Array.from(slots.children,x=>[x.textContent,x.getBoundingClientRect().left]))
      slots.replaceChildren()
      for(let k=0;k<j+3;k++){
        const p=state.queue[k], tile=document.createElement('span')
        tile.textContent=p||''
        tile.className=(p?'':'empty ')+(p===stream[11]?'key ':'')+(n&&p===n?'active':'')
        slots.append(tile)
      }
      if(old.size && !reduced.matches) for(const t of slots.children) if(t.textContent && t.animate){
        const dx=old.get(t.textContent)
        if(dx===undefined)t.animate([{transform:'translateY(-9px)',opacity:.2},{transform:'none',opacity:1}],{duration:340})
        else t.animate([{transform:'translateX('+(dx-t.getBoundingClientRect().left)+'px)'},{transform:'none'}],{duration:370,easing:'ease-out'})
      }
      const info=!step?l('Empty','等待读取'):state.hit?l('Hit · '+n+' is here','命中 · 已有 '+n):state.drop?l('Out '+state.drop+'  →  In '+n,'换走 '+state.drop+' → 放入 '+n):l('Load '+n,'放入 '+n)
      row.querySelector('.result').textContent=info
      row.querySelector('strong').textContent=state.faults
      row.classList.toggle('missing',!!step&&!state.hit)
      rows.push((3+j)+l(' slots, pages ',' 格，页码 ')+state.queue.join(' ')+' · '+info+' · '+state.faults+l(' misses',' 次缺页'))
    }
    $('#step').textContent=String(step).padStart(2,'0')+' / 12'
    $('#sequence').replaceChildren(...stream.map((p,i)=>{
      const el=document.createElement('button')
      el.className=i<step?'read':''
      el.textContent=p
      el.setAttribute('aria-label',l('Read '+(i+1)+', page '+p,'第 '+(i+1)+' 步，读 '+p))
      if(i+1===step)el.setAttribute('aria-current','step')
      el.onclick=()=>{move(i+1);$('#sequence').children[i].focus({preventScroll:true})}
      return el
    }))
    const desc=fifo?l('FIFO · The first page in leaves first. Reading it again keeps its place.','先来先出 · 先放进来的页先离开。再次读到它，位置也不变。'):l('LRU · The least recently used page leaves first. Reading a page moves it to the right.','最近最少使用 · 最久没用的页先离开，刚读过的排到右边。')
    $('#rule').textContent=desc
    all('[data-rule]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.rule===rule))
    $('#prev').disabled=step===0
    $('#next').disabled=step===12
    $('#next').textContent=step===11?l('Reveal','揭晓'):l('Next','下一步')
    $('#play').textContent=running?l('Pause','暂停'):step===0||step>=11?l('Play from start','从头播放'):l('Continue','继续播放')
    $('#quiz').hidden=step!==11
    const hit=[a,b].map(v=>v.hit)
    const which=hit[0]?(hit[1]?'neither':'4'):(hit[1]?'3':'both')
    const answers={both:l('Both rows reload ','两排都要重新加载 '),neither:l('Both rows kept ','两排都保留了 '),'3':l('Only the 3-slot row reloads ','只有 3 格这排要重新加载 '),'4':l('Only the 4-slot row reloads ','只有 4 格这排要重新加载 ')}
    let headline, body
    if(step===11){
      headline=l('Page '+next+' comes next. Which row must load it?','最后一次读 '+next+'，哪一排需要重新加载？')
      body=l('Look for '+next+' in each row. If it’s missing, add one miss.','找找 '+next+' 还在哪一排。每次找不到，就记一次缺页。')
    } else if(step===12){
      headline=(vote?(vote===which?l('Exactly. ','猜对了。'):l('Look again. ','再看一下。')):'')+answers[which]+n+l('.','。')
      body=(base&&fifo?l('On read 11 the larger row evicted 5. ','第 11 步，4 格这排刚把 5 换走。'):base?l('This time both kept 1 and 2 at read 7. ','这次第 7 步，两排都保住了 1、2。'):'')+l('Total misses: '+a.faults+' vs '+b.faults+'. Change one read or switch the rule.','总缺页 '+a.faults+' 对 '+b.faults+'。换个规则或改一次读取再试。')
    }else{
      headline=!step?l('Start empty. Each slot fits one page.','从空开始。每格只能放一页。'):l('Read '+n+'. ','读 '+n+'。')+(which==='both'?l('Both need to load it.','两排都要加载。'):which==='neither'?l('Both already have it.','两排都能直接用。'):l('Only the '+which+'-slot row needs to load it.','只有 '+which+' 格这排需要加载。'))
      body=base&&step===7?fifo?l('Page 1 just got a hit. It still arrived first in the larger row. Watch the next read.','刚用过 1，它仍是 4 格这排最早进入的页。看下一步。'):l('Both rows kept 1. It was used more recently than 3 and 4.','刚用过 1，两排都先换走了更久没用的页。'):l('Next read: '+next+'. If full, make room by removing the leftmost page.','下一次读 '+next+'。内存满了又找不到，就换走最左边的页。')
    }
    $('#headline').textContent=headline
    $('#explain').textContent=body
    $('#state').textContent=rows.join(' / ')+' '+headline+' '+body
    $('#input').value=stream.join(' ')
    if(lang)lang.search='?s='+step+'&r='+rule+'&q='+stream.join('')
  }
  function stop(){clearTimeout(timer);running=false}
  function move(to,answer=''){stop();step=Math.max(0,Math.min(12,to));vote=answer;draw()}
  function tick(){
    if(step>=11)stop()
    draw()
    if(running)timer=setTimeout(()=>{step++;tick()},step===7?3100:step<4?1200:1850)
  }
  $('#play').onclick=()=>{if(running){stop();draw();return}if(step>=11)step=0;vote='';running=true;tick()}
  $('#prev').onclick=()=>move(step-1)
  $('#next').onclick=()=>move(step+1)
  all('[data-rule]').forEach(el=>el.onclick=()=>{rule=el.dataset.rule;move(step)})
  all('[data-answer]').forEach(el=>el.onclick=()=>move(12,el.dataset.answer))
  $('#reset').onclick=()=>{stream=original.slice();rule='FIFO';$('#error').textContent='';move(11)}
  $('#edit').onsubmit=e=>{
    e.preventDefault()
    const digits=$('#input').value.replace(/[\s,，]/g,'')
    if(!/^[1-5]{12}$/.test(digits)){
      $('#error').textContent=l('Enter 12 page numbers from 1 to 5.','请输入 12 个页码，每个在 1 到 5 之间。')
      return
    }
    stream=Array.from(digits,Number);$('#error').textContent='';move(11);$('#edit').parentElement.open=false;$('#headline').focus()
  }
  $('#input').onfocus=()=>{if(running){stop();draw()}}
  document.addEventListener('keydown',e=>{
    if(e.target.closest('input,video,textarea')||e.metaKey||e.ctrlKey||e.altKey)return
    if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(step+(e.key==='ArrowRight'?1:-1))}
  })
  draw()
}
