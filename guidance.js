// The route only advances this cursor. Checkpoint rewinds can't replay a cue.
const cues=[
 [0,'The Marsh — reach the fence'],
 [80,'Crouch to stay quiet','quiet'],
 [155,'Follow the light to the fence'],
 [200,'The Roadblock — slip past the patrol'],
 [217,'Hide from the light','light'],
 [330,'Farm & Boatyard — open the gates'],
 [397,'Get the crate to the lift'],
 [435,'Reach the truck'],
 [480,'The Town — follow the crowd'],
 [498,'Tap the fork to walk in step','fork'],
 [564,'Lead the crowd to the lever'],
 [602,'Bring the crowd to the wall'],
 [664,'Move between the pulses','pulse'],
 [764,'The Flooded Lab — reach the exit'],
 [777,'Swim only while the pumps roar','swim'],
 [795,'Find the warm light','warm'],
 [851,'The Observatory — reach the headset'],
 [947,'Follow the shore']
]
const card=document.getElementById('cue')
const seen=new Set()
let next=0,lastTime=0,shownAt=-Infinity

function firstTime(id){
 const key='hush.tip.'+id
 if(seen.has(id))return false
 seen.add(id)
 try{
  if(localStorage.getItem(key))return false
  localStorage.setItem(key,'1')
 }catch{ /* Storage may be disabled. Keep the in-memory record. */ }
 return true
}

export function guidance(s){
 if(s.t<lastTime){next=0;shownAt=-Infinity;card.hidden=true}
 lastTime=s.t
 while(next<cues.length&&s.x>=cues[next][0]){
  const [,label,tip]=cues[next++]
  if(tip&&!firstTime(tip))continue
  card.textContent=label
  card.className=tip?'tip':'goal'
  card.hidden=false
  shownAt=s.t
 }
 if(card.hidden)return
 const age=s.t-shownAt
 if(age>=3.45||s.black){card.hidden=true;return}
 card.style.opacity=Math.min(1,age/.22,(3.45-age)/.45)
}
