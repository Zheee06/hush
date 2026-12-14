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
  p.KeyF ||= x>355&&x<360||x>448&&x<453
  k.KeyE ||= x>419.5&&x<429||x>476&&x<479
  if(x>717&&x<805&&(x-718+17)%17<.07&&t%6>.4)k.KeyD=false
  tick(s,k,p,dt)
  if(s.black){console.log('caught',s);break}
  if(s.x>=end)break
 }
 console.log(s.t.toFixed(1),s.x,s.flags)
 assert.equal(s.x,end)
}
play()
