import * as T from 'three'

// Use the original 1280 x 720 paintings in both the game and standalone export.
const files={
 coat:'assets/coat.jpg',uniform:'assets/uniform.jpg',
 concrete:'assets/concrete.jpg',mud:'assets/mud.jpg',rust:'assets/rust.jpg',
 planks:'assets/planks.jpg',fur:'assets/fur.jpg',bark:'assets/bark.jpg',
 coast:'assets/coast.jpg',harbor:'assets/harbor.jpg',town:'assets/town.jpg'
}
const names=Object.keys(files)
const images={}
await Promise.all(Object.entries(files).map(async([id,url])=>{
 const img=new Image()
 img.src=url
 await img.decode()
 images[id]=img
}))
function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d',{willReadFrequently:true})
}
function repeat(map){
 map.wrapS=map.wrapT=T.MirroredRepeatWrapping
 map.anisotropy=2;map.needsUpdate=true
 return map
}
const packs={},albedo={}
for(const id of names.slice(0,8)){
 const input=images[id]
 const w=Math.min(960,input.width),h=Math.round(w*input.height/input.width)
 const ctx=canvas(w,h);ctx.drawImage(input,0,0,w,h)
 albedo[id]=repeat(new T.CanvasTexture(ctx.canvas));albedo[id].flipY=false
 const rgba=ctx.getImageData(0,0,w,h).data
 const luma=new Float32Array(w*h)
 let mean=0
 for(let i=0;i<luma.length;i++){
  const j=i*4
  mean+=luma[i]=(.25*rgba[j]+.62*rgba[j+1]+.13*rgba[j+2])/255
 }
 mean/=luma.length
 // R,G = tangent slope, B = relative albedo, A = roughness variation.
 const packed=new Uint8ClampedArray(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=x+y*w,i=p*4
  packed[i]=128+95*(luma[p+(x? -1:0)]-luma[p+(x===w-1?0:1)])
  packed[i+1]=128+95*(luma[p+(y? -w:0)]-luma[p+(y===h-1?0:w)])
  packed[i+2]=128+(luma[p]-mean)*327
  packed[i+3]=128+((id==='rust'?rgba[i]-rgba[i+2]:0)*1.4)+(luma[p]-mean)*198
 }
 const map=new T.DataTexture(new Uint8Array(packed.buffer),w,h)
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 packs[id]=repeat(map)
}
export function finish(mat,id,scale=1,mask=false){
 if(!id)return mat
 const key='surface-'+id+(mask?'cast':'world')
 mat.customProgramCacheKey=()=>key
 mat.onBeforeCompile=s=>{
  s.uniforms.surf={value:packs[id]}
  s.uniforms.basePhoto={value:albedo[id]}
  s.uniforms.tile={value:scale}
  s.vertexShader='varying vec3 swatchUv; uniform float tile;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 rest=position;
    #ifdef USE_INSTANCING
     rest=(instanceMatrix*vec4(position,1.)).xyz;
    #endif
    vec2 mapped=${id==='mud'||id==='concrete'&&!mask?'rest.xz':id==='planks'?'rest.zx':id==='fur'?'vec2(rest.x*.75+rest.z*.5,-rest.y+rest.x*.29)':'vec2(rest.z*.78+rest.x*.86,-rest.y+.055*rest.z)'};
    swatchUv=vec3(mapped*vec2(.5625,1.)*tile,${mask?'step(.01,color.r+color.g+color.b)':'1.'});
    ${mask&&['coat','uniform'].includes(id)?'if (color.r>color.b*1.34 && color.b>.043) swatchUv.z=0.;':''}
    ${mask&&id==='coat'?'if(color.r<.28) swatchUv.z*=.12;':''}
  `)
  s.fragmentShader='varying vec3 swatchUv; uniform sampler2D surf; uniform sampler2D basePhoto;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec4 sampleP=texture2D(surf,swatchUv.xy);
    vec3 texelColor=texture2D(basePhoto,swatchUv.xy).rgb;
    vec3 chroma=texelColor-vec3(dot(texelColor,vec3(.25,.62,.13)));
    diffuseColor.rgb*=1.+swatchUv.z*chroma*${id==='coat'?'0.18':'1.4'};
    diffuseColor.rgb*=1.+(sampleP.b-.5)*swatchUv.z*${id==='fur'?'1.62':'1.17'};
    ${id==='rust'?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.113,.066,.046),smoothstep(.65,.95,sampleP.a)*.72);':''}
  `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+(sampleP.a-.5)*.62*swatchUv.z,.16,.97);
  `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 U=dFdx(vViewPosition),V=dFdy(vViewPosition);
    vec2 A=dFdx(swatchUv.xy),B=dFdy(swatchUv.xy);
    vec3 tangent=U*B.y-V*A.y;
    vec3 bitangent=V*A.x-U*B.x;
    float norm=max(1e-10,max(dot(tangent,tangent),dot(bitangent,bitangent)));
    normal=normalize(normal+swatchUv.z*sign(A.x*B.y-B.x*A.y)*inversesqrt(norm)*((sampleP.x-.5)*tangent+(sampleP.y-.5)*bitangent)*1.25);
  `)
 }
 return mat
}

export function landscape(scene){
 const planes=['coast','harbor','town'].map((id,i)=>{
  const tex=repeat(new T.CanvasTexture(images[id]))
  tex.colorSpace=T.SRGBColorSpace
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{art:{value:tex},scroll:{value:0},weight:{value:1}},
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D art;uniform float scroll,weight;varying vec2 v;
   void main(){vec3 c=texture2D(art,vec2(v.x*1.64+scroll,v.y)).rgb;
   float a=smoothstep(.035,.24,v.y)*(1.-smoothstep(.68,.98,v.y));
   gl_FragColor=vec4(mix(c,vec3(.46,.58,.66),.26),weight*a);
   #include <colorspace_fragment>
   }`})
  let plane=new T.Mesh(new T.PlaneGeometry(272-39*i,87-12*i),mat)
  plane.renderOrder=-10+i
  plane.position.set(0,10.1+i*2,-87+i*17)
  scene.add(plane);return plane
 })
 return (x,dawn,inside)=>{
  const blend=(a,b)=>T.MathUtils.smoothstep(x,a,b)
  const weights=[.65,(blend(207,352)-blend(466,570))*.91,(blend(437,547)-blend(981,1035))*.89]
  planes.forEach((p,i)=>{
   p.visible=!inside&&weights[i]>.005;p.position.x=x
   p.material.uniforms.weight.value=weights[i]*(1-dawn*.82)
   p.material.uniforms.scroll.value=x*[.0011,.0021,.0038][i]-.19
  })
 }
}
