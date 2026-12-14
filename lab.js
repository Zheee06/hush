import * as T from 'three'
import {actor} from './cast.js'
import {stones} from './rules.js'
import {scene,put,mesh,glow,shaft,block,line,flush,rand} from './coast.js'
const {sin,cos,abs}=Math
const silver=new T.MeshStandardMaterial({color:0x99b7c7,metalness:.47,roughness:.42})
const lamps=[],fans=[],steam=[]
export function station(o,x){
 if(x<800||x>=940)return false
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
  let fan=put(new T.Group(),a,5.7,-3.72,o)
  for(let i=0;i<6;i++)mesh(new T.BoxGeometry(.12,1.86,.14),silver,0,0,0,fan).rotation.z=i*Math.PI/6
  mesh(new T.TorusGeometry(1,.09,6,28),silver,0,0,0,fan)
  fans.push(fan)
  lamps.push(glow(a,3.97,-3.73,2.7,1,.96,o))
  shaft(a,8,-3,-2,-9,3,1.77,o)
  for(let i=0;i<4;i++)steam.push([a,glow(a,0,-2,2.76,1.56,.64,o),rand()])
 }
 if(x>820&&x<920){
  block(x,-3,0,20,.27,10)
  return true
 }
 return false
}
const eel=put(actor('listener'))
const gems=stones.map(a=>{
 const g=mesh(new T.DodecahedronGeometry(.139,1),new T.MeshBasicMaterial({color:0xaaffea}),a,.18,.38)
 glow(0,0,0,1.17,1.17,1,g,0x7affee)
 for(let i=0;i<9;i++)block(a+rand()*1.24-.62,.08,.69+rand()*.36,.139,.15+rand()*.18,.116,0x374959,rand(),new T.DodecahedronGeometry())
 return g
})
for(let a of [920,982]){
 let h=a==920?2.79:2.48
 for(let z of [-.37,.37])line(a,-.1,z,a,h+.23,z,.054)
 for(let i=0;i<10;i++)line(a,i*h/10, -.39,a,i*h/10,.39,.039,0x7f959e)
 block(a+.32,h-.1,0,.67,.18,2)
}
line(967,-.2,0,967,9,0,.043,0x8295a3)
for(let i=1;i<11;i++)block(967,i*.3,0,.14,.07,.14,0x99a9b7)
flush()
const wheel=put(new T.Group(),818,2.3,-.4)
mesh(new T.TorusGeometry(.63,.092,6,24),silver,0,0,0,wheel)
for(let i=0;i<10;i++)mesh(new T.BoxGeometry(.092,1.55,.127),silver,0,0,0,wheel).rotation.z=i*.314
const birds=Array.from({length:17},()=>{
 const a=put(new T.Group())
 for(let i of [-1,1]){
  const wing=put(new T.Group(),0,0,0,a)
  mesh(new T.BoxGeometry(.46,.042,.18),silver,i*.23,0,0,wing)
  mesh(new T.BoxGeometry(.32,.027,.11),silver,i*.6,.068,0,wing).rotation.z=i*.42
 }
 return a
})
export function lab(s){
 const {x,t,flags:f}=s,roar=t%6<3.74
 for(let [i,g] of gems.entries()){
  g.visible=!f[stones[i]]&&abs(x-stones[i])<15
  g.position.y=.22+.056*sin(t*2);g.rotation.y=t
 }
 wheel.rotation.z=f.gear?t*2:0
 if(x>786&&x<951){
  for(let a of lamps)a.material.opacity=roar?1.23:.12+.1*sin(t*12)
  for(let a of fans)a.rotation.z=Math.min(3.74,t%6)*Math.PI*9/3.74
  for(let [a,g,u] of steam){
   g.position.y=((t+u)%1)*3
   g.position.x=a+sin(u*88+t)*.49
   g.material.opacity=roar?.49*(1-(t+u)%1):.014
  }
 }
 eel.visible=x>815&&x<923
 if(eel.visible){
  eel.position.set(x-3.32+(s.echo||0)*4+sin(t*.77)*.61,.17,-.75)
  for(let i=0;i<19;i++){
   let a=eel.b['link'+i]
   a.rotation.y=.21*sin(i*.6-t*3);a.rotation.z=.136*cos(i*.72-t*4)
  }
 }
 birds.forEach((a,i)=>{
  a.visible=!!f.silence&&x>1010
  if(!a.visible)return
  let u=t-(s.conduct||0)
  a.position.set(x+sin(i*4.33)*12,3+sin(i*3.1)*3+u*.17,-5-i*.94)
  a.children.forEach((w,j)=>w.rotation.z=sin(t*6+i)*(j?1:-1)*.72)
 })
}
