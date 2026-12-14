import * as T from 'three'
import {scene,block,line,mesh,put,flush,gate,glow,shaft,tower,rand,vehicle} from './coast.js'
import {pose,actor} from './cast.js'
import {targets} from './rules.js'
const sin=Math.sin,abs=Math.abs
const metal=new T.MeshStandardMaterial({color:0x576879,metalness:.52,roughness:.38})
const light=new T.MeshBasicMaterial({color:0xcaffff}),orb=new T.SphereGeometry(.084)
export function mark(x,y,z,p=scene){
 const a=mesh(orb,light,x,y,z,p)
 glow(0,0,.03,1.14,1.14,.96,a)
 return a
}
export function decorate(o,x){
 if(x>=200&&x<340){
  for(let i=0;i<4;i++)block(x+i*5-9,.001,1.66,2.9,.01,.12,0x8b999e)
  for(let i=0;i<10;i++){
   block(x+i*2-9,.41,-5.28,.11,1.11,.13)
   block(x+i*2-9,.73,-5.28,2,.21,.13,0x586b74)
  }

 }
 if(x>=480&&x<680){
  for(let j of [-1,1]){
   let b=put(actor('tenement'),x+j*5.37,-.12,-10.3-rand()*2,o)
   b.scale.y=.88+rand()*.78;b.material.color.multiplyScalar(.38+rand()*.7)
   put(actor('relay'),x+j*5,-.36,-3.3,o).scale.setScalar(.67)
   for(let k=0;k<6;k++)line(x+j*5,-.1+k*1.6,-6,x+j*5+10,1+k*1.5,-5.9,.016)
  }
  block(x,.049,-4.36,20,.16,3.4,0x586672)
 }
 if(x>=854&&x<920){
  block(x,1.1,-9,20,2.4,7)
  for(let i=0;i<4;i++){
   block(x-9+i*5,5.4,-8,1.4,12,4)
   block(x-9+i*5,9,-6,5,1.1,1)
  }
  tower(x,-23,28)
 }
 if(x>=920){
  block(x,-.26,0,20,.45,3.52,0x55666a)
  for(let i=0;i<24;i++)block(x+rand()*20-10,-.07,-2-rand()*4,.45,.18,.28,0x394954,rand())
  return true
 }
 return false
}
const rigs=[221,267,311].map(a=>{
 const p=vehicle('truck',a===267?a-4.65:a,-3.74,.96)
 return [a,p,shaft(0,3,.37,0,-3,3.53,1.29,p),glow(0,.052,3.9,3.7,.77,.92,p)]
})
const van=vehicle('van',267,-1.19,.84)
const sentries=[241,295,526,553,897,913].map(a=>{
 const g=put(actor('guard'),a,0,-1.62)
 return [a,g,shaft(0,0,0,-4,-1.2,1.64,.87)]
})
const marks=targets.map(([a,id,y,z])=>{
 if(id!='tag')line(a,0,z,a,y,z,.051)
 if(id=='bell')block(a,y-.14,z,.34,.32,.34,0xaabbc1,0,new T.CylinderGeometry(.57,1,1,14))
 return [id,mark(a,y,z+.18)]
})
const dart=mark(0,0,0);dart.scale.setScalar(.52)
const crowd=Array.from({length:14},(_,i)=>{
 const a=put(actor('local'));a.material.color.multiplyScalar(.5+rand()*1.27);a.scale.setScalar(.96+rand()*.16);return a
})
// Ground row, then three people balanced on the shoulders of the last three.
// Each tuple gives the column, supporting shoulder height and knee bend.
const steps=[[0,0,1.19],[1,0,.62],[2,0,.64],[3,0,.42],[4,0,.15],
             [2,1.122,1.08],[3,1.235,.7],[4,1.326,.15]]
function brace(a,knee,weight){
 const b=a.b
 const blend=(bone,angle)=>{bone.rotation.z=T.MathUtils.lerp(bone.rotation.z,angle,weight)}
 const lean=.43+.48*knee
 b.body.position.y=T.MathUtils.lerp(b.body.position.y,-.797*(1-Math.cos(knee)),weight)
 blend(b.chest,-lean)
 blend(b.head,-.09)
 for(let i=0;i<2;i++){
  blend(b['thigh'+i],knee)
  blend(b['shin'+i],-2*knee)
  blend(b['foot'+i],knee)
  blend(b['arm'+i],lean+.4)
  blend(b['elbow'+i],.73)
 }
}
const fork=put(new T.Group())
for(let u of [-.092,.092])line(u,0,0,u,.47,0,.028,0xb9ac7c)
line(0,-.33,0,0,.01,0,.036,0xb9ac7c);line(-.1,0,0,.1,0,0,.029,0xb9ac7c);flush(fork)
const note=mark(0,.13,0,fork)
const lever=put(new T.Group(),578,.3,-.47)
line(0,0,0,-.23,1.16,0,.091);line(-.23,1.16,-.54,-.23,1.16,.45,.073,0xacc4cb);flush(lever)
let handle=mark(-.23,1.16,.46,lever)
const door=gate(580,4.1)
block(635,1.7,0,.54,3.4,5)
block(635,3.43,0,.68,.099,5,0x92b1bd)
const stack=mark(634.7,2.94,0)
for(let i=0;i<7;i++)block(904,.56,-1-i*1.26,.96,1.16,1.18)
flush()
const rings=put(new T.Group(),904,6.8,-5)
for(let i=0;i<5;i++){
 let r=mesh(new T.TorusGeometry(2.2+i*.87,.078,8,80),i%2?metal:light,0,0,0,rings)
 for(let j=0;j<18;j++)mesh(new T.BoxGeometry(.11,.51,.21),metal,Math.cos(j*.349)*(2.2+i*.87),sin(j*.349)*(2.2+i*.87),0,r).rotation.z=j*.349
}
glow(0,0,.16,13,13,.62,rings)
const headset=put(new T.Group(),904,1.46,-.46)
mesh(new T.TorusGeometry(.161,.022,6,20,Math.PI),metal,0,0,0,headset).rotation.y=Math.PI/2
for(let z of [-.154,.154])mesh(new T.SphereGeometry(.081),metal,0,0,z,headset)
const signal=mark(904,1.5,-.34)
export function town(s,hero,dogs){
 let {x,t,flags:f}=s,beat=t*Math.PI*2/.75
 for(let [a,p,b,l] of rigs){
  p.visible=abs(x-a)<40
  const h=(a-p.position.x+5.5*sin(.83*t+a))/p.scale.x
  b.scale.y=Math.hypot(h,3,3.53)/Math.hypot(3,3.53)
  b.point(new T.Vector3(h,-3,3.53));l.position.x=h
  l.visible=b.visible=!(a==311&&f.lamp)
 }
 van.visible=abs(x-267)<38
 for(let [a,g,b] of sentries){
  let free=!!f.headset&&a>=897
  g.visible=abs(x-a)<28||free
  if(!g.visible){b.visible=false;continue}
  let away=a==241&&f.bell
  const join=free?T.MathUtils.smoothstep(t-(s.conduct??0),0,3.5):0
  g.position.x=T.MathUtils.lerp(a+sin(t*1.15+a)*(away?.13:1.31),x-(a==897?2:4),join)
  g.rotation.y=(1-join)*(Math.PI+(away?-1.24:0))
  pose(g,t,beat,free?s.v:1.2,free?'march':'beam')
  b.visible=!free;b.position.set(g.position.x-.76,1.34,-1.85)
  b.point(new T.Vector3(-3,-1+sin(t*2)*.49,away?-4:2.14))
 }
 for(let [id,a] of marks){a.visible=id!='tag'&&!f[id]&&abs(x-a.position.x)<23;a.scale.setScalar(1+.24*sin(t*4))}
 dart.visible=s.throwing>0
 if(dart.visible){
  let [start,a,y,z]=s.dart,u=1-s.throwing/.44
  dart.position.set(start+(a-start)*u,1.3+(y-1.3)*u+sin(u*Math.PI),z*u)
 }
 fork.visible=!f.fork||!!s.march&&!s.climb
 fork.position.set(f.fork?x+.46:500,f.fork?1.23:1,.27)
 note.visible=!f.fork
 const free=!!f.headset
 const building=f.ladder&&!free&&x>620&&x<666
 const gather=building?T.MathUtils.smoothstep(x,625,629):0
 crowd.forEach((a,i)=>{
  a.visible=x>479&&x<666||free
  if(!a.visible)return
  let y=0,z=i%2?.44:-.59,u=x+(i-6.5)*.87
  if(free){u=x-3.32-i*.74;z=i%3*.68-.87}
  else if(building){
   // Keep the remaining marchers behind the foot of the ramp.
   const index=i-6
   const [col,h]=steps[index]||[0,0]
   const dest=index<0?628.19-(5-i)*.85:630.38+col*.9+(h?.025:0)
   u=T.MathUtils.lerp(u,dest,gather)
   y=h*gather
   z=T.MathUtils.lerp(z,index<0?z:-.44,gather)
  }
  else if(!s.march){u=Math.floor(x/12)*12+(i*1.69+t*1.46)%24-8}
  else if(s.mode=='push')u=x-1-i*.61
  a.baseSize??=a.scale.x
  a.scale.setScalar(T.MathUtils.lerp(a.baseSize,1,gather))
  a.position.set(u,y,z)
  pose(a,t,beat,building?0:free||s.march?s.v:1.46,s.mode=='push'?'push':'march')
  if(building&&i>=6)brace(a,steps[i-6][2],gather)
 })
 handle.visible=!f.lever;lever.rotation.z=f.lever?1.58:Math.min(1.5,(s.pull||0)*.65)
 door.position.y=f.lever?5:0;stack.visible=!f.ladder
 rings.visible=!f.silence&&abs(x-904)<50; rings.rotation.y=sin(t*.41)*.64;rings.rotation.z=t*.23
 signal.visible=!free
 if(!free)headset.position.set(904,1.46,-.46)
 if(free){
  if(!f.silence)headset.position.copy(hero.b.head.getWorldPosition(new T.Vector3()));if(!f.silence)headset.position.y+=.14
  dogs.forEach((a,i)=>{a.visible=true;a.position.set(x-1.46-i*1.52,0,.84);pose(a,t,t*12+i,s.v)})
 }
}
