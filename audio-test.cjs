// Exercise the production decoder and two consecutive loop boundaries in Chromium.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://127.0.0.1:4173/audio-plan.json')
  // Measure post-limiter audio independently of the software renderer's frame rate.
  await page.evaluate(async()=>{
   const {beginAudio,prepareIntro}=await import('./sound.js')
   await prepareIntro()
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(out,...args){
    if(out===this.context.destination&&this.context instanceof AudioContext){
     window.meter=this.context.createAnalyser()
     meter.fftSize=16384
     connect.call(this,meter)
    }
    return connect.call(this,out,...args)
   }
   const button=document.createElement('button')
   button.textContent='Tap to begin'
   button.onclick=beginAudio
   document.body.replaceChildren(button)
  })
  await page.locator('button').tap()
  await page.waitForFunction(()=>{
   if(!window.meter)return false
   const data=new Float32Array(meter.fftSize)
   meter.getFloatTimeDomainData(data)
   if(!data.some(v=>Math.abs(v)>.001))return false
   window.firstAudio=meter.context.currentTime
   return true
  },null,{timeout:6000,polling:20})
  const first=await page.evaluate(()=>firstAudio)
  console.log('First measured audio after tap (seconds)',first)
  assert.ok(first<1)
  const report=await page.evaluate(async()=>{
   const {recording}=await import('./recordings.js')
   const cues=await (await fetch('audio-plan.json')).json()
   const results=[]
   for(const hz of [44100,48000]){
    const decoder=new OfflineAudioContext(2,1,hz)
    for(const cue of cues){
     if(!cue.loop&&hz===48000)continue
     const {buffer,loopStart,period,rate}=await recording(decoder,cue.id)
     for(let c=0;c<buffer.numberOfChannels;c++){
      const channel=buffer.getChannelData(c)
      if(!channel.every(Number.isFinite)||!channel.some(v=>Math.abs(v)>.0001))throw Error('Invalid PCM '+cue.id)
     }
     if(!cue.loop)continue
     const n=hz*period,margin=4096
     const ctx=new OfflineAudioContext(buffer.numberOfChannels,n+2*margin,hz)
     const src=ctx.createBufferSource()
     Object.assign(src,{buffer,loop:true,loopStart,loopEnd:buffer.duration})
     src.playbackRate.value=rate
     src.connect(ctx.destination)
     src.start(0,buffer.duration-margin/hz*rate)
     const out=await ctx.startRendering()
     let worst=0,drift=0
     for(let c=0;c<buffer.numberOfChannels;c++){
      const samples=out.getChannelData(c)
      for(const mid of [margin,n+margin]){
       let sum=0,peak=0
       for(let i=mid-1000;i<mid+1000;i++){
        const d=Math.abs(samples[i]-samples[i-1])
        if(Math.abs(i-mid)>3)sum+=d*d
        else peak=Math.max(peak,d)
       }
       worst=Math.max(worst,peak/Math.max(.00005,Math.sqrt(sum/1993)))
      }
      const score=offset=>{
       let sum=0
       for(let i=margin-1200;i<margin+1200;i++)sum+=(samples[i]-samples[n+i+offset])**2
       return sum
      }
      const alignment=[0,1,-1,2,-2,3,-3].sort((a,b)=>score(a)-score(b))[0]
      drift=Math.max(drift,Math.abs(alignment))
     }
     results.push({id:cue.id,hz,worst,drift})
    }
   }
   // Drive the live mixer through a catch, rewind, both ending branches and restart.
   const {sound,master}=await import('./sound.js'), {initial}=await import('./rules.js')
   const hot=new OfflineAudioContext(2,44100,44100)
   const pulse=await recording(hot,'pulse')
   const src=hot.createBufferSource(),boost=hot.createGain()
   src.buffer=pulse.buffer
   boost.gain.value=40
   src.connect(boost).connect(master(hot))
   src.start()
   const output=await hot.startRendering()
   let peak=0
   for(let c=0;c<2;c++)for(const v of output.getChannelData(c))peak=Math.max(peak,Math.abs(v))
   if(peak<.1||peak>10**(-3/20))throw Error('Limiter peak '+peak)
   const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
   await delay(90)
   for(const [x,t,flags={},black=0] of [[0,0],[10,1,{},.94],[10,1.55,{},.4],[0,2],[230,4],[448,5,{brake:true}],[477,5.5],[682,6],[802,12],[904,18,{headset:true}],[920,24,{headset:true}],[0,0],[904,18,{headset:true,silence:true}],[920,21,{headset:true,silence:true}],[0,0]]){
    sound({...initial(x),x,t,flags,black,conduct:18,lab:x===802,swim:x===802,v:2,step:t*7})
    await delay(160)
   }
   return {count:cues.length,results,peak:20*Math.log10(peak)}
  })
  assert.deepEqual(errors,[])
  console.log('Overdriven pulse dBFS',report.peak)
  assert.equal(report.count,69)
  assert.equal(report.results.length,44)
  const worst=report.results.sort((a,b)=>b.worst-a.worst)[0]
  console.log('Decoded 69 recordings. Checked 22 loops at 44.1 and 48 kHz. Largest join slope relative to nearby RMS',worst)
  const fails=report.results.filter(item=>item.worst>8||item.drift>1)
  assert.deepEqual(fails,[])
 }finally{await browser.close()}
})()
