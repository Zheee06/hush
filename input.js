export const key={},press={},look={x:0,y:0}
const nav=document.querySelector('nav'),pointers={}
for(const [name,k,x,y,path] of [
['Jump or climb','Space',.34,1.7,'M5 13L12 5L19 13M12 5V21'],
['Crouch','KeyC',1.48,.54,'M5 10L12 17L19 10M5 21H19'],
['Throw','KeyF',1.48,2.86,'M3 13L21 3L13 21L11 14ZM11 14L21 3'],
['Grab or use','KeyE',2.62,1.7,'M7 13V6Q8 3 10 6V12V4Q11 1 13 4V12V5Q14.5 3 16 5V13V8Q19 5 19 9V16Q17 24 9 21L3 14Q3 11 7 13']
])nav.insertAdjacentHTML('beforeend','<button aria-label="'+name+'" data-k="'+k+'" style="--x:'+x+';--y:'+y+'"><svg viewBox="0 0 24 24"><path d="'+path+'"/></svg></button>')
const set=(k,v)=>{if(v&&!key[k])press[k]=true;key[k]=v}
window.onkeydown=e=>{if(!e.repeat)set(e.code,true)}
window.onkeyup=e=>set(e.code,false)
window.onpointerdown=e=>{
if(document.getElementById("begin"))return
const k=e.target.closest('button')?.dataset.k,move=e.pointerType!='mouse'&&!k&&e.clientX<innerWidth*.46&&e.clientY>innerHeight*.52
pointers[e.pointerId]={x:e.clientX,y:e.clientY,k,move}
if(k)set(k,true)
if(move){const b=pad.getBoundingClientRect();pointers[e.pointerId].x=b.x+b.width/2;window.onpointermove(e)}
}
window.onpointermove=e=>{
const p=pointers[e.pointerId];if(!p||p.k)return
const dx=e.clientX-p.x
if(p.move){key.axis=Math.max(-1,Math.min(1,dx/(pad.clientWidth*.28)));knob.style.transform='translateX('+key.axis*45+'%)'}
else{look.x=dx/innerWidth;look.y=(e.clientY-p.y)/innerHeight}
}
window.onpointercancel=window.onpointerup=e=>{
const p=pointers[e.pointerId];if(!p)return
if(p.k)set(p.k,false)
else if(p.move){key.axis=0;knob.style.transform=''}
else look.x=look.y=0
delete pointers[e.pointerId]
}
window.onblur=()=>{for(const k in key)key[k]=0;look.x=look.y=0}
window.oncontextmenu=e=>e.preventDefault()
