import * as T from 'three'
const library=await (await fetch('./models.json')).json()
const cache={}
export function actor(name){
 const bones={},list=[],pos=[],col=[],idx=[],skin=[],weights=[]
 for(const [id,[parent,origin,v,f,colors]] of Object.entries(library[name])){
  const b=bones[id]=new T.Bone()
  b.position.set(...origin);b.name=id
  if(parent)bones[parent].add(b)
  if(!cache[name]){
   const offset=b.getWorldPosition(new T.Vector3()).toArray(),base=pos.length/3
   for(let i=0;i<v.length;i++)pos.push(v[i]+offset[i%3])
   for(let j of f)idx.push(base+j)
   for(const [n,c] of colors){
    let a=new T.Color('#'+c).toArray()
    for(let j=0;j<n;j++){col.push(...a);skin.push(list.length,0,0,0);weights.push(1,0,0,0)}
   }
  }
  list.push(b)
 }
 if(!cache[name]){
  let geo=new T.BufferGeometry()
  geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));geo.computeVertexNormals()
  cache[name]=geo
 }
 const a=new T.SkinnedMesh(cache[name],new T.MeshStandardMaterial({vertexColors:true,roughness:name=='fox'?.47:.72}))
 patina(a.material,name==='hero'?4:1);a.add(bones.body);a.bind(new T.Skeleton(list));a.b=bones;a.castShadow=true;a.frustumCulled=false
 return a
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
