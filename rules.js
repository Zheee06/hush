export const end=1090,checks=[0,79,133,191,233,255,280,303,326,366,403,434,463,507,544,579,604,628,680,704,752,808,832,864,896,923,980],targets=[[238,"bell",2.42,-1],[307,"lamp",3.53,-1.8],[360,"tag",2.91,.34],[453,"rope",3.48,0],[818,"gear",2.3,-.4]]
export const hurdles=[28,49,63,158,178]
export const stones=[81,383,939]
export const covers=[718,735,752,769,786,803]
export function initial(x=0){
 return {x,t:0,cp:x,v:0,y:0,dy:0,step:0,effort:0,face:1,started:false,alert:0,lead:2.35,failures:0,chasing:false,pressure:0,climb:0,black:0,flags:{},mode:''}
}
const abs=Math.abs
export function tick(s,k,p,d){
 s.t+=d
 if(s.black>0){
  s.black-=d
  if(s.black<=0){
   const saved={...initial(s.cp),flags:s.flags,t:s.t,failures:s.failures+1}
   for(const k in s)delete s[k]
   Object.assign(s,saved)
  }
  return
 }
 let x=s.x,dir=k.axis||Number(!!(k.KeyD||k.ArrowRight))-Number(!!(k.KeyA||k.ArrowLeft)),low=k.KeyC||k.ArrowDown,run=!low&&!(k.ShiftLeft||k.ShiftRight)
 const jump=k.Space||k.ArrowUp,near=(a,r=2)=>abs(a-x)<r,fail=()=>s.black=.94
 // A thumb near the rim should sustain a sprint without pixel-perfect placement.
 if(x<190&&abs(dir)>.68)dir=Math.sign(dir)
 if(dir||jump)s.started=true
 let v=dir*(low?1.12:run?(x>=190&&x<700||x>=920?3.02:3.64):1.76),mode=low?'low':''
 if(dir)s.face=Math.sign(dir)
 // The first sweep and the pack's ridge pass are safe, even if the player stops.
 const patrol=x>=10&&x<76,pack=x>=144&&x<190
 s.chasing=(patrol||pack)&&!s.climb&&s.started
 const factor=s.failures>=2?.8:1
 s.chaserSpeed=s.chasing?(patrol?3.62:3.68)*factor:0
 if(s.chasing&&!(pack&&jump&&x>=188)){
  s.lead=Math.max(1.54,s.lead+d*((s.blocked?0:v)-s.chaserSpeed))
  // Give the player a moment to recover a lost thumb contact before the light catches up.
  s.pressure=Math.max(0,s.pressure+d*(s.lead<=1.55&&v<s.chaserSpeed?1:-2))
  if(s.pressure>.62)fail()
 }else if(x<10||x>=100&&x<144){s.lead=2.35;s.pressure=0}
 if(x>=85&&x<132){
  s.alert=Math.min(8,Math.max(0,s.alert+d*(low?-2.8:abs(v)*.91*factor)))
  if(s.alert>7&&x>100)fail()
 }else s.alert=0
 if(!s.burst&&x>=17&&x<18)s.burst=s.t
 let limit=end,wall=190,height=2.6
 // downstream
 const f=s.flags,use=k.KeyE,hit=p.KeyE
 s.throwing=Math.max(0,(s.throwing||0)-d)
 if(p.KeyF&&!s.throwing){
  for(let [a,id,y,z] of targets)if(x>a-6.8&&x<a+1&&!f[id]){
   s.dart=[x,a,y,z,id];s.throwing=.44;break
  }
 }
 if(s.throwing){
  mode='throw'
  if(s.throwing<.075)f[s.dart[4]]=true
 }
 if(near(267,3.18)){
  if(!low&&x<264)limit=263.84
  else if(x<270.1||low){mode='crawl';v=dir*1.09}
 }
 for(let a of [221,267,311]){
  const pool=a+5.5*Math.sin(s.t*.83+a)
  if(a==311&&f.lamp)continue
  if(a!==221&&near(pool,1.16)&&mode!='crawl')fail()
 }
 if(!f.bell&&near(241,3.2)&&(abs(v)>2||near(241,1.49)))fail()
 if(near(295,5)&&abs(v)>2)fail()
 // yard
 for(let a of stones)if(near(a,1.61)&&low&&use)f[a]=true
 s.lab=x>808&&x<937
 s.swim=x>820&&x<920&&!s.climb
 s.roar=(s.t%6)<3.74
 if(!f.gear)limit=Math.min(limit,818)
 if(s.swim){
  mode='swim';v=dir*1.92
  if(x>832){
   s.echo=Math.max(0,(s.echo||0)+d*(!s.roar&&v?1:-1.25))
   if(s.echo>.44)fail()
  }
 }
 if(x>=900&&x<920){wall=920;height=2.79}
 if(x>941&&x<967){wall=967;height=3.15}
 if(x>970&&x<982){wall=982;height=2.48}
 if(!f.tag)limit=Math.min(limit,361)
 if(f.tag&&x>394&&!f.breach){
  s.charge=(s.charge||0)+d
  if(s.charge>2)f.breach=true
 }
 if(!f.breach)limit=Math.min(limit,397)
 if(!f.hoist){
  s.crate??=421
  if(near(s.crate,1.74)&&use){
   v=dir*1.07;mode='push';s.face=1
   s.crate=Math.max(420,Math.min(428,s.crate+v*d))
  }
  limit=Math.min(limit,s.crate-1.04)
  if(s.crate>=427.8)f.hoist=true
 }
 if(!f.rope)limit=Math.min(limit,453)
 if(!f.brake)limit=Math.min(limit,478)
 if(near(478,2.5)&&use)f.brake=true
 if(f.brake&&!f.crash){
  s.roll=(s.roll||0)+d
  if(s.roll>4.8)f.crash=true
  limit=Math.min(limit,480+s.roll*s.roll*.73)
 }
 if(!f.crash)limit=Math.min(limit,498)
 if(x>701&&x<807){
  s.pulse=(s.t%6)/6
  if(x>721&&s.t%6<d&&!s.stun&&!covers.some(a=>near(a,1.65))){
   s.stun=.69;s.back=Math.max(s.cp,x-10)
  }
  if(s.stun>0){
   v=-Math.min((x-s.back)/d,17);s.stun=Math.max(0,s.stun-d);mode='stumble'
  }
 }
 if(near(540)&&use)f.fork=true
 if(!f.fork)limit=Math.min(limit,541)
 s.march=f.fork&&use&&x<700
 if(s.march){mode='march';v=dir*1.64}
 if((near(566,5)||near(593,5))&&!s.march)fail()
 if(!f.lever){
  limit=Math.min(limit,618)
  if(near(618)&&s.march){
   mode='push';v=0
   s.pull=(s.pull||0)+d
   if(s.pull>2.3)f.lever=true
  }
 }
 if(x>630&&x<675){
  if(near(675,3)&&s.march)f.ladder=true
  if(!f.ladder)limit=Math.min(limit,674)
  else {wall=675;height=3.55}
 }
 if(!f.headset){
  limit=Math.min(limit,1004)
  if(near(1004)&&use){f.headset=true;f.silence=stones.every(a=>f[a]);s.conduct=s.t}
 }else{
  s.dawn=Math.min(1,(s.t-(s.conduct??0))*.15)
  if(x>=end-.1&&hit){for(let a in s)delete s[a];Object.assign(s,initial());return}
 }
 if(x<wall){
  limit=Math.min(limit,wall-.39)
  if(x>wall-(wall===190?2:1.25)&&jump&&!s.climb){s.climb=.001;s.from=x;s.over=wall;s.height=height}
 }
 if(s.climb){
  s.climb+=d/1.94
  const u=Math.min(1,s.climb)
  s.x=s.from+(s.over+.8-s.from)*Math.max(0,(u-.53)/.47)
  s.y=s.height*Math.min(1,u*1.66,Math.sqrt(1-u)*2.14);s.dy=v=0;mode='climb'
  if(u===1)s.climb=0
 }else{
  // Step over the low timbers automatically. Keep free jumps elsewhere.
  const vault=x<190&&v>0&&hurdles.some(a=>x>=a-1.33&&x<a-.25)
  if(!s.y&&!s.swim&&(vault||(!low&&(p.Space||p.ArrowUp))))s.dy=vault?4.45:5.6
  s.dy=Math.max(-8,s.dy-d*13);s.y=Math.max(0,s.y+d*s.dy)
  if(s.y)mode='jump'
  s.x=Math.min(limit,Math.max(s.cp,x+v*d))
  s.blocked=abs(s.x-x)<.00001&&dir>0
  if(abs(s.x-x)<.00001)v=0
 }
 if(s.blocked&&x>200&&!mode&&s.effort>.66)mode='stumble'
 s.v=v;s.mode=mode
 s.step+=d*(s.climb?9:abs(v)*2.83+(v?1:0))
 s.effort=Math.max(0,Math.min(1,s.effort+(abs(v)>2?.12:-.26)*d))
 for(let a of checks)if(s.x>=a&&s.cp<a&&!s.black){s.cp=a;s.failures=0}
}
