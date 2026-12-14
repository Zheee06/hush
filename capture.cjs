const {chromium}=require('playwright');
const url=process.argv.includes('--offline')?'http://127.0.0.1:4173/Hush.html':'http://127.0.0.1:4173/';
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
if(process.argv[2]==='--gallery'){
 const p=await b.newPage({viewport:{width:390,height:844}})
 await p.setContent(require('fs').readFileSync('../Hush-review.html','utf8'))
 for(let i=0;i<7;i++){
  await p.locator('aside button').nth(i).click()
  for(let m=0;m<3;m++){
   await p.locator('nav button').nth(m).click()
   await p.evaluate(async()=>{
    for(let img of document.images){
      await img.decode()
      if(img.naturalWidth/img.naturalHeight!==9/16)throw Error('Unexpected portrait dimensions')
    }
   })
  }
 }
 await p.locator('aside button').first().click()
 await p.locator('nav button').first().click()
 await p.screenshot({path:'/tmp/gallery-view.jpg'})
 console.log('42 matching portrait images loaded across all 21 comparisons')
 return
}
if(process.argv[2]==='--studio'){
 for(const state of process.argv[3].split(',')){
 const page=await b.newPage({viewport:{width:648,height:1152}})
 page.on('pageerror',e=>console.error(e.message))
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,1200))})
 await page.goto(url+'studio.html?'+state)
 await page.waitForFunction(()=>!!window.studio)
 for(let id of process.argv.slice(4)){
 console.log(state,id,await page.evaluate(id=>window.studio(id),id))
 await page.screenshot({path:'review/'+state+'/'+id+'.jpg',quality:96})
 }
 await page.close()
 }
 return
}
if(process.argv.includes('--controls')){
 const assert=require('node:assert/strict')
 for(const touch of [true,false]){
 const page=await b.newPage({viewport:touch?{width:390,height:844}:{width:960,height:540},hasTouch:touch})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message.slice(0,200));errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 // Measure the live master output and count sources started inside the gesture.
 await page.addInitScript(()=>{
  window.startCheck={gesture:false,sources:0,peak:0}
  for(const e of ['click','keydown'])window.addEventListener(e,()=>{
   startCheck.gesture=true
   setTimeout(()=>startCheck.gesture=false,0)
  },true)
  const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   if(startCheck.gesture&&this.loop)startCheck.sources++
   return start.apply(this,args)
  }
  AudioNode.prototype.connect=function(dest,...args){
   if(dest===this.context.destination&&this.context instanceof AudioContext){
    const meter=this.context.createAnalyser()
    meter.fftSize=32768
    connect.call(this,meter)
    const pcm=new Float32Array(meter.fftSize)
    const timer=setInterval(()=>{
     meter.getFloatTimeDomainData(pcm)
     for(const y of pcm)startCheck.peak=Math.max(startCheck.peak,Math.abs(y))
     if(startCheck.peak>.001||this.context.currentTime>1){
      startCheck.at=this.context.currentTime
      clearInterval(timer)
     }
    },25)
   }
   return connect.call(this,dest,...args)
  }
 })
 await page.goto(url+'?test')
 await page.waitForSelector('#begin:enabled',{timeout:90000})
 if(touch)await page.touchscreen.tap(196,650)
 const client=await page.context().newCDPSession(page)
 const tap=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
 const move={x:114,y:752,id:1},jump={x:343,y:724,id:2}
 if(touch){await tap('touchStart',[move])}
 else await page.keyboard.down('d')
 await page.waitForFunction(()=>document.querySelector('canvas').dataset.moving==='true',null,{timeout:90000})
 await page.waitForFunction(()=>window.startCheck.at>0)
 const result=await page.evaluate(()=>window.startCheck)
 console.log('Gesture audio',result)
 assert.equal(result.sources,3)
 assert.ok(result.peak>.001)
 if(touch)await tap('touchStart',[move,jump])
 else await page.keyboard.down('Space')
 await page.waitForFunction(()=>document.querySelector('canvas').dataset.air==='true')
 if(touch)await tap('touchEnd',[])
 else await page.keyboard.up('d')
 await page.waitForFunction(()=>document.querySelector('canvas').dataset.moving==='false')
 assert.deepEqual(errors,[])
 console.log(touch?'Touch':'Keyboard','movement jump release passed')
 await page.close()
 }
 return
}
const p=await b.newPage({viewport:{width:540,height:960},hasTouch:true})
p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()=='error') console.log(m.text())})
await p.goto('http://127.0.0.1:4173/?capture')
await p.waitForFunction(()=>window.frame!==undefined,null,{timeout:15000})
for(let arg of process.argv.slice(2)){
let [name,x,t,...data]=arg.split(',');const flags=data.join(',')
console.log(name,await p.evaluate(a=>window.frame(...a),[+x,+t,flags]))
await p.screenshot({path:'shots/'+name+'.jpg',quality:95})
}
}finally{await b.close()}
})()
