// Accelerated portrait playthrough. The browser receives the same thumb gestures
// as the game. Integrate every physics tick and render at milestones on software GL.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const out=process.argv[2]||'/tmp/hush-portrait'
fs.mkdirSync(out,{recursive:true})
const stops={opening:0,warning:6,guard:15,birds:20.2,vault:28,search:73,ridge:92,quiet:109,
 pack:140,descent:146,chase:172,fence:188,climb:189.6,road:220,patrol:234,van:267,watch:288,
 silhouette:337,approach:344,stag:358,charge:396,crate:424,truck:478,
 crowd:564,lever:617,ladder:674,hall:718,lab:849,exit:919,rope:966,observatory:1003,beach:1064,end:1090}
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:process.argv.includes('--tall')?{width:390,height:844}:{width:360,height:640},isMobile:true,hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  // Only the test browser gets the driver. No state or cheats on the public site.
  await page.route('**/main.js',async route=>{
   const res=await route.fetch()
   const body=await res.text()+`
    import {controls} from './route-input.js'
    import {camera} from './coast.js'
    const fingers=new Map()
    const pad=document.getElementById('pad').getBoundingClientRect()
    function fingersTo(keys){
     for(const [i,code] of ['KeyD','KeyC','KeyE','KeyF','Space'].entries()){
      const on=!!keys[code]
      if(on===fingers.has(code))continue
      const target=i?document.querySelector('[data-k='+code+']'):document.body
      const rect=i?target.getBoundingClientRect():pad
      target.dispatchEvent(new PointerEvent(on?'pointerdown':'pointerup',{
       bubbles:true,pointerType:'touch',pointerId:i+1,
       clientX:rect.x+rect.width*(i?.5:.85),clientY:rect.y+rect.height*.5
      }))
      if(on)fingers.set(code,true);else fingers.delete(code)
     }
    }
    window.toMark=at=>{
     while(s.x<at){
      fingersTo(controls(s))
      tick(s,key,press,1/60)
      for(const k in press)delete press[k]
      if(s.black||s.t>550)throw Error('Failed at '+s.x+' time '+s.t)
     }
     draw(1/60,true)
     const project=(o,h)=>o.position.clone().add(new T.Vector3(0,h,0)).project(camera)
     return {x:s.x,t:s.t,heroHeight:(project(hero,1.76).y-project(hero,0).y)/2,
      heroX:project(hero,1).x,guardX:project(guard,1).x,foxX:project(dogs[0],.65).x,mode:s.mode}
    }`
   await route.fulfill({response:res,body})
  })
  await page.goto('http://127.0.0.1:4173/?capture')
  await page.waitForFunction(()=>window.toMark!==undefined,null,{timeout:40000})
  for(const [name,at] of Object.entries(stops)){
   const r=await page.evaluate(at=>window.toMark(at),at)
   assert.ok(Math.abs(r.heroX)<.85,name+' hero outside safe frame')
   if(name==='guard')assert.ok(r.guardX>-.98&&r.guardX<r.heroX,name)
   if(name==='chase')assert.ok(r.foxX>-.98&&r.foxX<r.heroX,name)
   await page.screenshot({path:out+'/'+name+'.jpg',quality:94})
   console.log(name,r.x.toFixed(1),r.t.toFixed(1),Math.round(100*r.heroHeight)+'%',r.mode)
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
