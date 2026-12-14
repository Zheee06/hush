// Scripted player shared by the rules test and the portrait browser test.
export function controls(s,secret=false){
  let {x,t,flags:f}=s
  let jump=[190,675].some(a=>a-x<1.36&&a>x)
  let low=x>92&&x<132||x>263.63&&x<270.2||x>289&&x<301
  let k={KeyD:true,Space:jump,KeyC:low,KeyE:x>539&&x<676||x>1003&&!f.headset,KeyF:x>234&&x<238||x>302&&x<307}
  if(x>259&&x<259.08&&(t*.83+267)%(2*Math.PI)<5.7)k.KeyD=false
  if(x>269&&x<269.03&&(t*.83+267)%(2*Math.PI)<4)k.KeyD=false
  k.KeyF ||= x>813&&x<818
  if(x>830&&x<919.61&&t%6>3.7)k.KeyD=false
  if([920,967,982].some(a=>a>x&&a-x<1.2))k.Space=true
  for(let a of [81,383,939])if(secret&&Math.abs(x-a)<1){k.KeyE=true;k.KeyC=true}
  k.KeyF ||= x>355&&x<360||x>448&&x<453
  k.KeyE ||= x>419.5&&x<429||x>476&&x<479
  if(x>717&&x<805&&(x-718+17)%17<.07&&t%6>.4)k.KeyD=false
  return k
}
