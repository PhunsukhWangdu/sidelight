const test=require('node:test')
const assert=require('node:assert/strict')
const sim=require('../docs/trace/lab.js')
test('Belady example, last eviction and the control',()=>{
  const s=[1,2,3,4,1,2,5,1,2,3,4,5]
  assert.deepEqual(['FIFO','LRU'].flatMap(r=>[3,4].map(c=>sim(s,c,r).at(-1).faults)),[9,10,10,8])
  assert.deepEqual(sim(s,4,'FIFO')[11],{queue:[1,2,3,4],drop:5,faults:9,hit:false})
  assert.throws(()=>sim(s,0,'LRU'))
  assert.throws(()=>sim([0],1,'FIFO'))
  assert.throws(()=>sim([],2,'other'))
  assert.equal(sim([],2,'FIFO').length,1)
})
test('Every step agrees with independently timestamped inserts and touches',()=>{
  for(const r of ['FIFO','LRU']) for (const c of [1,2,3,4,8])for(let k=0;k<64;k++){
    const s=Array.from({length:12},(_,i)=>((k*113+i*i*7+(k>>i%5))%5)+1)
    const state=new Map(), result=sim(s,c,r)
    let faults=0
    s.forEach((n,i)=>{
      const hit=state.has(n)
      let drop=null
      if(!hit){
        faults++
        if(state.size===c){
          const oldest=Math.min(...state.values())
          drop=[...state.keys()].find(key=>state.get(key)===oldest)
          state.delete(drop)
        }
      }
      if(!hit||r==='LRU')state.set(n,i)
      assert.deepEqual(result[i+1],{queue:[...state.keys()].sort((a,b)=>state.get(a)-state.get(b)),drop,hit,faults})
    })
  }
})
