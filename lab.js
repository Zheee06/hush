import * as T from 'three'
import {actor} from './cast.js'
import {stones,pumpSafe,pumpCycle,pumping} from './rules.js'
import {scene,put,mesh,glow,shaft,block,line,flush,rand} from './coast.js'
const {sin,cos,abs}=Math
const silver=new T.MeshStandardMaterial({color:0x99b7c7,metalness:.47,roughness:.42})
const lamps=[],fans=[],steam=[]
const bezel=new T.MeshStandardMaterial({color:0x10232e,metalness:.6,roughness:.4})
const lit=new T.MeshBasicMaterial({color:0x91ffea})
const casing=new T.CircleGeometry(.92,32),rim=new T.TorusGeometry(.9,.07,6,32)
const blade=new T.BoxGeometry(.23,.7,.08)
const axle=new T.SphereGeometry(.19,12,6)
export function station(o,x){
 if(x<760||x>=854)return false
 block(x,5,-10,20,19,1,0x14242d)
 block(x,11,0,20,2,17,0x15232c)
 for(let a=x-9;a<x+10;a+=6.67){
  const pump=put(actor('pump'),a,-.43,-5,o)
  line(a,7,-4,a,10,-2,.43)
  line(a,9,-2,a,8,4,.31)
  line(a+1.5,0,-5,a+1.5,11,-5,.21)
  for(let i of [2,4,6]){
   line(a,i,-7,a+6.68,i,-7,.32)
   block(a,i,-7,.41,.95,.95)
  }
  // Keep the working face above the water, visible both side-on and
  // looking along the channel. The asymmetric blade makes rotation legible.
  const housing=put(new T.Group(),a,2.24,-3.38,o)
  mesh(casing,bezel,0,0,0,housing)
  mesh(rim,lit,0,0,.1,housing)
  const fan=put(new T.Group(),0,0,.12,housing)
  for(let i=0;i<5;i++){
   const theta=i*Math.PI*2/5
   mesh(blade,i?silver:lit,-.48*sin(theta),.48*cos(theta),0,fan).rotation.z=theta+.24
  }
  mesh(axle,silver,0,0,.06,fan)
  fans.push(fan)
  lamps.push(glow(0,0,.2,2.8,2.8,.5,housing,0x66ffde))
  shaft(a,8,-3,-2,-9,3,1.77,o).material.uniforms.strength.value=.38
  for(let i=0;i<4;i++)steam.push([a,glow(a,0,-2,2.76,1.56,.64,o),rand()])
 }
 if(x>780&&x<840){
  block(x,-3,0,20,.27,10)
  return true
 }
 return false
}
// One continuous amber door frame, lit from its far side over the ladder.
const exit=put(new T.Group(),840,0,0)
// A recessed bulkhead cuts off the bright sky beyond the pump room.
const panel=new T.MeshStandardMaterial({color:0x152937,metalness:.35,roughness:.56})
for(const z of [-5.1,5.1])mesh(new T.BoxGeometry(.45,11,8.1),panel,.95,5,z,exit)
mesh(new T.BoxGeometry(.45,5.5,2.2),panel,.95,8,0,exit)
mesh(new T.BoxGeometry(.39,2.65,2.2),panel,.95,1.43,0,exit)
mesh(new T.BoxGeometry(.2,5,4),panel,3.75,4.9,0,exit)
const strip=new T.MeshBasicMaterial({color:0xffc66e,fog:false})
for(const z of [-1,1])mesh(new T.BoxGeometry(.115,2.55,.085),strip,.6,3.96,z,exit)
mesh(new T.BoxGeometry(.12,.12,2.08),strip,.6,5.23,0,exit)
glow(.52,3.75,0,4,5,.85,exit,0xffbb69)
shaft(.42,5,0,-1.3,-5,0,1.1,exit)
for(let i=1;i<10;i+=2)mesh(new T.BoxGeometry(.08,.069,.8),strip,-.03,i*.279,0,exit)
const eel=put(actor('listener'))
const gems=stones.map(a=>{
 const g=mesh(new T.DodecahedronGeometry(.139,1),new T.MeshBasicMaterial({color:0xaaffea}),a,.18,.38)
 glow(0,0,0,1.17,1.17,1,g,0x7affee)
 for(let i=0;i<9;i++)block(a+rand()*1.24-.62,.08,.69+rand()*.36,.139,.15+rand()*.18,.116,0x374959,rand(),new T.DodecahedronGeometry())
 return g
})
for(let a of [840,888]){
 let h=a==840?2.79:2.48
 for(let z of [-.37,.37])line(a,-.1,z,a,h+.23,z,.054)
 for(let i=0;i<10;i++)line(a,i*h/10, -.39,a,i*h/10,.39,.039,0x7f959e)
 block(a+.32,h-.1,0,.67,.18,2)
}
line(873,-.2,0,873,9,0,.043,0x8295a3)
for(let i=1;i<11;i++)block(873,i*.3,0,.14,.07,.14,0x99a9b7)
flush()
const wheel=put(new T.Group(),778,2.3,-.4)
mesh(new T.TorusGeometry(.63,.092,6,24),silver,0,0,0,wheel)
for(let i=0;i<10;i++)mesh(new T.BoxGeometry(.092,1.55,.127),silver,0,0,0,wheel).rotation.z=i*.314
// Folded primaries, a tapered tail and separate shoulder pivots let the
// same flock lift from the salt grass and return after the last broadcast.
const plumage=new T.MeshStandardMaterial({color:0x243645,side:T.DoubleSide})
const wing=new T.BufferGeometry()
wing.setAttribute('position',new T.Float32BufferAttribute([
 0,.04,-.05, .26,.14,-.1, .52,.08,-.13, .43,.04,.025, .24,.085,.085, 0,0,.063
],3))
wing.setIndex([0,1,4,4,5,0,1,2,3,1,3,4])
wing.computeVertexNormals()
const body=new T.SphereGeometry(1,8,5)
const birds=Array.from({length:17},(_,i)=>{
 const a=put(new T.Group())
 const wings=[-1,1].map(side=>{
  const w=mesh(wing,plumage,0,0,0,a)
  w.scale.x=side
  return w
 })
 mesh(body,plumage,0,.012,0,a).scale.set(.063,.066,.23)
 mesh(body,plumage,0,.065,-.145,a).scale.set(.059,.061,.066)
 a.scale.setScalar(.52+.16*(i%4))
 return {a,wings}
})
export function lab(s){
 const {x,t,flags:f}=s,roar=pumping(t),clear=f.listenerCatches>=2
 for(let [i,g] of gems.entries()){
  g.visible=!f[stones[i]]&&abs(x-stones[i])<15
  g.position.y=.22+.056*sin(t*2);g.rotation.y=t
 }
 exit.visible=x>760&&x<854
 wheel.rotation.z=f.gear?t*2:0
 if(x>746&&x<857){
  lit.color.setHex(roar||clear?0x91ffea:0x354c59)
  const phase=Math.min(1,t%pumpCycle/pumpSafe)
  const turn=T.MathUtils.smoothstep(x,783,791)*(1-T.MathUtils.smoothstep(x,834,841))
  for(const lamp of lamps)lamp.material.opacity=roar||clear?.58:0
  for(const fan of fans){
   fan.parent.rotation.y=-.12-1.08*turn
   fan.rotation.z=phase*12*Math.PI
  }
  for(let [a,g,u] of steam){
   g.position.y=((t+u)%1)*3
   g.position.x=a+sin(u*88+t)*.49
   g.material.opacity=roar?.49*(1-(t+u)%1):.014
  }
 }
 eel.visible=!clear&&x>770&&x<849
 if(eel.visible){
  const surface=T.MathUtils.smoothstep(x,775,783)*(1-T.MathUtils.smoothstep(x,837,843))
  eel.position.set(x-1.13+(s.echo||0)*2.1+sin(t*.77)*.24,.25-(1-surface)*2.2,-1.34)
  for(let i=0;i<19;i++){
   let a=eel.b['link'+i]
   a.rotation.y=.21*sin(i*.6-t*3);a.rotation.z=.136*cos(i*.72-t*4)
  }
 }
 birds.forEach(({a,wings},i)=>{
  const lift=s.burst===undefined?-1:t-s.burst-Math.floor(i/5)*.255-(i%5)*.037
  const dawn=!!f.silence&&x>910
  a.visible=dawn||lift>=0&&lift<6
  if(!a.visible)return
  if(dawn){
   const u=t-(s.conduct||0)
   a.position.set(x+sin(i*4.33)*12,3+sin(i*3.1)*3+u*.17,-5-i*.94)
   a.rotation.set(0,1.3,0)
  }else{
   const u=lift
   const dx=3.11+sin(i*1.7)*1.38
   a.position.set(20.05+i*.146+.83*sin(i*7)+dx*u,-.14+u*(3.42+1.27*sin(i*5)), -1.18-.39*cos(i*5)-u*(.59+.15*(i%6)))
   a.rotation.set(.88-.45*Math.min(1,u),-Math.atan2(dx,3.7),.29*sin(i+t))
  }
  const phase=dawn?t*7+i:lift*(17+i%4)+1.3
  wings.forEach((w,j)=>{
   w.rotation.z=sin(phase)*(j?1:-1)*1.15
   w.rotation.x=cos(phase)*.32
   w.scale.x=(j?1:-1)*(.91+.14*cos(phase))
  })
 })
}
