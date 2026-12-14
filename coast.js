import {finish,landscape} from './materials.js'
import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {actor,patina,selectDetail} from './cast.js'
import {look} from './input.js'
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,180),R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.append(R.domElement)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
let quality=Math.min(1.6,devicePixelRatio),seed=589
export const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const sin=Math.sin,cos=Math.cos,clamp=T.MathUtils.clamp
window.onresize=()=>{R.setPixelRatio(quality);R.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
onresize()
scene.fog=new T.FogExp2(0xa5beca,.025)
export function put(o,x=0,y=0,z=0,p=scene){p.add(o);o.position.set(x,y,z);return o}
export function mesh(g,m,...args){let o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=!m.transparent;return put(o,...args)}
const hemi=put(new T.HemisphereLight(0xd8edff,0x668098,1.66)),sun=put(new T.DirectionalLight(0xe6f8ff,3.7),7,11,-8)
scene.add(sun.target);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.1,far:55})
sun.shadow.normalBias=.028;sun.shadow.bias=-.00025
const fill=put(new T.DirectionalLight(0xfffaff,1.35),4,8,7)
function texture(draw,n=256){
 const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n)
 const m=new T.CanvasTexture(c);m.wrapS=m.wrapT=T.RepeatWrapping;return m
}
const haze=texture((c,n)=>{
 let g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
 for(let [p,a] of [[0,1],[.14,.64],[.43,.21],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,n,n)
})
export function glow(x,y,z,w,h=w,opacity=1,p=scene,color=0xc4f7ff){
 const a=put(new T.Sprite(new T.SpriteMaterial({map:haze,color,opacity,depthWrite:false,transparent:true,blending:T.AdditiveBlending,fog:false})),x,y,z,p)
 a.scale.set(w,h,1);return a
}
const noise=texture((c,n)=>{
 c.fillStyle='#bbb';c.fillRect(0,0,n,n)
 for(let i=0;i<85000;i++){
  c.fillStyle=rand()>.5?'#ffffff36':'#02061038'
  c.fillRect(rand()*n,rand()*n,rand()*rand()*6+1,rand()*1.6)
 }
},512)
const sky=mesh(new T.SphereGeometry(135,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{dawn:{value:0},time:{value:0}},vertexShader:`
varying vec3 dir;
void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec3 dir; uniform float dawn,time;
float hash(vec2 p){return fract(sin(dot(p,vec2(13.23,41.47)))*13435.3);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){
vec3 d=normalize(dir);float h=max(.001,d.y);vec2 uv=d.xz/(h+.12)*2.4+time*.006;
float a=n(uv)*.44+n(uv*2.)*.28+n(uv*4.)*.17+n(uv*9.)*.08+n(uv*19.)*.03;
float s=distance(d,normalize(vec3(.22,.214-.13*dawn,-1.)));
vec3 c=mix(vec3(.42,.55,.61),vec3(.046,.105,.18),smoothstep(.01,.56,h));
c+=vec3(.84,.94,1.)*(.18*exp(-s*3.)+.47*exp(-s*12.)+1.7*(1.-smoothstep(.028,.031,s)))*(1.42-a);
c+=smoothstep(.01,.19,h)*(a-.5)*.47;
c+=dawn*vec3(.52,.33,.23)*exp(-s*4.);
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}))
sky.castShadow=false
const horizons=landscape(scene)
const boards=new T.BoxGeometry(),trunk=new T.CylinderGeometry(1,1,1,9),twigs=new T.CylinderGeometry(1,1,1,3,1,true),cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,7),rock=new T.DodecahedronGeometry(),batches=new Map()
export function block(x,y,z,w,h,d,c=0x293845,rz=0,g=cube,rx=0,ry=0){
 if(!batches.has(g))batches.set(g,[])
 batches.get(g).push([new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d)),new T.Color(c)])
}
export function line(x,y,z,X,Y,Z,r=.03,c=0x162533,g=pole){
 let a=new T.Vector3(X-x,Y-y,Z-z),o=new T.Object3D()
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),a.clone().normalize())
 block((x+X)/2,(y+Y)/2,(z+Z)/2,r,a.length(),r,c,o.rotation.z,pole,o.rotation.x,o.rotation.y)
}
export function flush(group){
 for(let [g,items] of batches){
  const o=put(new T.InstancedMesh(g,finish(new T.MeshStandardMaterial({roughness:.54,metalness:g===boards||g===trunk?0:.15}),g===boards?'planks':g===trunk?'bark':g===rock?'concrete':g===twigs?null:'rust',g===trunk?.93:.55),items.length),0,0,0,group)
  items.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
  o.castShadow=o.receiveShadow=g!==twigs
  if(g===twigs){
   const pts=[],cols=[]
   for(let [m,c] of items){
    for(let y of [-.5,.5]){
     pts.push(...new T.Vector3(0,y,0).applyMatrix4(m).toArray())
     cols.push(...c.toArray())
    }
   }
   let geo=new T.BufferGeometry()
   geo.setAttribute("position",new T.Float32BufferAttribute(pts,3))
   geo.setAttribute("color",new T.Float32BufferAttribute(cols,3))
   const proxy=put(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true})),0,0,0,group)
   proxy.visible=false;o.proxy=proxy
  }
 }
 batches.clear()
}
export function gate(x,h=2.5){
 let o=put(new T.Group(),x)
 for(let s of [-1,1])block(0,h/2,s*1.44,.16,h+.24,.16)
 for(let i=0;i<17;i++)block(0,h*.5,(i-8)*.17,.048,h,.048)
 for(let i of [.15,h-.15])block(0,i,0,.088,.101,3,0x667881)
 line(0,.1,-1.4,0,h,1.4,.058);flush(o);return o
}
export function tower(x,z,h){
 for(let i=0;i<4;i++){
  let a=i*Math.PI/2+.45
  for(let j=0;j<9;j++){
   const r=4-j*.32,b=a+Math.PI/2,y=j*h/9
   for(let k of [a,b])line(x+r*cos(a),y,z+r*sin(a),x+(r-.32)*cos(k),y+h/9,z+(r-.32)*sin(k),k==a?.15:.058)
  }
 }
 block(x,h,z,5,.47,5)
 for(let j=0;j<4;j++)block(x,h+1+j*1.32,z,2.64,.29,2.64,0x253542,0,pole)
 line(x,h,z,x,h+12,z,.12)
}
export function shaft(x,y,z,dx,dy,dz,width=1,p=scene){
 let v=new T.Vector3(dx,dy,dz),len=v.length(),g=new T.CylinderGeometry(.045,width,len,24,1,true)
 g.translate(0,-len/2,0)
 let m=new T.ShaderMaterial({uniforms:{strength:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:`
 varying float f;void main(){vec4 pos=modelViewMatrix*vec4(position,1.);f=pow(abs(dot(normalMatrix*normal,normalize(pos.xyz))),.67)*(.08+.8*uv.y);gl_Position=projectionMatrix*pos;}`,fragmentShader:`
 uniform float strength;varying float f;void main(){gl_FragColor=vec4(.61,.85,1.,f*.32*strength);}`})
 let a=mesh(g,m,x,y,z,p)
 a.point=(v)=>a.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),v.normalize())
 a.point(v);glow(0,0,0,.97,.97,1,a);glow(0,0,0,.28,.28,1,a)
 return a
}
const water=put(new Reflector(new T.PlaneGeometry(180,110),{multisample:0,textureWidth:448,textureHeight:448,color:0x677985,clipBias:.002}),0,-.18,-15)
water.rotation.x=-Math.PI/2
const wm=water.material
wm.uniforms.tm={value:0};wm.uniforms.grain={value:noise}
wm.fragmentShader='uniform float tm;uniform sampler2D grain;\n'+wm.fragmentShader.replace('texture2DProj( tDiffuse, vUv )',`texture2DProj(tDiffuse,vUv+vec4(.002,.019,0.,0.)*vUv.w*(texture2D(grain,vUv.xy/vUv.w*vec2(1.,5.)+tm*.013).x-.67))`)
const dustGeo=new T.BufferGeometry()
const flecks=Array.from({length:1100},()=>[rand()*36-18,rand()*15,rand()*19-13])
dustGeo.setAttribute('position',new T.Float32BufferAttribute(flecks.flat(),3))
const dust=put(new T.Points(dustGeo,new T.PointsMaterial({size:.023,color:0xc6eaff,opacity:.47,transparent:true,depthWrite:false})))
const reeds=[],mist=[],chunks=[],lamps=[]
// Rear service lane shares the road mesh. The walking lane stays level.
export const grade=.024
export const roadHeight=x=>-.01+grade*clamp(475-x,0,34)*smoothRamp(x)
function smoothRamp(x){return T.MathUtils.smoothstep(x,430,441)}
export function vehicle(name,x,z,scale=1){
 const truck=put(actor(name),x,roadHeight(x),z)
 truck.scale.setScalar(scale)
 const shade=new T.MeshBasicMaterial({map:haze,color:0x020914,transparent:true,opacity:.89,depthWrite:false})
 const patch=(u,w,d)=>{
  const m=mesh(new T.PlaneGeometry(w,d),shade,u,.014,0,truck)
  m.rotation.x=-Math.PI/2
 }
 patch(0,9,4.1)
 for(const u of [-1.938,2.088])patch(u,1.96,3.95)
 return truck
}
export function terrain(end,decorate){
 for(let start=-60;start<end+60;start+=20){
  let o=put(new T.Group()),x=start+10
  chunks.push([x,o])
  let marsh=x<200,board=marsh&&[30,50,110,170].includes(x)
  if(!decorate?.(o,x)){
   let mat=finish(new T.MeshStandardMaterial({color:marsh?0x313f41:0x44565f,roughness:.34,metalness:.14}),marsh?'mud':'concrete',marsh?.99:.59)
   let ground=mesh(new T.BoxGeometry(20,.6,marsh?3.4:11,64,1,16),mat,x,board?-.71:-.31,0,o)
   const pts=ground.geometry.attributes.position
   for(let i=0;i<pts.count;i++){
    let u=pts.getX(i)+x,z=pts.getZ(i)
    if(pts.getY(i)>0){
     const dent=sin(u*2.43+z*1.43)+sin(z*4.7-u*.8)+cos(z*8+u*4)*.33
     const lane=T.MathUtils.smoothstep(-z,.05,.68)*T.MathUtils.smoothstep(u,195,200)
     pts.setY(i,.3+lane*(roadHeight(u)+.01)-.018*Math.max(0,dent*.91)*(1-lane)+(marsh?.02*sin(u*3+z*7):0))
    }
   }
   ground.geometry.computeVertexNormals()
   if(board){
    for(let i=0;i<60;i++){
     let a=start+i/3
     block(a,-.08+rand()*.04,0,.312,.134,2.46+rand()*.45,rand()>.5?0x3e4749:0x475051,0,boards,.036*rand(),.041*rand())
     if(i%8==0)for(let s of [-1,1])block(a,s==1?-.31:.05,s*1.14,.094,1+rand()*.66,.097,0x26353a,rand()*.16,pole)
    }
   }
   if(marsh){
    for(let j=0;j<210;j++)block(start+rand()*20,-.22,rand()>.47?-2-rand()*6:1.5+rand()*1.4,.15+rand(),.18+rand()*.26,.23+rand(),0x27383e,rand()*.28,rock)
    for(let j=0;j<8;j++){
     let a=start+rand()*20,z=-7-rand()*26,h=4+rand()*10
     line(a,-.4,z,a+.6,h,z,.125,0x253640,trunk)
     for(let k=0;k<8;k++){
      let y=h*(.2+k*.096),s=(rand()-.5)*4
      line(a+y*.6/h,y,z,a+s,y+2,z+.38,.04)
      for(let u=1;u<=5;u++){
       let f=u*.19,r=a+y*.6/h*(1-f)+s*f,b=y+2*f,Z=z+.38*f
       line(r,b,Z,r+(rand()-.45)*1.42,b+.24+rand()*.88,Z+rand()-.55,.012)
      }
     }
    }
    let grass=put(new T.Group(),0,0,0,o);reeds.push([x,grass])
    grass.add(grassPatch(start))
   }
   if(start%40===0&&start<886){
    let a=start+3
    put(actor('relay'),a,-.26,-4,o)
    for(let j=0;j<3;j++){
     let z=-4-j*.21,h=9.52+j*.8
     for(let i=0;i<12;i++)line(a+i*40/12,h-1.62*sin(i*Math.PI/12),z,a+(i+1)*40/12,h-1.62*sin((i+1)*Math.PI/12),z,.019)
    }
    let l=glow(a,11.78,-4,1.3,1.3,.9,o);lamps.push(l)
   }
   if(start%80===0&&start<886)tower(start+11,-42,23)
   for(let j=0;j<9;j++)block(start+rand()*20,-.8,-46-rand()*43,7,1+rand()*2,12,0x334352,0,rock)
  }
  flush(o)
 }
}
const wind={value:0},where={value:0}
const blades=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
blades.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{wind,where})
 s.vertexShader='uniform float wind,where;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed.x+=position.y*(.14*sin(wind*2.+position.x)+.54*exp(-abs(position.x-where)*1.8));`)
}
function grassPatch(start){
 let a=[],c=[]
 for(let j=0;j<2550;j++){
  const x=start+rand()*20,z=j<640?1+rand()*6:-1-rand()*11,h=.12+rand()**2*(z>0?.27:z>-3&&x>82&&x<151?.46:1.94),w=.011+rand()*.027,d=(rand()-.34)*h*.75
  a.push(x-w,-.18,z,x+w,-.18,z,x+d,h,z+.05)
  const f=.018+rand()*.065
  c.push(.007,.016,.02,.007,.016,.02,f,f*1.46,f*1.48)
  if(j%14==0){a.push(x+d-.019,h-.05,z+.05,x+d+.019,h-.05,z+.05,x+d+d*.07,h+.154,z+.05);c.push(.023,.032,.04,.024,.032,.04,.069,.076,.067)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
 return new T.Mesh(g,blades)
}
for(let i=0;i<31;i++)mist.push(glow(0,0,0,14+rand()*24,1.7+rand()*6,.14))
let drops=[]
for(let i=0;i<2300;i++){
 let x=rand()*44-22,y=rand()*25,z=rand()*31-16
 drops.push(x,y,z,x+.034,y-.194,z)
}
let rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(drops,3))
const rain=put(new T.LineSegments(rg,new T.ShaderMaterial({uniforms:{wind},transparent:true,depthWrite:false,vertexShader:`
 uniform float wind;void main(){vec3 p=position;p.y=mod(p.y-wind*12.,25.);p.x=mod(p.x+22.+wind*2.,44.)-22.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:'void main(){gl_FragColor=vec4(.71,.85,.94,.135);}'})))
rain.frustumCulled=false
let avg=.02,count=0
let facing=1,pan=0,pitch=0
const target=new T.Vector3()
const smooth=T.MathUtils.smoothstep
// Orbit the runner, then move both the aim and eye along the camera's right
// vector. Keeping follow in runner space avoids losing the lead at full speed.
function frameRoute(s,dt,snap){
 const {x,face}=s
 const span=(a,b,c,d)=>smooth(x,a,b)*(1-smooth(x,c,d))
 const release=smooth(s.ridgeTime,8.4,11.65)
 const opening=1-smooth(x,4,15), ridge=smooth(x,78,84)*(1-release)
 const sprint=span(4,15,69,81)+release*(1-smooth(x,187,191))
 const ramp=span(621,628,635,641)
 const climb=span(187,189,191,194)+ramp
 const road=span(209,215,313,321)+span(511,518,557,563)
 const hall=span(653,663,763,772), pool=span(771,780,838,845)
 const stag=span(330,337,360,366)+span(380,385,393,398)
 const wide=span(889,893,898,906)
 const procession=smooth(x,904,916)
 const narrow=clamp((.56-camera.aspect)/.13,0,1)
 const ambush=span(225,230,238,242)+span(278,284,291,296)+span(511,515,522,527)+span(538,542,549,554)
 const trucks=span(209,216,225,230)+span(254,261,271,277)+span(301,306,315,321)+span(436,442,472,480)
 const base=8.85+7*ramp+trucks*(2.65+1.25*narrow)+2*ambush+1.5*road+1.2*climb+2*hall+1.3*stag+1.1*pool+wide*6+procession*1.7
 const distance=base+.58*sprint+.85*ridge+1.45*opening
 // A low over-the-shoulder angle compresses the chase into the narrow frame.
 const channel=span(783,791,834,841)
 const yaw=-.38+.16*ramp-1.65*channel+.28*trucks*(1-road)+.59*opening+.54*ridge-.57*sprint+.22*climb+.27*road-.76*ambush+.16*stag+.59*pool
 const ease=snap?1:1-Math.exp(-dt*9)
 pan+=(clamp(look.x,-.49,.49)-pan)*ease
 pitch+=(clamp(look.y,-.14,.16)-pitch)*ease
 const a=yaw+pan*(1-.72*sprint-.86*channel)-.07*narrow*sprint+1.23*procession
 const half=distance*Math.tan(camera.fov*Math.PI/360)*camera.aspect
 facing=snap?face:facing+(face-facing)*(1-Math.exp(-dt*7))
 let offset=Math.min(half,3.9)*facing*(1-.72*trucks)*(.33+ramp*(.29-.74*smooth(x,629,635))-.27*sprint-.32*opening-.14*ridge+.06*stag-.18*pool+.24*channel-.59*procession)
 // During the swing, reserve screen space for the closest pursuer.
 if(x<82||release&&x<=193){
  const gap=Math.min(s.lead,2.85)
  const z=x<82?-.6-4.8*(1-smooth(x,0,8))+1.15*smooth(x,0,8):.55
  const rear=-gap*cos(a)-z*sin(a)
  const room=half*(1+(gap*sin(a)-z*cos(a))/distance)
  const weight=1-smooth(x,72,82)+release*(1-smooth(x,189,193))
  offset+=weight*(Math.min(offset,Math.max(-.43*half,rear+.8*room))-offset)
 }
 const y=1.24+wide*1.18+stag*.43+hall*.54+climb*.38+Math.max(0,s.y-.75)*.6-.56*pool
 const tilt=.18-.075*sprint+.05*road+.04*pool+pitch
 const forward=distance*cos(tilt)
 target.set(x+offset*cos(a),y, -offset*sin(a))
 camera.position.set(target.x+forward*sin(a),y+distance*sin(tilt),target.z+forward*cos(a))
 camera.lookAt(target)
}
const reflect=water.onBeforeRender
water.onBeforeRender=function(...args){
 if(quality>.95||count%2===0)reflect.apply(this,args)
}
export function view(s,dt,snap){
 let {x,t,lab,dawn=0}=s
 if(!snap){
  avg=avg*.965+dt*.035
  if(++count%48===0){
   let next=quality
   if(avg>.034&&quality>.66)next=Math.max(.65,quality*.81)
   if(avg<.021&&quality<Math.min(1.48,devicePixelRatio))next=Math.min(quality*1.12,devicePixelRatio)
   if(next!==quality){quality=next;onresize();R.shadowMap.enabled=quality>.76;rg.setDrawRange(0,quality<.9?1700:4600)}
  }
 }
 wind.value=wm.uniforms.tm.value=t;where.value=x
 sky.position.x=rain.position.x=water.position.x=x
 sky.material.uniforms.time.value=t;sky.material.uniforms.dawn.value=dawn
 water.position.y=lab?.02:x>=920?-.024:x>198?-.028:-.145
 sun.position.x=x+7;sun.target.position.x=x
 scene.fog.density=lab?.031:.023-dawn*.009
 scene.fog.color.setHex(lab?0x416175:0xa5beca)
 hemi.intensity=lab?.91:1.62;fill.intensity=lab?.64:1.24
 const indoor=lab||x>660&&x<770
 horizons(x,dawn,indoor)
 dust.visible=indoor
 dust.position.set(x+sin(t*.43),sin(t*.62)*.76,0)
 rain.visible=!indoor&&dawn<.4
 for(let [a,o] of chunks){
  let distance=Math.abs(a-x)
  o.visible=distance<(quality<.8?45:68)
  if(!o.visible)continue
  for(let obj of o.children){
   const proxy=obj.proxy
   if(proxy){obj.visible=distance<(quality<.95?12:27);proxy.visible=!obj.visible}
   if(obj.isSkinnedMesh)obj.visible=distance<36
  }
 }
 for(let [a,o] of reeds)o.visible=Math.abs(a-x)<30
 for(let l of lamps)l.material.opacity=.48+.37*sin(t*2.094)
 mist.forEach((a,i)=>{a.position.set((i*23+t*.82-x%70+700)%70-35+x,.37+sin(t*.32+i)*.42+i%4*.54,-2-i%11*2);a.visible=!indoor})
 frameRoute(s,dt,snap)
 selectDetail(camera,quality);R.render(scene,camera)
}
