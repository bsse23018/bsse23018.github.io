// Baked light. Nothing in the hall is lit while the visitor watches: the evening sun, the sky, the lamps and the light that
// bounces between the walls were worked out ahead of time by design-previews/baked-light/bake.py.
//   Walls, floor and ceiling read img/light.webp: one 8 m section, repeated along the hall.
//   Everything standing in the hall reads the probes: a small grid of points, each holding the light that arrives from six sides.
import * as T from 'three';
import url from './img/light.webp';
const PROBES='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';
const wall=new T.Texture();Object.assign(wall,{flipY:false,generateMipmaps:false,minFilter:T.LinearFilter,colorSpace:T.NoColorSpace});
// Downloads a picture and unpacks it away from the main thread, so building the hall never waits for it. An old browser that
// cannot do that gets a plain image instead.
export const unpack=(u,flip)=>fetch(u).then(r=>r.blob()).then(b=>createImageBitmap(b,{imageOrientation:flip?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(image=>({image,flipY:false})).catch(()=>new T.ImageLoader().loadAsync(u).then(image=>({image,flipY:!!flip})));
export const ready=unpack(url).then(i=>{Object.assign(wall,i);wall.needsUpdate=true}).catch(()=>{});
const raw=atob(PROBES),px=new Uint8Array(raw.length/3*4).fill(255);for(let i=0;i<raw.length;i++)px[(i/3|0)*4+i%3]=raw.charCodeAt(i);
const probes=new T.Data3DTexture(px,36,5,8);Object.assign(probes,{format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,wrapR:T.RepeatWrapping,needsUpdate:true});
export const wallMap={value:wall};const probeMap={value:probes};
export const WALL=`uniform sampler2D bk;vec3 bl(vec2 c,vec2 u){vec3 t=texture2D(bk,(c+clamp(u,vec2(.004),vec2(.996)))/vec2(3.,2.)).rgb;return t*t*4.56;}
`;
// A flat wall faces one way and needs a single look-up; only the curves of the arches blend three.
const SHELL=WALL+`vec3 baked(vec3 w,vec3 n){float z=mod(w.z+2.,8.)/8.,x=w.x/11.+.5,y=w.y/9.2;vec3 q=n*n;
vec3 l;if(q.z>.98)l=bl(vec2(1.,1.),vec2(x,y));else if(q.x>.98)l=n.x>0.?bl(vec2(2.,0.),vec2(z,y)):bl(vec2(0.,1.),vec2(z,y));else if(q.y>.98)l=n.y>0.?bl(vec2(0.),vec2(x,z)):bl(vec2(1.,0.),vec2(x,z));
else l=q.y*(n.y>0.?bl(vec2(0.),vec2(x,z)):bl(vec2(1.,0.),vec2(x,z)))+q.x*(n.x>0.?bl(vec2(2.,0.),vec2(z,y)):bl(vec2(0.,1.),vec2(z,y)))+q.z*bl(vec2(1.,1.),vec2(x,y));return l;}
`;
const PROBE=`precision highp sampler3D;uniform sampler3D pv;vec3 pf(float s,vec3 c){vec3 t=texture(pv,vec3((s*6.+c.x)/36.,c.yz)).rgb;return t*t*4.56;}
vec3 probe(vec3 w,vec3 n){vec3 q=n*n,c=vec3(clamp(w.x/10.4*6.+3.,.5,5.5),clamp(w.y/8.6,.1,.9),(w.z+2.)/8.);return q.x*pf(n.x>0.?0.:1.,c)+q.y*pf(n.y>0.?2.:3.,c)+q.z*pf(n.z>0.?4.:5.,c);}
`;
// "centroid" reads the light inside the part of a pixel that a face really covers. Without it a petal seen edge-on could
// give a stray far too bright point, which the glow then spread.
function bake(q){const m=this;q.uniforms.bk=wallMap;q.uniforms.pv=probeMap;q.uniforms.gl={get value(){return m.glow}};q.uniforms.gi={get value(){return m.emissiveIntensity}};q.uniforms.kd={value:m.kind};q.uniforms.gs={value:m.gloss};q.uniforms.fo={value:m.fogged};q.uniforms.mu={value:m.uses};
  q.vertexShader=q.vertexShader.replace('#include <common>',`#include <common>
centroid varying vec3 bW,bN,bL;uniform float kd;
#ifndef SHELL
${PROBE}
#endif`).replace('#include <project_vertex>',`#include <project_vertex>
vec4 bp=vec4(transformed,1.);vec3 bn=normal;
#ifdef USE_INSTANCING
bp=instanceMatrix*bp;bn=mat3(instanceMatrix)*bn;
#endif
bW=(modelMatrix*bp).xyz;bN=normalize(mat3(modelMatrix)*bn);bL=vec3(1.);
#ifndef SHELL
if(kd==1.)bL=mix(vec3(.0236,.0134,.0127),vec3(.0675,.145,.18),bN.y*.5+.5)+max(0.,dot(bN,vec3(-.908,.318,.272)))*vec3(.35,.113,.0375);
else if(kd==0.)bL=probe(bW,bN)+max(0.,dot(bN,vec3(0.,.55,.835)))*vec3(.34,.25,.17);
#endif`);
  q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
centroid varying vec3 bW,bN,bL;uniform vec3 gl,mu;uniform float gi,kd,gs,fo;
#ifdef SHELL
${SHELL}
#endif
#ifdef GLOSS
${PROBE}
#endif`).replace('#include <map_fragment>',`vec4 tx=texture2D(map,vMapUv);diffuseColor.rgb*=mix(vec3(1.),tx.rgb,mu.x);diffuseColor.a*=mix(tx.a,tx.g,mu.y);`).replace('#include <alphamap_fragment>',`#ifdef SHELL
diffuseColor.rgb=clamp(diffuseColor.rgb,0.,1.)*baked(bW,normalize(bN));
#else
if(kd<3.){vec3 own=clamp(diffuseColor.rgb,0.,1.),lit=bL;
#ifdef GLOSS
{vec3 n=normalize(bN),v=normalize(bW-cameraPosition),r=reflect(v,n);float e=pow(1.-max(0.,-dot(v,n)),4.);
lit=lit*(1.-gs*.8)+(probe(bW,r)*.8+pow(max(0.,dot(r,vec3(0.,.6,.8))),24.)*vec3(1.5,1.05,.62))*gs;own+=e*.06;}
#endif
diffuseColor.rgb=own*lit;}
#endif`).replace('#include <opaque_fragment>',`outgoingLight+=mix(vec3(1.),tx.rgb,mu.z)*gl*gi;
#include <opaque_fragment>`);
  // Phones mix the fog in with the tone curve (see hall.js), so it is looked for in both places.
  for(const c of['tonemapping_fragment','fog_fragment'])q.fragmentShader=q.fragmentShader.replace(`#include <${c}>`,()=>T.ShaderChunk[c].replace('smoothstep( fogNear, fogFar, vFogDepth )','fo*smoothstep(fogNear,fogFar,vFogDepth)'))}
// Three shaders serve every surface: the building, polished metal and glass, and everything else. What else makes surfaces differ
// (which light reaches them, fog, a picture or a plain colour) are settings. With a shader for each mix a phone's graphics chip
// needed over four seconds to get them ready on a first visit. With a single one every frame took 9% longer.
// kind: 0 stands in the hall, 1 "outside" in the garden, 2 "shell" the building, 3 shines by itself.
// uses: how much of the picture colours the surface, cuts it out by its green instead of its alpha, and colours its glow.
const white=new T.DataTexture(new Uint8Array(4).fill(255),1,1),black=new T.Color(0);white.colorSpace=T.SRGBColorSpace;white.needsUpdate=true;
const share=(b,m,kind,gloss,glowMap)=>{const map=m.map||m.emissiveMap;b.map=map||m.alphaMap||white;b.alphaMap=null;b.kind=kind;b.gloss=gloss;b.fogged=m.fog?1:0;b.uses=new T.Vector3(map?1:0,map||m.userData.byAlpha?0:1,glowMap?1:0);b.fog=true;b.defines=kind===2?{SHELL:''}:gloss?{GLOSS:''}:{};b.onBeforeCompile=bake;return b};
// Gives a material its baked twin. where: "shell" for the building, "outside" for the garden, otherwise by the probes.
const twins=new Map();
// Shapes drawn many at once get a twin of their own: sharing one with single shapes made the engine set it up again in every frame.
export const baked=(m,where='',many='')=>{if(m.kind!==undefined)return m;if(m.isMeshBasicMaterial){m.glow=black;m.emissiveIntensity=0;return share(m,m,3,0)}
  if(!m.isMeshStandardMaterial&&!m.isMeshLambertMaterial)return m;const k=m.uuid+where+many;if(twins.has(k))return twins.get(k);
  const b=new T.MeshBasicMaterial({color:m.color,alphaTest:m.alphaTest,alphaToCoverage:m.alphaToCoverage,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,side:m.side,vertexColors:m.vertexColors});
  b.glow=m.emissive;b.emissiveIntensity=m.emissiveIntensity;share(b,m,where==='shell'?2:where?1:0,m.metalness>.05||m.isMeshPhysicalMaterial?+(.45+m.metalness*.8).toFixed(2):0,m.emissiveMap);twins.set(k,b);return b};
// One shape for each mix of settings that does need its own shader: many at once, cut out, two-sided. Compiling these first
// gives the graphics chip its longest work while the hall is still being built.
export const early=lite=>{const g=new T.PlaneGeometry(),many=(m,tint)=>{const o=new T.InstancedMesh(g,m,1);if(tint)o.setColorAt(0,new T.Color());return o},of=o=>baked(new T.MeshStandardMaterial(o));g.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3));
  const plain=of({}),walls=baked(new T.MeshStandardMaterial(),'shell'),metal=of({metalness:.5}),all=new T.Group();all.add(many(walls),new T.Mesh(g,walls),new T.Mesh(g,plain),many(plain),new T.Mesh(g,metal),many(metal),many(of({side:T.DoubleSide,vertexColors:true}),true),new T.Mesh(g,of({alphaTest:.5,alphaToCoverage:lite})),many(of({alphaTest:.5})));return all};
