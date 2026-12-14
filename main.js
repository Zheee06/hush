import {guidance} from './guidance.js'
import {sound,prepareIntro,beginAudio} from './sound.js'
import {station,lab} from './lab.js'
import {action,yard} from './yard.js'
import {town,decorate} from './town.js'
import * as T from 'three'
import {actor,pose} from './cast.js'
import {view,scene,block,line,mesh,gate,put,flush,glow,shaft,terrain,rand} from './coast.js'
import {key,press,showFork} from './input.js'
import {initial,tick,end,hurdles,covers} from './rules.js'
const begin=document.getElementById('begin')
const capture=location.search==='?capture'
if(capture)begin.remove()
const introReady=capture?null:prepareIntro()
const sin=Math.sin,cos=Math.cos,hero=put(actor('hero')),guard=put(actor('guard')),beam=shaft(0,1.4,0,4.72,-1,0,.79)
// Above the channel the pack can be seen and heard before it descends.
const smooth=T.MathUtils.smoothstep
const dogs=Array.from({length:4},()=>{
 const a=put(actor('fox'))
 const compile=a.material.onBeforeCompile
 a.material.onBeforeCompile=shader=>{
  compile(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.4);
   outgoingLight+=vec3(.27,.57,.76)*rim;
   #include <opaque_fragment>
  `)
 }
 a.material.customProgramCacheKey=()=> 'fox-rim'
 for(const side of [-1,1]){
  glow(.175,.056,.101*side,.29,.29,.92,a.b.head,0x8beaff)
  glow(.175,.056,.101*side,.095,.095,1.9,a.b.head,0xeaffff)
 }
 return a
})
const ridgeHeight=u=>1.14*(1-smooth(u,142,150))+.18*sin(u*.42)
const boulder=new T.DodecahedronGeometry()
for(let i=80;i<155;i++){
 const y=ridgeHeight(i)
 block(i,y*.5-.23,-3.4,1.05,y+.42,2.75,0x263945,(ridgeHeight(i+1)-ridgeHeight(i-1))*.5)
 block(i,y-.18,-2.28,1.26,.37,.7,0x354858,.1*sin(i),boulder)
}
flush()
gate(190)
const helpPath=glow(0,0,0,1.75,.28,.6,scene,0xffbc55)
const exits=[]
const gold=new T.MeshBasicMaterial({color:0xffca75})
function guide(x,y,z,size){
 const bar=mesh(new T.BoxGeometry(.072,.048,size),gold,x,y,z)
 const halo=glow(0,.03,.05,1.9,.83,.57,bar,0xffb555)
 exits.push([bar,halo,x])
}
for(const a of hurdles){
 block(a,.23,0,.45,.46,2.7,0x2a363e,.05)
 for(const i of [-1,1])block(a,.49,i,.5,.044,.15,0xa6babe)
 guide(a-.18,.48,.78,.48)
}
for(const [x,y] of [[190,2.5],[635,3.47],[840,2.84],[873,3.15],[888,2.53]]){
 guide(x-.09,y,.25,1.04)
 guide(x-1.09,.07,.45,.72)
}
for(const x of covers)guide(x,.072,.78,.64)
flush()
function pursuit(){
 const {x,t,lead,v}=s
 const converge=smooth(x,0,8)
 const exit=smooth(x,69,80)
 const guardX=Math.min(x,76)-lead
 guard.visible=beam.visible=x<112
 guard.position.set(guardX,0,-5.4+5.95*converge-6*exit)
 guard.rotation.y=-.55*(1-converge)+exit*(.84+sin(t)*.6)
 pose(guard,t,t*10,x<76&&s.started?s.chaserSpeed||v:0,'beam')
 beam.position.copy(guard.position).add(new T.Vector3(.67*cos(guard.rotation.y),1.32,.21-.67*sin(guard.rotation.y)))
 const search=1-converge+exit
 beam.point(new T.Vector3(4.6,-2.15+sin(t*2.4)*1.01,search*(3.45*sin(t*1.56)+1)-.72))
 for(const [i,a] of dogs.entries()){
  a.visible=x>60&&x<222
  if(!a.visible)continue
  const approach=smooth(s.ridgeTime,8.4,10.4)
  const drop=smooth(s.ridgeTime,10+i*.17,11.68+i*.17)
  const watch=Math.max(90,x+.68)-i*1.47-s.alert*.18
  const chase=Math.min(188.55,x-lead)-i*1.34
  const u=T.MathUtils.lerp(watch,chase,approach)
  const z=T.MathUtils.lerp(-2.76-.42*(i%2),.34-.5*(i%2),drop)
  a.position.set(u,ridgeHeight(u)*(1-drop)+.27*sin(Math.PI*drop),z)
  const waiting=x<85||s.ridgeTime<8.4||x>=190||s.climb
  a.rotation.y=(1-smooth(x,87,90))*-Math.PI+(.56*sin(drop*Math.PI))
  pose(a,t,t*14+i,waiting?0:s.chaserSpeed||v)
  a.b.head.rotation.y=-(.52+s.alert*.15)*(1-drop)
 }
 helpPath.visible=s.failures>=2
 if(helpPath.visible){
  helpPath.position.set(x+1.22,.095,.3)
  helpPath.material.opacity=.66+.19*sin(t*3.5)
 }
 for(const [bar,halo,at] of exits){
  bar.visible=Math.abs(at-x)<26
  const help=s.failures>=2&&at>x-1&&at<x+11
  halo.material.opacity=(help?1.45:.57)*(.89+.11*sin(t*4))
  halo.scale.set(help?3:1.66,help?1.9:.8,1)
 }
}
let s=initial(),last=0,prev=0
const footprints=[],puffs=[],splash=[]
const buttons=document.querySelector('nav')
function fx(dt){
 if(Math.floor(s.step/Math.PI)!=prev&&!s.y){
  prev=Math.floor(s.step/Math.PI)
  let wet=s.x<200||s.swim||s.x>920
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
 pursuit()
 town(s,hero,dogs);action(s);lab(s)
 fx(dt);view(s,dt,snap)
 showFork(x>=498&&x<636&&!s.climb)
 const struggling=s.failures>=2
 const hint=x>=85&&s.ridgeTime<8.4?'quiet':s.ridgeTime>=8.4&&s.ridgeTime<11.6?'run':struggling&&x>181&&x<190?'climb':''
 if(buttons.className!==hint)buttons.className=hint
 if(location.search=="?test"){const c=document.querySelector("canvas");c.dataset.moving=!!v;c.dataset.air=!!s.y}
 document.body.style.opacity=s.black>0?Math.max(0,1-s.black*5):1
}
terrain(end,(o,x)=>{if(station(o,x))return true;yard(o,x);return decorate(o,x)})
function loop(now){
 let dt=Math.min(.1,(now-last)/1000);last=now
 if(!document.hidden){
  for(let rem=dt;rem>1e-6;rem-=1/60){tick(s,key,press,Math.min(rem,1/60));for(let k in press)delete press[k]}
  guidance(s)
  sound(s)
  draw(dt)
 }
 requestAnimationFrame(loop)
}
if(capture)window.frame=(x,t,flags)=>{
 s=initial(x);Object.assign(s,{x,t,step:1.27,v:3.5,started:true,lead:2.35,chaserSpeed:3.64,chasing:x>=10&&x<76||x>144&&x<190,flags:JSON.parse(flags||'{}')})
 s.ridgeTime=x<85?0:x<100?(x-85)*.76:11.7;s.swim=x>780&&x<840;s.lab=x>768&&x<851;if(s.swim)s.mode="swim";if(s.flags.headset)s.dawn=1;if(s.flags.fork)s.march=true;draw(.016,true)
 return s.mode
}
else{
 draw(0,true)
 await introReady
 begin.textContent='Tap to begin'
 begin.disabled=false
 function start(){
  beginAudio()
  begin.remove()
  window.removeEventListener('keydown',start)
  last=performance.now()
  requestAnimationFrame(loop)
 }
 begin.addEventListener('click',start,{once:true})
 window.addEventListener('keydown',start)
}
