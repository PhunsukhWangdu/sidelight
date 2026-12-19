'use strict'
// The same two increments, once with overlapping reads and once in order.
const assert=require('node:assert/strict')
const zh=process.argv.includes('--zh')
const l=(en,cn)=>zh?cn:en
const lesson={
  lang:l('en','zh-CN'),title:l('Two likes. Why only +1?','点了两个赞，为什么只多了一个？'),
  note:l('The left and right columns track private copies. The middle holds the shared count. Each colored marker is one request.','左右两栏分别显示两人的副本，中间是共享总数。每个彩色块代表一次点赞请求。'),
  sources:[l('Model: two clients, successful reads and writes, no other writers. Each write replaces the full value. No atomic increment, lock or conflict detection.','简化模型。两次请求都成功，没有其他写入者，整值覆盖。未使用原子加一、锁或冲突检测。')],
  view:'route',stations:l(['Ada','Shared','Bo'],['小甲','共享总数','小乙']),objects:l(['Like A','Like B'],['甲点赞','乙点赞']),poster:'clash',steps:[]
}
function run(serial){
  const copies=[null,null],positions=[0,2]
  let total=10
  function add(id,label,caption,seconds,pause=false){
    const state=[copies[0],total,copies[1]].map(v=>String(v??'–'))
    lesson.steps.push({id,label,caption,seconds,positions:positions.slice(),state,pause})
  }
  function read(i){copies[i]=total;positions[i]=1}
  function plus(i){copies[i]++;positions[i]=i*2}
  function save(i){total=copies[i];positions[i]=1}
  read(0)
  if(!serial) {
    read(1)
    add('read',l('Both read 10.','两人都读到了 10。'),l('Each person gets a private copy of the same number.','两个人几乎同时点赞，各自拿到一份总数的副本。'),4)
  }
  plus(0)
  if(!serial){
    plus(1)
    add('add',l('Both calculate 11.','两人都算出 11。'),l('Each adds one to their own copy. The shared total is still 10.','两人分别加一。还没人写回，所以共享总数仍是 10。'),4)
  }
  save(0)
  if(!serial){
    add('guess',l('Ada saves 11. What will Bo save?','小甲写回 11。小乙会写回几？'),l('Look at Bo’s copy. Does Bo ever read the new total?','注意小乙手里的数字。小乙有没有重新读取总数？'),4,true)
  }else{
    read(1);plus(1)
    add('replay',l('Replay. Bo waits for Ada to save.','再试一次。小甲写完，小乙才读。'),l('Bo now reads 11 and adds one. The new copy holds 12.','这次小乙读到 11，再加一，手里的数字就变成了 12。'),4)
  }
  save(1)
  if(!serial)add('clash',l('Bo saves 11 over 11.','小乙用 11 覆盖了 11。'),l('Saving replaces the number. Both saves worked, yet the total rose only once.','写回会替换整个数字。两次写入都成功了，总数却只多了一个。'),5)
  if(serial)add('serial',l('Bo saves 12. Both likes count.','小乙写回 12。两个赞都算上了。'),l('Only the timing changed. The second read now sees the first save.','只改变了读取时机，第二个人就能看到第一个人的结果了。'),4)
  return total
}
assert.equal(run(false),11)
assert.equal(run(true),12)
console.log(JSON.stringify(lesson,null,2))
