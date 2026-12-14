"""Create a portable visual review of the in-engine studio and route captures."""
from pathlib import Path
import base64,json,subprocess
subjects=['hero','guard','fox','stag','listener','local','truck']
locations=['marsh','marsh','fox','stag','lab','town','road']
def encode(data):
    return 'data:image/jpeg;base64,'+base64.b64encode(data).decode()
def pair(name):
    return [encode(Path('review',k,name+'.jpg').read_bytes()) for k in ('before','after')]
panels=[[pair(n),pair(n+'-face')] for n in subjects]
scenes={n:[encode(subprocess.check_output(['git','show','undertow:shots/'+n+'.jpg'])),encode(Path('shots',n+'.jpg').read_bytes())] for n in set(locations)}
doc='''<!doctype html><html lang=en><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hush · Model review</title><style>
*{box-sizing:border-box}body{background:#0b151c;color:#eef3f6;margin:0;font:15px/1.35 system-ui,sans-serif}
main{max-width:1180px;margin:auto;padding:26px 3vw}header,nav,aside,footer{display:flex;align-items:center;gap:12px}
header{border-bottom:1px solid #44535c;padding-bottom:16px;justify-content:space-between}header b{font:24px Georgia;letter-spacing:.25em}
header span,figcaption,summary{font-size:11px;letter-spacing:.18em;color:#b8c7cf;text-transform:uppercase}
section{display:grid;grid-template-columns:205px 1fr;gap:4vw;margin-top:20px}aside{flex-direction:column;align-items:stretch}
aside button{text-align:left;padding:13px 0;border-bottom:1px solid #2b3941}button{background:none;border:none;color:#b9c9d2;font:inherit;cursor:pointer}
button:hover{color:white}button[aria-pressed=true]{color:#ffb03b}button small{font-size:10px;margin-right:10px;color:#79909e}
nav{margin-bottom:18px;justify-content:space-between}nav button{border:1px solid #394e5a;padding:7px 12px;border-radius:4px}
nav button[aria-pressed=true]{border-color:#c78d38;background:#ffc14f09}
article{max-width:min(100%,82vh);margin:auto}figure{margin:0;min-width:0}img{width:100%;display:block;border-radius:3px}
figcaption{margin-bottom:7px}figure+figure figcaption{color:#ffb03b}.split{display:grid;grid-template-columns:1fr 1fr;gap:9px}
p{font-size:14px;color:#b6c7cf;max-width:65ch}footer{justify-content:space-between}footer button{font-size:22px}
@media(max-width:740px){section{display:block}main{padding:14px}aside{flex-direction:row;gap:16px;overflow:auto;margin-bottom:14px}aside button{white-space:nowrap}aside small{display:none}article{max-width:100%}nav{gap:5px}nav button{font-size:13px;padding:6px 10px}.split{gap:4px}header span{font-size:10px}}
</style><main><header><b>HUSH</b><span>Model review &nbsp; / &nbsp; 01–07</span></header>
<section><aside></aside><article>
<nav><button>Full model</button><button>Detail</button><button>In game</button></nav>
<div class="split"><figure><figcaption>Before</figcaption><img alt="Original model"></figure><figure><figcaption>After</figcaption><img alt="Updated model"></figure></div>
<footer><button aria-label="Previous">←</button><strong></strong><button aria-label="Next">→</button></footer>
<p></p></article></section></main><script>
const names=['Hero','Guard','Fox','Stag','Listener','Sleepwalker','Patrol truck']
const notes=['Waxed ochre coat, low bun, loose strands, flap pockets and high laced boots.','Flared rain helmet, ear cups, storm jacket and hand-held flashlight.','Silver guard hairs, a tapered muzzle and a pale-tipped brush.','Forked antlers, split hooves and a dark winter ruff. The luminous tag appears in the game.','A continuous tapered body flexes along nineteen joints beneath the dorsal fin.','Lowered eyelids, salt-and-pepper hair and a worn overcoat.','Four wheels, a rounded cab, chevron grille and rear work compartment.']
const data=/*comparisons*/
let subject=0,mode=0
const aside=document.querySelector('aside')
names.forEach((name,i)=>{const b=document.createElement('button');b.innerHTML='<small>0'+(i+1)+'</small>'+name;b.onclick=()=>{subject=i;render()};aside.append(b)})
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{mode=i;render()})
function move(n){subject=(subject+7+n)%7;render();aside.children[subject].scrollIntoView({block:'nearest',inline:'nearest'})}
document.querySelectorAll('footer button').forEach((b,i)=>b.onclick=()=>move(i*2-1))
onkeydown=e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}
function render(){
 for(const [selector,index] of [['aside',subject],['nav',mode]])document.querySelectorAll(selector+' button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 const pair=mode===2?route[loc[subject]]:data[subject][mode]
 document.querySelectorAll('img').forEach((img,i)=>img.src=pair[i])
 document.querySelector('strong').textContent=names[subject]
 document.querySelector('p').textContent=notes[subject]
}
render()</script></html>'''
Path('../Hush-review.html').write_text(doc.replace('/*comparisons*/',f'{json.dumps(panels)},route={json.dumps(scenes)},loc={json.dumps(locations)}'))
