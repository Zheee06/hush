export const end=198,checks=[0,79,133,191]
export function initial(x=0){
 return {x,t:0,cp:x,v:0,y:0,dy:0,step:0,effort:0,face:1,started:false,alert:0,lead:5.3,climb:0,black:0,flags:{},mode:''}
}
const abs=Math.abs
export function tick(s,k,p,d){
 s.t+=d
 if(s.black>0){
  s.black-=d
  if(s.black<=0)Object.assign(s,initial(s.cp),{flags:s.flags,t:s.t})
  return
 }
 let x=s.x,dir=k.axis||Number(!!(k.KeyD||k.ArrowRight))-Number(!!(k.KeyA||k.ArrowLeft)),low=k.KeyC||k.ArrowDown,run=!low&&!(k.ShiftLeft||k.ShiftRight)
 const jump=k.Space||k.ArrowUp,near=(a,r=2)=>abs(a-x)<r,fail=()=>s.black=.94
 if(dir||jump)s.started=true
 let v=dir*(low?1.12:run?3.64:1.76),mode=low?'low':''
 if(dir)s.face=Math.sign(dir)
 s.chasing=x<76||x>=144&&x<190
 if(x<76&&s.started){
  s.lead=Math.min(5.4,s.lead+d*(v-3.62))
  if(s.lead<2.1)fail()
 }
 if(x>=85&&x<132){
  s.alert=Math.min(8,Math.max(0,s.alert+d*(low?-2:abs(v)*.91)))
  if(s.alert>7&&x>100)fail()
 }
 if(x>=132&&x<144)s.lead=5.3
 if(x>=144&&x<190&&!s.climb){
  s.lead=Math.min(7,s.lead+d*(v-3.87))
  if(s.lead<1.65)fail()
 }
 let limit=end,wall=190,height=2.6
 // downstream
 if(x<wall){
  limit=Math.min(limit,wall-.39)
  if(x>wall-1.25&&jump&&!s.climb){s.climb=.001;s.from=x;s.over=wall;s.height=height}
 }
 if(s.climb){
  s.climb+=d/1.94
  const u=Math.min(1,s.climb)
  s.x=s.from+(s.over+.8-s.from)*Math.max(0,(u-.53)/.47)
  s.y=s.height*Math.min(1,u*1.66,Math.sqrt(1-u)*2.14);s.dy=v=0;mode='climb'
  if(u===1)s.climb=0
 }else{
  if((p.Space||p.ArrowUp)&&s.y===0&&!low&&!s.swim)s.dy=5.6
  s.dy-=d*13;s.y=Math.max(0,s.y+d*s.dy)
  if(s.y)mode='jump'
  for(let a of [28,49,63,158,178]){
   if(x<a-.32&&x+v*d>=a-.32&&s.y<.38)limit=Math.min(limit,a-.321)
  }
  s.x=Math.min(limit,Math.max(s.cp,x+v*d))
  if(abs(s.x-x)<.00001)v=0
 }
 s.v=v;s.mode=mode
 s.step+=d*(s.climb?9:abs(v)*2.83+(v?1:0))
 s.effort=Math.max(0,Math.min(1,s.effort+(abs(v)>2?.12:-.26)*d))
 for(let a of checks)if(s.x>=a&&s.cp<a&&!s.black)s.cp=a
}
