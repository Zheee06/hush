import * as T from 'three'
import {put,mesh,block,line,flush,gate,glow,shaft,rand,vehicle,grade,roadHeight} from './coast.js'
import {actor,pose} from './cast.js'
import {mark} from './town.js'
import {covers} from './rules.js'
const rust=0x474552,iron=0x263540,steel=0x74838c
const cylinder=new T.CylinderGeometry(1,1,1,16)
const lights=[]
export function yard(o,x){
 if(x>=340&&x<480){
  if(x<391||x==470){
   put(actor('shed'),x+2,-.4,-12,o)
   for(let j=0;j<3;j++)block(x-9,3,-15-j*3,1.43,9,1.43,0x4e5d69,0,cylinder)
   for(let j=x===470?8:0;j<12;j++){
    block(x-10+j*1.7,.55,-2,.11,1.2+rand()*.43,.127,iron,rand()*.13)
    for(let i of [.44,.94])block(x-10+j*1.7,i,-2,1.73,.137,.074,0x44515a)
   }
  }else{
   for(let z of [-6,-10]){
    line(x-6,0,z,x-4,10,z,.36,rust)
    line(x,0,z,x-4,10,z,.36,rust)
    block(x-3,10,z,6,.51,.6)
    block(x-4,11,z,3,2,3,rust)
    block(x-4,11.4,z+.11,2.6,.59,3,iron)
    for(let j of [0,1.34])line(x-4,11+j,z,x+9,18+j,z,.123,rust)
    for(let i=0;i<13;i++)line(x-4+i,11+i*7/13+i%2*1.34,z,x-3+i,11+(i+1)*7/13+(1-i%2)*1.34,z,.068)
    line(x+8.7,18,z,x+8.7,5,z,.043)
    line(x-6,11,z,x-2,19,z,.086)
    line(x-2,19,z,x+9,18,z,.067)
   }
   if(x>=440)return
   for(let i=0;i<18;i++){
    line(x+i*.31,4,-2.9,x+i*.31+2,.15,-2.9,.012)
    line(x+5.25-i*.31,4,-2.9,x+5.25-i*.31-2,.15,-2.9,.012)
   }
   line(x,0,-2.9,x,4.53,-2.9,.07);line(x+5.31,0,-2.9,x+5.31,4.54,-2.9,.07)
   line(x,4,-2.9,x+5.31,4,-2.9,.046)
  }
 }
 if(x>=660&&x<760){
  block(x,7,-8,20,19,1,iron)
  block(x,11,0,20,1,16,iron)
  for(let i=0;i<4;i++){
   let a=x-8+i*5
   block(a,5,-5,.69,12,2,rust)
   for(let y=1;y<=9;y++)block(a,y,-4,.85,.1,2.19,0x445762)
   for(let y of [2,3,8,9])line(a,y,-6,a+5,y,-6,.36)
   const l=shaft(a,10,-3,-3,-12,3,2.3,o)
   lights.push([a,l,glow(a,6,-3,3.1,10,.64,o)])
  }
 }
}
const stag=put(actor('stag')),tag=mark(-.18,.296,.46,stag.b.head)
const stagMist=glow(342,2.8,-8.6,14,7,.5)
const rise=new T.DodecahedronGeometry(1,1)
for(let i=0;i<9;i++)block(340+i*1.56,-.42,-6.8,3,1.45-i*.13,2.05,0x384b5c,0,rise)
flush()
const field=gate(391),harbour=gate(471,3.13),lift=gate(415),crate=put(new T.Group()),lorry=vehicle('truck',447,-2.38),cord=put(new T.Group(),429)
block(0,.74,0,1.51,1.45,1.51,0x4b5256)
for(let i of [-1,1]){
 block(i*.69,.74,.79,.116,1.46,.084,iron)
 block(0,.74+i*.67,.79,1.5,.116,.084,iron)
 block(0,.74,.79,1.87,.097,.081,steel,.775*i)
}
flush(crate)
const grip=mark(-.74,1,.81,crate),brake=mark(1.16,1.46,1.28,lorry)
for(let j=-2;j<=2;j++)block(0,1.46,j*.41,.65,2.9,.4,rust)
line(0,2.72,0,0,10,0,.033);flush(cord)
harbour.position.z=-1.28
harbour.scale.z=1.84
block(412,.042,0,1.76,.081,2,steel)
for(let a of covers){
 block(a+.94,1.26,-.41,.59,2.56,2.72,iron)
 for(let y of [.14,2.44])block(a+.94,y,-.41,.63,.124,2.81,steel)
 block(a,.033,0,1.76,.049,2.34,0x77969e)
}
flush()
const wave=glow(0,2,.33,5,21)
const pressureLight=glow(0,2.6,-2.5,12,6,0)
export function action(s){
 let {x,t,flags:f}=s
 const emerge=T.MathUtils.smoothstep(x,338,356)
 stag.visible=x>307&&x<409||!!f.headset
 stagMist.visible=x>315&&x<358
 stagMist.material.opacity=.85*(1-emerge)
 stagMist.position.x=342+17*emerge
 stagMist.position.z=-8.6+5*emerge
 if(stag.visible){
  let charge=s.charge||0
  stag.position.set(f.headset?x-6:f.breach?395:f.tag?Math.max(359,x-3)+charge*charge*2.41:359,0,f.tag?-1.4:-.12)
  if(!f.tag){
   // Let the same animal walk down from the bank into the yard.
   const travel=T.MathUtils.clamp((x-337)/18,0,1)
   stag.position.set(340.6+18.4*travel,.93*(1-T.MathUtils.smoothstep(x,337,345)),-6.7+6.58*emerge)
   stag.rotation.y=-.38*Math.sin(travel*Math.PI)
   stag.material.color.setScalar(.045+.955*emerge)
  }else {stag.rotation.y=0;stag.material.color.setScalar(1)}
  tag.visible=!f.tag&&emerge>.77
  pose(stag,t,t*(charge?9:6),f.headset?s.v:f.breach?0:charge?4:f.tag?s.v*.58:x>338&&x<355?s.v*.67:0)
  stag.b.head.rotation.z+=f.tag?-.23:.05
 }
 field.rotation.z=f.breach?-1.57:0
 harbour.rotation.z=-1.58*T.MathUtils.smoothstep(f.crash?5:s.roll||0,4.76,5)
 lift.position.y=f.hoist?4:0
 crate.position.set(f.hoist?412:s.crate||405,0,f.hoist?-1.55:0)
 grip.visible=!f.hoist
 cord.position.y=f.rope?4.3:0
 let u=f.crash?1:Math.min(1,(s.roll||0)/4.8)
 const travel=20.8*u*u
 lorry.position.set(447+travel,roadHeight(447+travel),-2.38)
 lorry.rotation.z=-Math.atan(grade)
 for(let i=0;i<4;i++)lorry.b["wheel"+i].rotation.z=-travel/.53
 brake.visible=!f.brake
 const a=t%6/6
 // The ceiling can be cropped in portrait. Reflect its countdown at eye level.
 pressureLight.visible=x>657&&x<770
 pressureLight.position.x=x+1
 pressureLight.material.opacity=.62*a**5
 wave.visible=x>657&&x<770;wave.position.x=x+8-19*Math.min(1,a*5);wave.material.opacity=1.65*Math.max(0,1-a*6)
 for(let [at,b,g] of lights){g.material.opacity=.11+a**6;b.visible=at-x<24&&(at-x+60)%17/17<a}
}
