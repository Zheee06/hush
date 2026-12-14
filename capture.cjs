const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:540,height:960},hasTouch:true})
p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()=='error') console.log(m.text())})
await p.goto('http://127.0.0.1:4173/?capture')
await p.waitForFunction(()=>window.frame!==undefined,null,{timeout:15000})
for(let arg of process.argv.slice(2)){
let [name,x,t,flags]=arg.split(',')
console.log(name,await p.evaluate(a=>window.frame(...a),[+x,+t,flags]))
await p.screenshot({path:'shots/'+name+'.jpg',quality:95})
}
}finally{await b.close()}
})()
