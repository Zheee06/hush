import {controls} from './route-input.js'
import {tick,initial,end} from './rules.js'
import assert from 'node:assert/strict'
function play(secret=false){
 let s=initial(),dt=1/60
 for(let i=0;i<60000;i++){
  const k=controls(s,secret)
  tick(s,k,k,dt)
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
const run={KeyD:true}
advance(wait,2,run)
advance(wait,3)
assert.equal(wait.black,0,'the distant sweep is safe')
for(let fail=1;fail<=2;fail++){
 for(let i=0;i<300&&wait.x<14;i++)advance(wait,1/60,run)
 assert.ok(wait.x>=14)
 assert.equal(wait.chaserSpeed,3.62)
 advance(wait,1)
 assert.ok(wait.black)
 advance(wait,1)
 assert.equal(wait.x,0)
 assert.equal(wait.failures,fail)
}
advance(wait,4,run)
assert.equal(wait.chaserSpeed,3.62*.8)
advance(wait,18,run)
assert.equal(wait.cp,79)
assert.equal(wait.failures,0)
for(let hz of [20,30,60,120]){
 const sprint=initial()
 const escape=initial(133)
 for(let frame=0;frame<hz*24;frame++){
  tick(sprint,{axis:.74},{},1/hz)
  tick(escape,{axis:.74,Space:escape.x>188.2},{},1/hz)
  assert.ok(!sprint.black&&!escape.black)
 }
 assert.ok(sprint.x>=79&&escape.x>190)
}
const pack=initial(133)
pack.failures=2
advance(pack,4,run)
assert.equal(pack.chaserSpeed,3.68*.8)
console.log('Safe reveal, automatic vaults, climb, two-failure assist and checkpoint reset passed')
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
