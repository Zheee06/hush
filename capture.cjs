const {chromium}=require('playwright');
const url=process.argv.includes('--offline')?'http://127.0.0.1:4173/Hush.html':'http://127.0.0.1:4173/';
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
if(process.argv.includes('--controls')){
 const assert=require('node:assert/strict')
 for(const touch of [true,false]){
 const page=await b.newPage({viewport:touch?{width:360,height:640}:{width:960,height:540},hasTouch:touch})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message.slice(0,200));errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(url+'?test')
 await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.moving==='false')
 const client=await page.context().newCDPSession(page)
 const tap=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
 const move={x:108,y:555,id:1},jump={x:318,y:530,id:2}
 if(touch){await tap('touchStart',[move])}
 else await page.keyboard.down('d')
 await page.waitForFunction(()=>document.querySelector('canvas').dataset.moving==='true')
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
