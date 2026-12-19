// Original miniature for felt keys, pencil, paper and a mouse click.
// Pitched partials and filtered pseudo-random noise only. No samples.
'use strict'

module.exports = function score(duration, rate) {
  const channels = [new Float32Array(duration * rate), new Float32Array(duration * rate)]
  let seed = 6409
  function noise() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    return seed/2147483648-1
  }
  function mix(start,len,pan,gain,sample) {
    const pos=Math.round(start*rate)
    const l=Math.sqrt((1-pan)/2)*gain, r=Math.sqrt((1+pan)/2)*gain
    for(let i=0;i<rate*len && i+pos<channels[0].length;i++) {
      const t=i/rate, x=sample(t,t/len)
      channels[0][pos+i]+=x*l
      channels[1][pos+i]+=x*r
    }
  }
  const {sin,exp,PI}=Math
  function pluck(t,midi,gain=.13,len=2.5) {
    const f=2*PI*440*2**((midi-69)/12)
    const pan=(midi-59)/48
    mix(t,len,pan,gain,(s,u)=>{
      const p=f*s
      const strings=.75*sin(p)+.25*sin(p*1.002)
      const over=.26*sin(2.003*p)*exp(-s*3)+.14*sin(3.012*p)*exp(-s*8)
      return (strings+over)*(1-exp(-s*210))*exp(-u*5.4)*(1-u*u)
    })
  }
  function brush(t,len,amount,pan=0,edge=.25) {
    let lp=0,fast=0
    mix(t,len,pan,amount,(s,u)=>{
      const white=noise()
      lp+=(white-lp)*edge*.24
      fast+=(white-fast)*edge
      return (fast-lp)*sin(PI*u)**1.4*(.9+.09*sin(157*s)+.08*sin(235*s))
    })
  }
  function tap(t,f,gain) {
    mix(t,.08,.18,gain,s=>(.48*noise()+sin(2*PI*s*f)+.28*sin(2*PI*s*f*2.7))*exp(-s*110))
  }

  // Eight bars at 80 bpm. Leave gaps for the sounds of the check and repair.
  const chords=[[41,48,57,64],[43,50,59,62],[45,52,60,64],[40,47,55,62],
                [41,48,57,64],[38,45,53,60],[43,50,55,62],[36,48,55,64]]
  chords.forEach((chord,i)=>chord.forEach((m,j)=>pluck(i*3+.04+j*.056,m,.106-j*.01,3.7)))
  for(const [t,m] of [[.1,72],[.47,76],[.85,79],[1.97,76],[2.72,72],[3.12,71],
    [4.23,67],[4.62,74],[5.72,76],[6.86,69],[8.1,76],[8.45,79],[9.19,71],
    [10.33,74],[11.41,76],[12.12,72],[13.2,69],[14.31,65],[15.74,62],
    [16.49,65],[17.24,69],[18.13,71],[18.86,74],[19.24,79],[20.39,74],
    [21.12,72],[21.52,76],[21.89,79],[22.62,84]]) pluck(t,m,m===84?.085:.116)
  for(let i=0;i<7;i++) {
    brush(.04+.11*i,.13,.096,.34,.4)
    tap(.09+.11*i,245+i*21,.042)
  }
  for(const t of [3.32,3.66,4.05,8.44,9.02,10.42,13.66,16.19,20.59]) {
    brush(t,.49,.155,-.12,.086)
    brush(t+.09,.21,.071,.22,.2)
  }
  for(const t of [.9,1.85,2.57,5.78,9.31,11.45,14.94,15.22,18.05,21.85])
    brush(t,.36,.044,0,.68)
  tap(8.01,1380,.26)
  tap(8.103,980,.17)
  tap(15.73,410,.18)
  brush(18.62,.17,.077,.14,.69)
  brush(18.77,.28,.068,.16,.64)
  // Short, decorrelated room reflections and a clean tail.
  const wave=new Float32Array(rate*duration*2)
  for(const [i,channel] of channels.entries()) {
    const lag = [3743,4537][i]
    for(let p=0;p<channel.length;p++) {
      if(p>=lag) channel[p]+=.19*channel[p-lag]
      const fade=Math.max(0,Math.min(1,(channel.length-1-p)/rate/.8))
      wave[p*2+i]=Math.tanh(channel[p]*2.45)*fade*.88
    }
  }
  return Buffer.from(wave.buffer)
}
