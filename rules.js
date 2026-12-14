export const end=990,checks=[0,79,133,191,233,255,280,303,326,366,394,418,433,477,504,539,564,588,640,664,712,768,792,812,843,886],targets=[[238,"bell",2.42,-1],[307,"lamp",3.53,-1.8],[360,"tag",2.91,.34],[429,"rope",3.48,0],[778,"gear",2.3,-.4]]
export const hurdles=[28,49,63,158,178]
export const stones=[81,374,853]
// Preserve the quiet interval while extending each safe surge by two seconds.
export const pumpCycle=8,pumpSafe=5.74
export const pumping=t=>t%pumpCycle<pumpSafe
export const covers=[678,695,712,729,746,763]
export function initial(x=0){
 return {x,t:0,cp:x,v:0,y:0,dy:0,step:0,effort:0,face:1,started:false,ridgeTime:0,alert:0,lead:2.35,failures:0,chasing:false,pressure:0,climb:0,black:0,flags:{},mode:''}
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
 if(dir||jump||low&&x>=85)s.started=true
 let v=dir*(low?1.12:run?(x>=190&&x<660||x>=840?3.02:3.64):1.76),mode=low?'low':''
 if(dir)s.face=Math.sign(dir)
 // The howl releases the crouch hint 1.6 seconds before the pack moves.
 // A rewind midway through the chase gives a fresh warning on first input.
 const patrol=x>=10&&x<76
 if((x>=85||s.ridgeTime)&&x<190&&s.started){
  if(s.cp===133&&!s.ridgeTime)s.ridgeTime=7.8
  s.ridgeTime+=d
 }
 const pack=s.ridgeTime>=10&&x<190
 s.chasing=(patrol||pack)&&!s.climb&&s.started
 const factor=s.failures>=2?.8:1
 s.chaserSpeed=s.chasing?(patrol?3.62:3.63)*factor:0
 if(s.chasing&&!(pack&&jump&&x>=188)){
  s.lead=Math.max(1.54,s.lead+d*((s.blocked?0:v)-s.chaserSpeed))
  // Give the player a moment to recover a lost thumb contact before the light catches up.
  s.pressure=Math.max(0,s.pressure+d*(s.lead<=1.55&&v<s.chaserSpeed?1:-2))
  if(s.pressure>.62)fail()
 }else if(x<10||x>=80&&!pack){s.lead=2.35;s.pressure=0}
 if(s.ridgeTime>0&&s.ridgeTime<8.4){
  s.alert=Math.min(8,Math.max(0,s.alert+d*(low?-2.8:abs(v)*.91*factor)))
  if(s.alert>7)fail()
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
 s.lab=x>768&&x<851
 s.swim=x>780&&x<840&&!s.climb
 s.roar=pumping(s.t)
 if(!f.gear)limit=Math.min(limit,778)
 if(s.swim){
  mode='swim';v=dir*2.42
  // Holding right against the last rung makes no splashes. Count losses
  // across the whole pool, even when a different checkpoint takes over.
  const moving=v>0?x<839.61:v<0&&x>s.cp
  if(x>792&&(f.listenerCatches||0)<2){
   s.echo=Math.max(0,(s.echo||0)+d*(!s.roar&&moving?1:-1.25))
   if(s.echo>.44){
    f.listenerCatches=(f.listenerCatches||0)+1
    fail()
   }
  }else s.echo=0
 }
 if(x>=820&&x<840){wall=840;height=2.79}
 if(x>855&&x<873){wall=873;height=3.15}
 if(x>876&&x<888){wall=888;height=2.48}
 if(!f.tag)limit=Math.min(limit,361)
 if(f.tag&&x>385&&!f.breach){
  s.charge=(s.charge||0)+d
  if(s.charge>2)f.breach=true
 }
 if(!f.breach)limit=Math.min(limit,388)
 if(!f.hoist){
  s.crate??=405
  if(near(s.crate,1.74)&&use){
   v=dir*1.07;mode='push';s.face=1
   s.crate=Math.max(404,Math.min(412,s.crate+v*d))
  }
  limit=Math.min(limit,s.crate-1.04)
  if(s.crate>=411.8)f.hoist=true
 }
 if(!f.rope)limit=Math.min(limit,429)
 if(!f.brake)limit=Math.min(limit,448)
 if(near(448,2.5)&&use)f.brake=true
 if(f.brake&&!f.crash){
  s.roll=(s.roll||0)+d
  if(s.roll>4.8)f.crash=true
  limit=Math.min(limit,450+s.roll*s.roll*.73)
 }
 if(!f.crash)limit=Math.min(limit,468)
 if(x>661&&x<767){
  s.pulse=(s.t%6)/6
  if(x>681&&s.t%6<d&&!s.stun&&!covers.some(a=>near(a,1.65))){
   s.stun=.69;s.back=Math.max(s.cp,x-10)
  }
  if(s.stun>0){
   v=-Math.min((x-s.back)/d,17);s.stun=Math.max(0,s.stun-d);mode='stumble'
  }
 }
 if(x>=498&&x<=501&&(use||p.forkTap))f.fork=true
 if(f.fork&&p.forkTap&&x<636)f.conducting=true
 if(x>=636)f.conducting=false
 if(!f.fork)limit=Math.min(limit,501)
 s.march=f.fork&&(use||f.conducting&&x<636)&&x<660
 if(s.march){mode='march';v=dir*1.64}
 if((near(526,5)||near(553,5))&&!s.march)fail()
 if(!f.lever){
  limit=Math.min(limit,578)
  if(near(578)&&s.march){
   mode='push';v=0
   s.pull=(s.pull||0)+d
   if(s.pull>2.3)f.lever=true
  }
 }
 if(x>590&&x<635){
  if(x>625&&s.march)f.ladder=true
  limit=Math.min(limit,629.85)
  if(f.ladder){wall=635;height=3.55}
 }
 if(!f.headset){
  limit=Math.min(limit,904)
  if(near(904)&&use){f.headset=true;f.silence=stones.every(a=>f[a]);s.conduct=s.t}
 }else{
  s.dawn=Math.min(1,(s.t-(s.conduct??0))*.15)
  if(x>=end-.1&&hit){for(let a in s)delete s[a];Object.assign(s,initial());return}
 }
 if(x<wall){
  limit=Math.min(limit,wall-.39)
  if(x>wall-(wall===190?2:wall===635?5.95:1.25)&&jump&&!s.climb){s.climb=.001;s.from=x;s.over=wall;s.height=height}
 }
 if(s.climb){
  const ramp=s.over===635
  s.climb+=d/(ramp?3.23:1.94)
  const u=Math.min(1,s.climb)
  if(ramp){
   // Climb diagonally across the shoulders, clear the coping, then descend.
   s.x=s.from+(s.over+1.28-s.from)*u
   const rise=Math.max(0,Math.min(1,(s.x-s.from)/(s.over-.64-s.from)))
   const drop=Math.max(0,(s.x-s.over-.61)/.67)
   s.y=s.height*(rise-drop*drop)+.12*Math.abs(Math.sin(rise*5*Math.PI))
  }else{
   s.x=s.from+(s.over+.8-s.from)*Math.max(0,(u-.53)/.47)
   s.y=s.height*Math.min(1,u*1.66,Math.sqrt(1-u)*2.14)
  }
  s.dy=v=0;mode='climb'
  if(u===1){s.climb=0;s.y=0}
 }else{
  // Step over the low timbers automatically. Keep free jumps elsewhere.
  const vault=x<190&&v>0&&hurdles.some(a=>x>=a-1.33&&x<a-.25)
  if(!s.y&&!s.swim&&!(wall===635&&x>626)&&(vault||(!low&&(p.Space||p.ArrowUp))))s.dy=vault?4.45:5.6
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
