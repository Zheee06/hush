// Reproducible matched-camera inspection. Both releases use the same stage.
import * as T from 'three'
import {actor} from './cast.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(innerWidth,innerHeight)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
document.body.append(r.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,innerWidth/innerHeight,.01,160)
scene.background=new T.Color(0x8396a3)
scene.fog=new T.FogExp2(0x8396a3,.019)
const plane=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshStandardMaterial({color:0x414f5a,roughness:.48}))
plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;scene.add(plane)
scene.add(new T.HemisphereLight(0xfff7ef,0x7e95b3,1.26))
function softbox(x,y,z,p,c){
 const a=new T.DirectionalLight(c,p)
 a.position.set(x,y,z);scene.add(a);return a
}
const key=softbox(6,7,-1,3.4,0xfff3e3)
key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.0025;key.shadow.bias=-.00006
softbox(-3,4,-4,4.1,0xc2e6ff);softbox(-1,1,6,.89,0xc1dbff)
let current
window.studio=(id,angle)=>{
 const [name,shot]=id.split('-')
 if(current)scene.remove(current)
 const a=current=actor(name);scene.add(a)
 if(name=='listener')a.position.y=.3
 const [x,y,h,az,tilt]=({
  hero:[0,.885,2.17,.58,.025],guard:[0,.885,2.17,.58,.025],local:[0,.885,2.17,.58,.025],
  fox:[-.236,.56,3.96,1.14,.115],stag:[.39,1.96,6.17,.94,.05],listener:[-1.94,.34,9.45,1.05,.12],
  truck:[.19,1.39,12.23,.84,.165],
  'hero-face':[.04,1.581,.68,.72,.045],'guard-face':[.04,1.581,.68,.72,.045],'local-face':[.04,1.581,.68,.72,.045],
  'fox-face':[.506,.758,1.19,.72,.11],'stag-face':[1.24,2.81,2.58,.67,.075],'listener-face':[.082,.36,2.32,.91,.079],
  'truck-face':[1.95,1.49,6.41,.69,.13]
 })[id]
 const d=h/(2*Math.tan(camera.fov*Math.PI/360))
 const b=angle??az
 camera.position.set(x+d*Math.cos(b),y+d*tilt,d*Math.sin(b));camera.lookAt(x,y,0)
 if(a.b.arm0){
  a.b.arm0.rotation.x=.075;a.b.arm1.rotation.x=-.075
  if(name=='local'){a.b.head.rotation.z=-.23;a.b.chest.rotation.z=-.07}
 }
 if(name=='listener'){
  for(let i=0;i<19;i++)a.b['link'+i].rotation.y=Math.sin(i*.46)*.16
 }
 r.render(scene,camera)
 return r.info.render.triangles
}
