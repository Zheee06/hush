// Accelerated portrait playthrough. The browser receives the same thumb gestures
// as the game. Integrate every physics tick and render at milestones on software GL.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const out=process.argv[2]||'/tmp/hush-portrait'
fs.mkdirSync(out,{recursive:true})
const stops={opening:0,marsh:4,warning:6,guard:15,lift:18.4,birds:21.4,vault:28,search:73,crouch:84,ridge:88,quiet:93,
 pack:96,descent:102,chase:172,fence:188,climb:189.6,roadblock:204,road:221,patrol:234,sweep:262,van:267,watch:288,truck3:311,
 farm:334,silhouette:337,approach:344,stag:358,charge:387,crate:408,truck:447,rolling:452,gate:468,
 town:484,fork:500,crowd:524,lever:577,ramp:629.12,ladder:632,top:634.5,pulse:669,hall:678,facility:768,enter:781,lab:797,paused:802,channel:812,goal:831,exit:839,hill:854,rope:872,observatory:903,beach:964,end:990}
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
    let swimming=0
    const labels=new Set()
    const card=document.getElementById('cue')
    window.toMark=at=>{
     while(s.x<at){
      const keys=controls(s)
      // Use one brief tap instead of holding the fork through the whole town.
      if(s.x>=499&&s.x<636)keys.KeyE=!s.flags.fork
      fingersTo(keys)
      tick(s,key,press,1/60)
      guidance(s)
      showFork(s.x>=498&&s.x<636&&!s.climb)
      if(!card.hidden)labels.add(card.textContent)
      if(s.swim)swimming+=1/60
      for(const k in press)delete press[k]
      if(s.black||s.t>550)throw Error('Failed at '+s.x+' time '+s.t)
     }
     draw(1/60,true)
     if(!card.hidden){
      const bounds=card.getBoundingClientRect()
      if(bounds.width>innerWidth||bounds.height>60)throw Error('Card overflow '+card.textContent)
     }
     const project=(o,h)=>o.position.clone().add(new T.Vector3(0,h,0)).project(camera)
     return {x:s.x,t:s.t,swimming,labels:[...labels],caption:card.hidden?null:card.textContent,roar:s.roar,hint:buttons.className,heroHeight:(project(hero,1.76).y-project(hero,0).y)/2,
      heroX:project(hero,1).x,guardX:project(guard,1).x,foxX:project(dogs[0],.65).x,mode:s.mode}
    }`
   await route.fulfill({response:res,body})
  })
  await page.goto('http://127.0.0.1:4173/?capture')
  await page.waitForFunction(()=>window.toMark!==undefined,null,{timeout:40000})
  const selected=process.argv.find(x=>x.startsWith('--frames='))?.slice(9).split(',')
  for(const [name,at] of Object.entries(stops)){
   if(selected&&!selected.includes(name)&&name!=='end')continue
   const r=await page.evaluate(at=>window.toMark(at),at)
   assert.ok(Math.abs(r.heroX)<.85,name+' hero outside safe frame')
   if(name==='end'){
    console.log('Time in water',r.swimming.toFixed(1))
    assert.equal(r.labels.filter(label=>label.includes(' — ')).length,6)
    for(const tip of ['Crouch to stay quiet','Hide from the light','Tap the fork to walk in step','Move between the pulses','Swim only while the pumps roar','Find the warm light'])assert.ok(r.labels.includes(tip),tip)
    assert.ok(r.swimming>0&&r.swimming<60)
    assert.ok(r.t>=360&&r.t<=420)
   }
   if(name==='paused')assert.equal(r.roar,false)
   if(name==='lab')assert.equal(r.roar,true)
   if(name==='quiet')assert.equal(r.hint,'quiet')
   if(name==='pack')assert.equal(r.hint,'run')
   if(name==='guard')assert.ok(r.guardX>-.98&&r.guardX<r.heroX,name)
   if(name==='chase')assert.ok(r.foxX>-.98&&r.foxX<r.heroX,name)
   await page.screenshot({path:out+'/'+name+'.jpg',quality:94})
   console.log(name,r.x.toFixed(1),r.t.toFixed(1),Math.round(100*r.heroHeight)+'%',r.mode,r.caption||'')
  }
  // Same origin, fresh module state. Area cards return but no first-time tip does.
  await page.reload()
  await page.waitForFunction(()=>window.toMark!==undefined,null,{timeout:40000})
  const replay=await page.evaluate(()=>window.toMark(990))
  assert.equal(replay.labels.filter(label=>label.includes(' — ')).length,6)
  assert.equal(replay.labels.length,12)
  console.log('Replay retained all six area cards and skipped all six first-time tips')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
