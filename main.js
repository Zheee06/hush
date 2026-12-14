import {sound} from './sound.js'
import {station,lab} from './lab.js'
import {action,yard} from './yard.js'
import {town,decorate} from './town.js'
import * as T from 'three'
import {actor,pose} from './cast.js'
import {view,scene,block,line,mesh,gate,put,flush,glow,shaft,terrain,rand} from './coast.js'
import {key,press} from './input.js'
import {initial,tick,end} from './rules.js'
const sin=Math.sin,abs=Math.abs,hero=put(actor('hero')),guard=put(actor('guard')),beam=shaft(0,1.4,0,4.72,-1,0,.79)
const dogs=Array.from({length:4},()=>{
 let a=put(actor('fox'))
 glow(.19,.04,.13,.23,.23,1,a.b.head)
 return a
})
gate(190)
for(let a of [28,49,63,158,178]){
 block(a,.23,0,.45,.46,2.7,0x2a363e,.05)
 for(let i of [-1,1])block(a,.49,i,.5,.044,.15,0xa6babe)
}
flush()
let s=initial(),last=0,prev=0
const footprints=[],puffs=[],splash=[]
function fx(dt){
 if(Math.floor(s.step/Math.PI)!=prev&&!s.y){
  prev=Math.floor(s.step/Math.PI)
  let wet=s.x<200||s.swim||s.x>1020
  let a=mesh(wet?new T.RingGeometry(.947,1,28):new T.CircleGeometry(1,12),new T.MeshBasicMaterial({color:wet?0xcceeff:0x051321,transparent:true,depthWrite:false}),s.x,s.swim?.058:.036,prev%2?.119:-.119)
  a.rotation.x=-Math.PI/2;a.wet=wet;a.life=1;footprints.push(a)
  if(wet)for(let i=0;i<8;i++){
   let b=mesh(new T.IcosahedronGeometry(.019),new T.MeshBasicMaterial({color:i%3?0x93b5bc:0x302e33}),s.x,.074,0)
   b.v=new T.Vector3(rand()*2-1,rand()*2.66,rand()*2-1);splash.push(b)
  }
 }
 if(Math.floor(s.t*1.16)!=Math.floor((s.t-dt)*1.16)){
  let a=glow(s.x+.19*s.face,s.y+(s.swim?.36:s.mode=='low'?.98:1.56),.1,.23,.17,.35)
  a.life=1;puffs.push(a)
 }
 for(let arr of [footprints,puffs,splash])for(let a of [...arr]){
  if(arr==splash){a.v.y-=dt*8;a.position.addScaledVector(a.v,dt);a.life=a.position.y}
  else{
   a.life-=dt*(arr==puffs?1.6:a.wet?1.22:.22)
   a.material.opacity=a.life*.39
   if(arr==puffs){a.position.y+=dt*.37;a.position.x+=dt*.44;a.scale.addScalar(dt*.67)}
   else if(a.wet)a.scale.setScalar(1-a.life)
   else a.scale.set(.128,.052,1)
  }
  if(a.life<=0){scene.remove(a);a.material.dispose();if(!a.isSprite)a.geometry.dispose();arr.splice(arr.indexOf(a),1)}
 }
}
function draw(dt,snap=false){
 const {x,t,v,step,mode,effort}=s
 hero.breathPhase=(hero.breathPhase||0)+dt*(3+effort*3)
 hero.position.set(x,s.y,0);hero.rotation.y=s.face<0?Math.PI:0
 pose(hero,t,s.march?t*Math.PI*2/.75:step,v,mode,effort)
 guard.visible=beam.visible=x<79
 guard.position.set(x-s.lead,0,-.55)
 pose(guard,t,t*10,s.started?3.6:0,'beam')
 beam.position.set(guard.position.x+.74,1.33,-.31)
 beam.point(new T.Vector3(5,-2.31+sin(t*3)*1.28,.54+sin(t*2)*1.4))
 dogs.forEach((a,i)=>{
  a.visible=x>82&&x<197
  a.position.set(x<144?x-5+s.alert*.38-i*1.43:Math.min(188.5,x-s.lead)-i*1.33,0,i%2?-.63:.37)
  pose(a,t,t*14+i,x<144?s.alert*.4:4)
 })
 s.wide=x>74&&x<90?sin((x-74)*Math.PI/16):0
 town(s,hero,dogs);action(s);lab(s)
 fx(dt);view(s,dt,snap)
 if(location.search=="?test"){const c=document.querySelector("canvas");c.dataset.moving=!!v;c.dataset.air=!!s.y}
 document.body.style.opacity=s.black>0?Math.max(0,1-s.black*5):1
}
terrain(end,(o,x)=>{if(station(o,x))return true;yard(o,x);return decorate(o,x)})
function loop(now){
 let dt=Math.min(.1,(now-last)/1000);last=now
 if(!document.hidden){
  for(let rem=dt;rem>1e-6;rem-=1/60){tick(s,key,press,Math.min(rem,1/60));for(let k in press)delete press[k]}
  sound(s)
  draw(dt)
 }
 requestAnimationFrame(loop)
}
if(location.search=='?capture')window.frame=(x,t,flags)=>{
 s=initial(x);Object.assign(s,{x,t,step:1.27,v:3.5,started:true,lead:3.85,chasing:x<76||x>144&&x<190,flags:JSON.parse(flags||'{}')})
 s.swim=x>820&&x<920;s.lab=x>808&&x<937;if(s.swim)s.mode="swim";if(s.flags.headset)s.dawn=1;if(s.flags.fork)s.march=true;draw(.016,true)
 return s.mode
}
else{draw(0,true);requestAnimationFrame(loop)}
