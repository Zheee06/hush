import {controls} from './route-input.js'
import {tick,initial,end} from './rules.js'
import assert from 'node:assert/strict'
function play(secret=false){
 let s=initial(),dt=1/60,swim=0
 for(let i=0;i<60000;i++){
  const k=controls(s,secret)
  tick(s,k,k,dt)
  if(s.swim)swim+=dt
  if(s.black){console.log('caught',s);break}
  if(s.x>=end)break
 }
 console.log(secret?'Secret':'Standard',s.t.toFixed(1),'seconds, swim',swim.toFixed(1))
 assert.ok(swim>0&&swim<60)
 assert.ok(s.t>=360&&s.t<=420)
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
const ridge=initial(89)
advance(ridge,8.5,{KeyC:true,KeyD:true})
assert.ok(ridge.ridgeTime>=8.4&&!ridge.chasing)
advance(ridge,1.55,{KeyC:true})
assert.ok(ridge.chasing)
advance(ridge,27,run)
assert.ok(!ridge.black&&ridge.x>188)
const pack=initial(133)
pack.failures=2
advance(pack,4,run)
assert.equal(pack.chaserSpeed,3.63*.8)
console.log('Safe reveal, automatic vaults, climb, two-failure assist and checkpoint reset passed')
let danger=initial(792)
danger.flags={gear:true,tag:true,breach:true,hoist:true,rope:true,brake:true,crash:true,fork:true,lever:true}
danger.t=3.74
advance(danger,2,run)
assert.ok(!danger.black,'two extra safe seconds')
danger.t=6
advance(danger,.5,{KeyD:true})
assert.ok(danger.black)
advance(danger,1.1)
assert.equal(danger.x,792)
assert.equal(danger.echo||0,0)
assert.ok(danger.flags.gear)
assert.equal(danger.flags.listenerCatches,1)
for(let i=0;i<1000&&danger.x<812;i++){
 tick(danger,controls(danger),{},1/60)
 assert.equal(danger.black,0)
}
assert.equal(danger.cp,812)
assert.equal(danger.failures,0)
danger.t=22
advance(danger,.5,run)
assert.ok(danger.black)
advance(danger,1.1)
assert.equal(danger.flags.listenerCatches,2)
assert.equal(danger.x,812)
for(let i=0;i<900;i++){
 tick(danger,{KeyD:true,Space:danger.x>839},{},1/60)
 assert.ok(!danger.black,'Listener must disengage after the second catch')
}
assert.ok(danger.x>843)
const rung=initial(812)
rung.flags={...danger.flags,listenerCatches:0}
rung.x=839.61;rung.t=6
advance(rung,1.5,run)
assert.ok(!rung.black)
console.log('Extended pump window, two-catch release and stationary ladder passed')
const hall=initial(664)
hall.flags=danger.flags
for(let a of [688,702]){
 hall.x=a;hall.t=5.98;advance(hall,.95)
 assert.ok(hall.x<a-8)
}
hall.x=695;hall.t=5.98;advance(hall,1)
assert.equal(hall.x,695)
console.log('Catch, recovery, checkpoint persistence, repeated pulses and cover passed')
