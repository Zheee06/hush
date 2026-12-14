// Exercise the production decoder and two consecutive loop boundaries in Chromium.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--autoplay-policy=no-user-gesture-required']})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://127.0.0.1:4173/audio-plan.json')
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
   const {sound}=await import('./sound.js'), {initial}=await import('./rules.js')
   window.dispatchEvent(new Event('keydown'))
   const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
   await delay(90)
   for(const [x,t,flags={},black=0] of [[0,0],[10,1,{},.94],[10,1.55,{},.4],[0,2],[230,4],[478,5,{brake:true}],[517,5.5],[722,6],[842,12],[1004,18,{headset:true}],[1020,24,{headset:true}],[0,0],[1004,18,{headset:true,silence:true}],[1020,21,{headset:true,silence:true}],[0,0]]){
    sound({...initial(x),x,t,flags,black,conduct:18,lab:x===842,swim:x===842,v:2,step:t*7})
    await delay(160)
   }
   return {count:cues.length,results}
  })
  assert.deepEqual(errors,[])
  assert.equal(report.count,69)
  assert.equal(report.results.length,44)
  const worst=report.results.sort((a,b)=>b.worst-a.worst)[0]
  console.log('Decoded 69 recordings. Checked 22 loops at 44.1 and 48 kHz. Largest join slope relative to nearby RMS',worst)
  const fails=report.results.filter(item=>item.worst>8||item.drift>1)
  assert.deepEqual(fails,[])
 }finally{await browser.close()}
})()
