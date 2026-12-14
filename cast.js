import {finish} from './materials.js'
import * as T from 'three'
async function unpack(url){
 const r=await fetch(url)
 if(!r.ok)throw Error('Missing model pack '+url)
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
}
const old=location.pathname.endsWith('studio.html')&&location.search==='?before'
const [library,coast,far]=old?[await (await fetch('models.json')).json(),{},{}]:await Promise.all(['near','coast','far'].map(k=>unpack('assets/'+k+'.gz')))
Object.assign(library,coast)
const cache={},moving=[]
// Paint the sculpt in head space so that the skin shading follows the rig at both resolutions.
function complexion(rgb,v,i,stubble){
 const x=v[i],y=v[i+1],z=Math.abs(v[i+2])
 if(x<.045)return rgb
 const falloff=(u,h,a,b)=>Math.exp(-(((z-u)/a)**2+((y-h)/b)**2))
 const eye=falloff(.035,.111,.024,.015)
 const cheek=falloff(.048,.081,.022,.018)
 const nose=falloff(.009,.07,.017,.009)
 const beard=stubble?falloff(.026,.017,.055,.031):0
 const crease=falloff(.024,.039,.008,.008)+falloff(.031,.097,.024,.004)*.4
 const light=1-.56*eye-.39*crease-.36*beard-.34*nose+.09*falloff(.012,.151,.05,.02)
 return [rgb[0]*light*(1+.13*cheek-.14*beard),rgb[1]*light*(1-.24*cheek-.18*nose),rgb[2]*light*(1-.17*cheek)]
}
function geometry(name,parts){
 if(cache[name])return cache[name]
 const offsets={},pos=[],col=[],idx=[],skin=[],weights=[]
 for(const [bone,[parent,origin,v,f,colors]] of Object.entries(parts)){
  const offset=offsets[bone]=origin.map((n,i)=>n+(parent?offsets[parent][i]:0)),base=pos.length/3
  const id=Object.keys(offsets).length-1
  for(let i=0;i<v.length;i++)pos.push(v[i]+offset[i%3])
  for(let j of f)idx.push(base+j)
  for(const [n,c] of colors){
   const color=new T.Color('#'+c).toArray()
   const skinTone=!old&&bone==='head'&&['bd9986','947d72','ac907f'].includes(c)
   const parentIndex=Object.keys(offsets).indexOf(parent)
   for(let j=0;j<n;j++){
    col.push(...(skinTone?complexion(color,v,col.length-base*3,!name.startsWith('hero')):color))
    const y=pos[col.length-2]
    // Feather cloth and sleeve seams across adjoining bone influences.
    let w=0,parentId=parentIndex
    if(!old&&bone.startsWith('elbow'))w=.54*T.MathUtils.smoothstep(y-offset[1],-.08,.035)
    if(!old&&bone==='hem'){w=T.MathUtils.smoothstep(y,.84,1.03);parentId=1}
    if(!old&&name.startsWith('listener')&&bone==='body'){
     const station=T.MathUtils.clamp(-pos[col.length-3]/.248,0,17.9999)
     const i=Math.floor(station)
     skin.push(1+i,2+i,0,0);weights.push(1+i-station,station-i,0,0)
    }else{skin.push(id,Math.max(0,parentId),0,0);weights.push(1-w,w,0,0)}
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 geo.computeVertexNormals();geo.computeBoundingSphere()
 return cache[name]=geo
}
export function actor(name){
 const parts=library[name],bones={},list=[]
 for(const [id,[parent,origin]] of Object.entries(parts)){
  const b=bones[id]=new T.Bone()
  b.position.set(...origin);b.name=id
  if(parent)bones[parent].add(b)
  list.push(b)
 }
 const a=new T.SkinnedMesh(geometry(name,parts),new T.MeshStandardMaterial({vertexColors:true,roughness:name=='listener'?.24:name=='fox'?.47:.72}))
 if(old)patina(a.material,name==='hero'?4:1)
 else{
  const surface=({hero:'coat',guard:'uniform',local:'uniform',fox:'fur',stag:'fur',shed:'planks',tenement:'concrete',listener:null})
  finish(a.material,name in surface?surface[name]:'rust',({hero:2,guard:2,local:2,fox:2,stag:1.3})[name]||.53,true)
 }
 a.add(bones.body);a.bind(new T.Skeleton(list));a.b=bones;a.castShadow=true;a.frustumCulled=false
 if(far[name]){
  a.low=geometry(name+'Low',far[name]);a.high=a.geometry;a.name=name
  moving.push(a)
 }
 return a
}
const centre=new T.Vector3()
export function selectDetail(camera,quality){
 for(const a of moving){
  if(!a.visible||!a.parent.visible)continue
  a.getWorldPosition(centre)
  const distance=camera.position.distanceTo(centre)
  const cutoff=({hero:31,guard:23,fox:24,local:12,truck:24,van:22,stag:32,listener:26}[a.name]||18)
  const range=cutoff*(quality<.86?.57:1)
  a.geometry=distance<range?a.high:a.low
  a.frustumCulled=true
  if(!a.boundingSphere)a.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),6)
 }
}
export function pose(a,t,phase,speed,mode='',effort=0){
 let b=a.b,S=Math.sin,C=Math.cos,m=Math.min(1,Math.abs(speed)/3.4),q=S(phase),breath=S(a.breathPhase??t*3)
 if(b.leg0){
  for(let i=0;i<4;i++){
   let u=phase+i*2.3
   b['leg'+i].rotation.z=S(u)*m*.87
   b['paw'+i].rotation.z=-.12-m*.62*Math.max(C(u),0)
  }
  b.body.position.y=m*.1*Math.abs(q)
  b.head.rotation.z=.06*breath-m*.22
  if(b.tail)b.tail.rotation.z=.18*q
  return
 }
 let crawl=mode=='crawl',low=mode=='low'||crawl,climb=mode=='climb',jump=mode=='jump',swim=mode=='swim',push=mode=='push',run=m>.8
 b.body.position.y=swim?-.86:crawl?-.68:low?-.32:climb?0:.055*m*Math.abs(q)
 b.chest.rotation.z=swim||crawl?-1.32:low?-.75:push||mode=='stumble'?-.58:-.055-.23*m-.17*effort
 b.chest.scale.y=1+.018*breath*(1+effort)
 b.chest.rotation.y=q*m*.23
 b.hem.rotation.z=crawl||swim?-1.24:-m*(.38+.09*q)
 b.head.rotation.z=-b.chest.rotation.z*.76+(mode=='march'?-.31:.025*breath)
 for(let i=0;i<2;i++){
  let s=i*2-1,w=q*s,k=C(phase)*s
  b['thigh'+i].rotation.z=crawl||swim?-1.34+.28*w:climb?.87+w*.65:jump?.6+s*.57:low?1.02+w*.46*m*2:.19*m+.81*w*m
  b['shin'+i].rotation.z=crawl||swim?-.3-.2*k:low?-1.66:climb?-1-w*.55:jump?-.88:-.07-m*(.18+1.02*Math.max(0,k))
  b['foot'+i].rotation.z=low?.59:-.22*m
  b['arm'+i].rotation.z=swim?t*5+i*Math.PI:crawl?2.44-w*.52:climb?2.55+w*.54:push?2:mode=='throw'&&i?2.22:mode=='beam'&&i?1.7:low?.55-w*.45:jump?.21-w:mode=='march'?-.04:-w*m*.85-.27*m
  b['elbow'+i].rotation.z=climb?.43:crawl?-.72:swim?.37:push?.18:low?.74:mode=='beam'&&i?.21:.13+m*(run?1.2:.65)
 }
}

// World-space patina avoids UV seams on the Blender profiles and instanced steel.
export function patina(material,scale=1){
 material.customProgramCacheKey=()=> 'patina-v1'
 material.onBeforeCompile=shader=>{
  shader.uniforms.wearScale={value:scale}
  shader.vertexShader='varying vec3 vWear;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 wp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      wp=instanceMatrix*wp;
    #endif
    vWear=wp.xyz;
  `)
  shader.fragmentShader=`
    varying vec3 vWear;
    uniform float wearScale;
    float speck(vec2 p){
     vec3 p3=fract(vec3(p.xyx)*.1031);
     p3+=dot(p3,p3.yzx+33.33);
     return fract((p3.x+p3.y)*p3.z);
    }
    float layer(vec2 p){
     vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
     return mix(mix(speck(i),speck(i+vec2(1,0)),u.x),mix(speck(i+vec2(0,1)),speck(i+1.),u.x),u.y);
    }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 st=vec2(vWear.x+.71*vWear.z,vWear.y+.31*vWear.z)*wearScale;
    float wear=layer(st*vec2(6.,1.1))*.6+layer(st*vec2(29.,8.))*.24+speck(floor(st*100.))*.16;
    diffuseColor.rgb*=.61+.66*wear;
    diffuseColor.rgb*=1.-.34*smoothstep(.67,.83,wear);
  `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+wear*.55-.37,.18,.98);
  `)
 }
 return material
}
