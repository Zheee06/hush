import {pumping} from './rules.js'
// Scripted player shared by the rules test and the portrait browser test.
export function controls(s,secret=false){
  let {x,t,flags:f}=s
  let jump=[190,630].some(a=>a-x<1.36&&a>x)
  let low=x>85&&s.ridgeTime<8.6||x>263.63&&x<270.2||x>289&&x<301
  let k={KeyD:true,Space:jump,KeyC:low,KeyE:x>499&&x<636||x>903&&!f.headset,KeyF:x>234&&x<238||x>302&&x<307}
  if(x>259&&x<259.08&&(t*.83+267)%(2*Math.PI)<5.7)k.KeyD=false
  if(x>269&&x<269.03&&(t*.83+267)%(2*Math.PI)<4)k.KeyD=false
  k.KeyF ||= x>773&&x<778
  if(x>790&&x<839.61&&!pumping(t))k.KeyD=false
  if([840,873,888].some(a=>a>x&&a-x<1.2))k.Space=true
  for(let a of [81,374,853])if(secret&&Math.abs(x-a)<1){k.KeyE=true;k.KeyC=true}
  k.KeyF ||= x>355&&x<360||x>424&&x<429
  k.KeyE ||= x>403.5&&x<413||x>446&&x<449
  if(x>677&&x<765&&(x-678+17)%17<.07&&t%6>.4)k.KeyD=false
  return k
}
