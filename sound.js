import {pumpCycle,pumpSafe,pumping} from './rules.js'
import {recording} from './recordings.js'
// The simulation clock drives both bars of the 80 BPM broadcast cycle.
const cache = new Map(), beds = new Map(), active = new Set(), spoken = new Set()
let ctx, bus, limiter, previous, generation=0, checkpoint=-1
const cycle=6
const loud=new Set(['pulse','pump','crash','sting','rewind','brake','roll','swell','splash','shout','bell','hit','bellow'])
const minusSix=10**(-6/20)
let duckUntil=0
// Web Audio compressors have makeup gain and can overshoot during attack.
// Follow the linked compressor with a bounded, soft knee at the output.
export function master(context){
 const compressor=context.createDynamicsCompressor()
 compressor.threshold.value=-9
 compressor.knee.value=5
 compressor.ratio.value=12
 compressor.attack.value=.002
 compressor.release.value=.13
 const ceiling=10**(-3/20),start=.55
 const gate=context.createWaveShaper()
 gate.curve=Float32Array.from({length:8193},(_,i)=>{
  const x=i/4096-1
  if(Math.abs(x)<=start)return x
  return Math.sign(x)*(start+(ceiling-start)*Math.tanh((Math.abs(x)-start)/(ceiling-start)))
 })
 compressor.connect(gate).connect(context.destination)
 return compressor
}
const footfalls=new Set('wood mud stone metal gravel shallow wade boots paws hoof cloth'.split(' '))
const clamp=x=>Math.max(0,Math.min(1,x))
const range=(x,a,b,d=8)=>clamp(1+Math.min(x-a,b-x)/d)
const near=(x,a,d)=>clamp(1-Math.abs(x-a)/d)
const PA=[208,323,477,598,757,892]
const groups=[
 [0,'calm strain panic heart cloth wood mud shallow wade splash effort land boots radio whistle click shout rain wind reeds wings sting rewind'],
 [67,'pant yip howl paws fence gravel'],
 [175,'idle start tyres servo bell throw hit stone drone machine hush pa1 pa2'],
 [322,'snort hoof bellow crash'],
 [381,'crate rope brake roll shore metal'],
 [435,'fork crowd lever pa3 pa4'],
 [625,'pulse drip pa5 pump gear'],
 [755,'water stroke call'],
 [835,'pa6 theme swell birds']
]
function load(id){
 if(!cache.has(id))cache.set(id,recording(ctx,id).catch(error=>{
  console.error('Unable to play Hush cue',id,error)
  return null
 }))
 return cache.get(id)
}
// Decode before showing the start button. No live context until a trusted gesture.
const intro={rain:.16,wind:.12,hush:.115}
const ready=new Map()
export async function prepareIntro(){
 const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext
 if(!Offline)return
 const decoder=new Offline(2,1,44100)
 await Promise.all([...Object.keys(intro),'wings'].map(async id=>{
  try{
   const track=await recording(decoder,id)
   ready.set(id,track)
   cache.set(id,Promise.resolve(track))
  }catch(error){console.warn('Retrying intro on start',id,error)}
 }))
}
export function beginAudio(){
 if(!ctx){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  ctx=new Audio()
  limiter=master(ctx)
  resetBus()
 }
 ctx.resume().catch(()=>{})
 // Schedule all three sources synchronously, including while Safari is resuming.
 mix(intro,0)
}
function resume(){
 if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})
}
for(const event of ['touchend','click','keydown'])window.addEventListener(event,resume,{passive:true})
document.addEventListener('visibilitychange',()=>{
 if(ctx)(document.hidden?ctx.suspend():ctx.resume()).catch(()=>{})
})
function resetBus(){
 generation++
 duckUntil=0
 const old=bus
 if(old){
  old.gain.setTargetAtTime(0,ctx.currentTime,.009)
  for(const node of active)node.stop(ctx.currentTime+.07)
  setTimeout(()=>old.disconnect(),130)
 }
 active.clear()
 beds.clear()
 bus=ctx.createGain()
 bus.connect(limiter)
}
async function play(id,volume,pan=0,rate=1,bed=null,phase=0){
 const ticket=generation, time=ctx.currentTime, track=ready.get(id)??await load(id)
 if(ticket!==generation||!track)return
 const {buffer,loopStart,period}=track
 if(!bed&&ctx.currentTime-time>1&&id!=='radio'&&!/^pa\d$/.test(id))return
 if(bed&&beds.get(id)!==bed)return
 const src=ctx.createBufferSource(), gain=ctx.createGain()
 src.buffer=buffer
 src.loop=!!bed
 if(bed){
  src.loopStart=loopStart
  src.loopEnd=buffer.duration
  rate=track.rate
 }
 if(id==='pump')rate=buffer.duration/pumpSafe
 src.playbackRate.value=rate
 let out=src
 if(/^pa\d$/.test(id)){
  duckUntil=ctx.currentTime+buffer.duration/rate+.24
  // A small horn speaker and one return from the facing wall.
  const filter=ctx.createBiquadFilter(), echo=ctx.createDelay(), send=ctx.createGain()
  filter.type='bandpass';filter.frequency.value=1450;filter.Q.value=.68
  src.connect(filter);echo.delayTime.value=.17;send.gain.value=.21
  filter.connect(echo).connect(send).connect(gain)
  out=filter
 }
 out.connect(gain)
 if(pan&&ctx.createStereoPanner){
  const p=ctx.createStereoPanner();p.pan.value=pan;gain.connect(p).connect(bus)
 }else gain.connect(bus)
 gain.gain.value=bed?0:volume*(loud.has(id)?minusSix:1)
 if(bed){
  Object.assign(bed,{gain,src})
  gain.gain.setTargetAtTime(volume,ctx.currentTime,.08)
 }
 src.onended=()=>{active.delete(src);src.disconnect();gain.disconnect()}
 const elapsed=Math.max(0,phase+ctx.currentTime-time)
 const offset=bed?(elapsed%period)*rate+(elapsed<period?0:loopStart):0
 src.start(0,id==='pump'?elapsed*rate:offset)
 active.add(src)
 // Keep a single step per contact even when a source take contains a tail.
 if(footfalls.has(id)){
  const end=ctx.currentTime+(id==='wade'?.63:id==='hoof'||id==='paws'?.73:.32)
  gain.gain.setTargetAtTime(0,end-.075,.023)
  src.stop(end+.02)
 }
}
function mix(levels,t){
 for(const [id,v] of Object.entries(levels)){
  if(v<=.0001||beds.has(id))continue
  const bed={};beds.set(id,bed)
  play(id,v,0,1,bed,t)
 }
 for(const [id,b] of beds){
  const v=levels[id]||0
  if(v===0){
   if(b.src){b.gain.gain.setTargetAtTime(0,ctx.currentTime,.065);b.src.stop(ctx.currentTime+.42)}
   beds.delete(id)
  }else if(b.gain&&b.volume!==v){
   b.gain.gain.setTargetAtTime(v,ctx.currentTime,.12);b.volume=v
  }
 }
}
function stepSurface(x){
 if(x<190)return x<15||x>155?'shallow':x<70?'wood':x<132?'mud':'wade'
 if(x<340)return 'gravel'
 if(x<396)return 'mud'
 if(x<480)return 'wood'
 if(x>920)return 'shallow'
 return x>660&&x<883?'metal':'stone'
}
export function sound(s){
 if(!ctx||ctx.state!=='running')return
 const {x,t,flags:f,mode,v,effort:e}=s
 if(previous&&t<previous.t){resetBus();spoken.clear();previous=null}
 const p=previous||{t,x,flags:{},step:0,y:0}
 previous={...s,flags:{...f}}
 const beat=(d,offset=0)=>Math.floor((t-offset)/d)>Math.floor((p.t-offset)/d)
 const cross=a=>p.x<a&&x>=a
 const start=flag=>f[flag]&&!p.flags[flag]
 // Discard old decoded samples as the journey advances, keeping active beds.
 if(s.cp!==checkpoint){
  checkpoint=s.cp
  const needed=new Set(['sting','rewind','cloth','effort','land','calm','strain','panic','throw','hit'])
  for(const [at,names] of groups)if(at>=x-150&&at<=x+30)for(const id of names.split(' '))needed.add(id)
  for(const id of cache.keys())if(!needed.has(id)&&!beds.has(id))cache.delete(id)
 }
 for(const [at,names] of groups)if(x>=at&&x<=at+90)for(const name of names.split(' '))if(!cache.has(name))load(name)
 if(s.black>0){
  if(!(p.black>0)){resetBus();play('sting',.65)}
  if(p.black>.5&&s.black<=.5)play('rewind',.54)
  return
 }
 if(f.silence){
  if(start('silence'))resetBus()
  mix({birds:t-s.conduct>=2.4?.46:0},t-s.conduct)
  return
 }
 if(start('headset')){resetBus();play('swell',.43)}
 if(x<10&&s.started&&!s.radioCue){
  s.radioCue=true
  play('click',.33,-.55);play('radio',.42,-.65)
 }
 if(cross(10))play('shout',.29,-.68)
 if(cross(231)||cross(284)||cross(515)||cross(542))play('radio',.25,.58)
 const chase=s.chasing&&s.started, street=range(x,198,324), fox=range(x,86,188)
 const patrol=range(x,0,74)+near(x,241,14)+near(x,295,11)
 const deer=range(x,350,397), march=range(x,474,650), hall=range(x,660,766)
 const end=!!f.headset, water=s.swim, road=Math.max(...[221,267,311].map(a=>near(x,a,21)))
 const pa=PA.findIndex(a=>Math.abs(x-a)<3)
 if(pa>=0&&!spoken.has(pa)){
  spoken.add(pa);play('pa'+(pa+1),.68,.31,.96)
 }
 const indoors=hall||s.lab
 const nearLight=road>.65||patrol>.77
 const levels={
  rain:indoors||end?0:.14,wind:indoors?.018:end?.045:.11,reeds:range(x,0,184)*.12,
  calm:(1-clamp(e*2))*.17,strain:(1-Math.abs(2*e-1))*.24,panic:clamp(e*2-1)*.3,
  heart:chase?.38:0,pant:fox*(.09+.03*s.alert),
  machine:range(x,203,873)*.085,drone:range(x,205,901)*(nearLight?.038:.115),
  idle:road*.23,servo:road*.19,tyres:street*.046,
  crate:mode==='push'&&x<416&&v?.26:0,
  crowd:end?.085:march*.17,shore:Math.max(range(x,414,468)*.12,range(x,917,990)*.23),
  drip:indoors?.13:0,water:water?.29:0,stroke:water&&v?.37:0,
  hush:end?0:range(x,0,42,22)*.115+range(x,455,900)*(s.lab?.049:pa>=0?.11:.2),theme:end?.49:0
 }
 if(end){levels.drone=0;levels.machine=0}
 if(ctx.currentTime<duckUntil)for(const id in levels)levels[id]*=.52
 mix(levels,end?t-s.conduct:t)
 if(beat(.75)&&patrol&&x>=10)play('boots',.22*patrol,-.46)
 if(beat(9,2)&&patrol>.28&&x>12)play('radio',.17,-.55)
 if(beat(13,6)&&patrol>.55&&x>10)play('whistle',.135,-.6)
 if(beat(1.5)&&fox>.1&&v&&s.chasing)play('paws',fox*.19,-.57)
 if(cross(80)||s.ridgeTime>=8.4&&p.ridgeTime<8.4)play('howl',.35,.82)
 if(cross(88)||s.ridgeTime>=10&&p.ridgeTime<10||s.alert>4&&p.alert<=4)play('yip',.37,.36)
 if(s.burst&&!p.burst)play('wings',.24,.47)
 if(cross(204))play('start',.32,.64)
 if(cross(218)||cross(285))play('click',.31,.36)
 if(cross(347))play('snort',.36,.43)
 if(cross(337))play('bellow',.4,.54)
 if(f.tag&&deer&&v&&beat(1.5))play('hoof',.27*deer,-.32)
 if(start('breach')||start('crash'))play('crash',.55,.31)
 if(start('brake')){play('brake',.52);play('roll',.43,.31)}
 if(s.pull&&!p.pull)play('lever',.38)
 if(s.throwing&&!p.throwing)play('throw',.38)
 for(const id of ['bell','lamp','tag','rope','gear'])if(start(id)){
  play('hit',.36,.37)
  if(id!=='tag'&&id!=='lamp')play(id,.4,.34)
 }
 if(start('fork')||s.march&&!p.march)play('fork',.35)
 if(hall&&beat(cycle))play('pulse',.66)
 if(s.lab&&pumping(t)&&(!p.lab||p.black||beat(pumpCycle)))
  play('pump',.57,.12,1,null,t%pumpCycle)
 if(water&&!p.swim)play('splash',.42)
 if(water&&!(f.listenerCatches>=2)&&(beat(12,4)||s.echo>0&&!p.echo))play('call',.3,-.5)
 if(mode==='climb'&&p.mode!=='climb'){
  play('effort',.39);if(x<200)play('fence',.37)
 }
 if(p.y>0&&!s.y&&!water)play('land',.3)
 if(v&&!s.y&&!water&&(s.march?beat(.75):Math.floor(s.step/Math.PI)!==Math.floor(p.step/Math.PI))){
  const vol=mode==='low'||mode==='crawl'?.068:.21
  play(stepSurface(x),vol,0,.94+Math.random()*.12)
  if(beat(.75)||!p.v)play('cloth',vol*.42)
 }
}
