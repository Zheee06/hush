import {tick,initial,end} from './rules.js'
import assert from 'node:assert/strict'
function play(secret=false){
 let s=initial(),dt=1/60
 for(let i=0;i<60000;i++){
  let {x,t,flags:f}=s
  let jump=[28,49,63,158,178,190,675].some(a=>a-x<1.36&&a>x)
  let low=x>92&&x<132||x>263.63&&x<270.2||x>289&&x<301
  let k={KeyD:true,Space:jump,KeyC:low,KeyE:x>539&&x<676||x>1003&&!f.headset},p={...k,KeyF:x>234&&x<238||x>302&&x<307}
  if(x>259&&x<259.08&&(t*.83+267)%(2*Math.PI)<5.7)k.KeyD=false
  if(x>269&&x<269.03&&(t*.83+267)%(2*Math.PI)<4)k.KeyD=false
  // extra
  p.KeyF ||= x>813&&x<818
  if(x>830&&x<919.61&&t%6>3.7)k.KeyD=false
  if([920,967,982].some(a=>a>x&&a-x<1.2))k.Space=true
  for(let a of [81,383,939])if(secret&&Math.abs(x-a)<1){k.KeyE=true;k.KeyC=true}
  p.KeyF ||= x>355&&x<360||x>448&&x<453
  k.KeyE ||= x>419.5&&x<429||x>476&&x<479
  if(x>717&&x<805&&(x-718+17)%17<.07&&t%6>.4)k.KeyD=false
  tick(s,k,p,dt)
  if(s.black){console.log('caught',s);break}
  if(s.x>=end)break
 }
 console.log(s.t.toFixed(1),s.x,s.flags)
 assert.equal(s.x,end)
 assert.equal(s.flags.silence,secret)
}
play()
play(true)

function advance(s,seconds,k={}){
 for(let i=0;i<Math.round(seconds*60);i++)tick(s,k,{},1/60)
}
const wait=initial()
advance(wait,8)
assert.equal(wait.black,0)
advance(wait,.2,{KeyD:true})
advance(wait,1)
assert.ok(wait.black)
advance(wait,1)
assert.equal(wait.x,0)
const stuck=initial(27.5)
advance(stuck,1.12,{KeyD:true})
assert.ok(stuck.black)
let danger=initial(864)
danger.flags={gear:true,tag:true,breach:true,hoist:true,rope:true,brake:true,crash:true,fork:true,lever:true}
danger.t=4
advance(danger,.5,{KeyD:true})
assert.ok(danger.black)
advance(danger,1.1)
assert.equal(danger.x,864)
assert.equal(danger.echo||0,0)
assert.ok(danger.flags.gear)
const hall=initial(704)
hall.flags=danger.flags
for(let a of [728,742]){
 hall.x=a;hall.t=5.98;advance(hall,.95)
 assert.ok(hall.x<a-8)
}
hall.x=735;hall.t=5.98;advance(hall,1)
assert.equal(hall.x,735)
console.log('Catch, recovery, checkpoint persistence, repeated pulses and cover passed')
