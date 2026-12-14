// Local sound sketches for offline play when a production recording isn't installed.
// One channel, generated once per cue. All envelopes are functions of playback time.
const TAU=2*Math.PI, sin=Math.sin, exp=Math.exp, max=Math.max
const footsteps={wood:148,mud:90,stone:280,metal:572,gravel:346,shallow:414,wade:195,boots:96,paws:210,hoof:136,crowd:134,land:78}
const air={rain:1,wind:.038,reeds:.32,drip:.19,cloth:.55,calm:.27,strain:.33,panic:.38,pant:.5,water:.03,shore:.15,stroke:.2,tyres:.43,crate:.11,roll:.1,splash:.57,wings:.25,rewind:.49}
const calls={howl:430,yip:740,bellow:94,call:170,whistle:1620,effort:180,shout:165,snort:115}
const ring={bell:649,fork:587.33,click:1730,hit:1140,crash:67,gear:182,rope:1490,fence:480,lever:121,brake:617,throw:780,sting:721}
export const lines=["Please keep to the painted line.","The tide will wait for you.","Breathe when the water rises.","There is room for everyone.","Please return your shadow.","You may open your eyes now."]
export function sketch(ctx,id){
 if(/^pa\d$/.test(id))return null
 const music=id==='theme'||id==='hush', warm=id==='theme', f=footsteps[id], a=air[id], call=calls[id], bell=ring[id]
 const rate=22050, duration=music?12:f&&id!=='crowd'?.55:bell&&!['bell','fork','crash'].includes(id)?.48:6
 const buffer=ctx.createBuffer(1,rate*duration,rate), samples=buffer.getChannelData(0)
 let bass=0,low=0,grain=0
 for(let i=0;i<samples.length;i++){
  const t=i/rate,b=t%6,r=Math.random()*2-1
  bass+=.024*(r-bass);low+=.15*(r-low);grain+=.55*(r-grain)
  let v=0
  if(music||id==='swell'){
   const ar=b<1.5?0:b<3?1:2, pitch=[349.23,293.66,warm?493.88:311.13][ar],u=b-ar*1.5
   const attack=1-exp(-u*(warm?70:6))
   v=.35*(sin(TAU*pitch*u)+.25*sin(TAU*pitch*2.004*u))*attack*exp(-u*1.2)
   v+=.18*sin(TAU*73.416*t+.07*sin(t*2))+.11*sin(TAU*(warm?110:147)*t)
   if(id==='swell')v*=sin(Math.PI*b/6)
  }else if(f){
   const u=id==='crowd'?t%.75:id==='paws'?t%.16:t
   v=(.47*sin(TAU*f*u)+grain)*exp(-u*25)+low*exp(-u*9)
   if(['mud','shallow','wade'].includes(id))v+=r*.38*sin(25*u)*exp(-u*6)
   if(id==='metal')v+=.22*sin(4610*u)*exp(-u*8)
  }else if(a){
   v=grain*a+bass*1.4
   if(['calm','strain','panic','pant'].includes(id)){
    const u=t*({calm:1,strain:2,panic:3,pant:4})[id]
    v=(low-bass)*.78*(.08+sin(Math.PI*u/3)**2)*(.72+.25*sin(Math.PI*u/3))
   }else if(id==='drip')v=.32*sin((5330+3500*(t%1.5))*(t%1.5))*exp(-24*(t%1.5))
   else if(id==='rewind')v*=exp(-5*Math.abs(t-.52))
   else if(['wings','splash','cloth'].includes(id))v*=exp(-t*2)
   else v*=.58+.32*sin(t*(id==='stroke'?4.19:1.047))
  }else if(bell){
   const decay=id==='bell'||id==='fork'?1:id==='crash'?3:18
   v=(.44*sin(TAU*bell*t)+.21*sin(TAU*bell*2.014*t)+grain*exp(-t*8))*exp(-t*decay)
   if(id==='crash')v+=3*bass*exp(-t*3)
  }else if(call){
   const d=id==='call'||id==='howl'||id==='bellow'?3:1
   if(t<d)v=(.28*sin(TAU*call*t+16*sin(4*t))+.2*low)*sin(Math.PI*t/d)**2
  }else if(id==='birds'){
   const u=t%1.5
   v=.23*sin(12000*t+130*sin(17*t))*exp(-4*u)*sin(25*u)**2
  }else if(id==='heart'){
   const u=t%.75
   v=.68*sin(TAU*54*t)*(exp(-30*u)+(u>.18?.64*exp(-33*(u-.18)):0))
  }else if(id==='pulse')v=(.85*sin(265*t-7*exp(-17*t))+.15*sin(1351*t))*exp(-t*.86)
  else if(id==='pump')v=(bass*1.85+.2*sin(341*t)+.24*low)*Math.min(1,max(0,(3.74-t)*10))
  else if(id==='radio')v=(grain-low)*sin(t*15)*exp(-t*.9)
  else if(id==='servo')v=.16*sin(3590*t+39*sin(t*2))
  else v=bass+.28*sin(461.29*t)+.17*sin(464*t+.1*sin(12*t))
  samples[i]=v*Math.min(1,t*250,(duration-t)*25)
 }
 return buffer
}
