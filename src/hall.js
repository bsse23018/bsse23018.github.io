import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as Mu from './mughal.js';
import aurexFar from './img/aurex-far.webp';
import aurex from './img/aurex.webp';
import nureDesk from './img/nure-desktop.webp';
import nureFar from './img/nure-far.webp';
import eduApp from './img/edustream-app.webp';
import nurePhone from './img/nure-phone.webp';
import portrait from './img/portrait.webp';
import {baked,unpack,ready as lightReady,wallMap,WALL,early} from './light.js';
import {mirrorHall,photograph,fetchMirror} from './mirror.js';
import {shape,front,cut,seenOnWalk,repeat,ahead,ready as shapesReady} from './shapes.js';

// Lets the browser answer the visitor between two pieces of building work.
// Waits until the next picture has been drawn, so building never holds up two frames in a row.
const pause=()=>new Promise(r=>{const t=setTimeout(r,200);requestAnimationFrame(()=>{clearTimeout(t);setTimeout(r)})});
const breathe=()=>globalThis.scheduler?.yield?scheduler.yield():new Promise(r=>setTimeout(r));
// Runs once. If the visitor chooses the plain page while this loads, it stops quietly.
const wanted=()=>document.documentElement.classList.contains('gl');
// The pictures seen from the entrance arrive and unpack while the hall is being built.
const nearFirst=[aurexFar,nureFar].map(u=>unpack(u,true));nearFirst.forEach(p=>p.catch(()=>{}));
export async function open(){
performance.mark('hall-start');


const still=false;
const FOG=0x0b1f29,BAY=8,END=-99.2,LEN=136,MID=-42;
const texts=[...document.querySelectorAll('.t')],secs=[...document.querySelectorAll('section')];
// Phones and small tablets draw straight to the screen: no effects stage, so the same graphics chip can fill every pixel.
// Fog and tone mapping then happen inside each material, in the same order as the effects stage does them.
const lite=/[?&]lite\b/.test(location.search)||matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900;
if(lite){const c=T.ShaderChunk;c.tonemapping_fragment=c.fog_fragment.replace(/fogColor/g,'vec3(.0033,.0137,.0222)')+'\n'+c.tonemapping_fragment;c.fog_fragment=''}
globalThis.phone=lite;const R=new T.WebGLRenderer({canvas:document.getElementById('gl'),powerPreference:'high-performance',antialias:lite});
const picture=lite?fetchMirror():null;
R.debug.checkShaderErrors=import.meta.env.DEV;
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const S=new T.Scene();S.background=new T.Color(lite?0x06141b:FOG);S.fog=new T.Fog(FOG,12,74);
const cam=new T.PerspectiveCamera(42,1,.1,220);
// Sharpness. "best" is used whenever the visitor stands still; "pace" is the sharpest level this machine can walk at.
let W,H,port,comp=null,lv;const best=Math.min(devicePixelRatio||1,2),pace=(lite?[1.1,1.3,1.5,1.75]:[.75,.87,1,1.25,1.5]).filter(v=>v<best).concat(lite?best:Math.min(best,1.5)).filter((v,i,a)=>a.indexOf(v)===i);
let ceil=pace.length-1,sharp=false;lv=lite?pace.length-1:pace.findLastIndex(v=>v<=1.25);
// Phones never go below 1.1, and a steady 28 frames a second is enough for them: a sharp hall matters more there than a faster one.
const long=lite?36:23,name=lite?'pace-phone':'pace';
// A device that had to walk at a lower level starts there next time, and may still climb.
const memo=v=>{try{return v?localStorage.setItem(name,v):+localStorage.getItem(name)}catch{return 0}};
if(memo())lv=Math.min(lv,Math.max(0,pace.findLastIndex(v=>v<=memo()+.001)));let dpr=pace[lv];
const res=()=>{R.setDrawingBufferSize(W,H,dpr);if(comp){comp._pixelRatio=dpr;comp.setSize(W,H)}};
// Changing the canvas size makes the page wait until the graphics card has finished all its work, and the first drawn pattern
// does too. Both are therefore done now, while the card is still free, and only then does it get the shaders.
let seen=0;const gl=R.domElement,measure=()=>{W=innerWidth;H=lite?Math.max(innerHeight,gl.clientHeight):innerHeight};
measure();res();R.capabilities.getMaxAnisotropy();document.createElement('canvas').getContext('2d').fillRect(0,0,1,1);
// The graphics card needs longest for its shaders, so it starts on them before anything is built.
const aim=lite?null:new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}),begin=roots=>{R.setRenderTarget(aim);for(const o of roots)R.compileAsync(o,cam,S).catch(()=>{});R.setRenderTarget(null);R.getContext().flush()};
const first=early(lite);begin([first]);
await Promise.race([new Promise(r=>setTimeout(r,8000)),Promise.all([document.fonts.load('600 200px Geologica','Tayyab Nasir'),document.fonts.load('500 40px Geologica','a'),document.fonts.load('600 100px "Scheherazade New"','بِسْمِ ٱللَّهِ')]).catch(()=>{})]);
await Promise.all([lightReady,shapesReady]);
const mesh=(g,m,x=0,y=0,z=0,p=S)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d',{willReadFrequently:lite}),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t};

// Eight-point star, the motif shared by the stone, the floor and the end window.
const star=(g,x,y,r)=>{g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?r*.765:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()};
const stone=canvas(512,512,(g,w,h)=>{g.fillStyle='#96705f';g.fillRect(0,0,w,h);for(const c of['rgba(255,200,160,.05)','rgba(40,5,0,.06)']){g.fillStyle=c;for(let i=0;i<4500;i++){const s=1+Math.random()*3;g.fillRect(Math.random()*w,Math.random()*h,s*2,s)}}g.strokeStyle='rgba(50,10,5,.5)';g.lineWidth=2;for(let r=0;r<4;r++){g.strokeRect(-4,r*128,w+8,128);for(let c=0;c<2;c++){g.beginPath();g.moveTo(c*256+(r%2)*128,r*128);g.lineTo(c*256+(r%2)*128,r*128+128);g.stroke()}}});
stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.repeat.set(.25,.25);
const wall=new T.MeshStandardMaterial({map:stone,roughness:.82});
const marble=new T.MeshStandardMaterial({color:0xe9dcc8,roughness:.45});

// Pointed, cusped Mughal arch. The points of each cusp sit closer together where it bends most: eight of them follow the
// curve as closely as ten evenly spaced ones did.
const BEND=(()=>{const n=8,N=4000,a=[0];for(let i=1;i<=N;i++)a.push(a[i-1]+Math.sqrt(Math.sin(Math.PI*(i-.5)/N)));return Array.from({length:n},(_,k)=>a.findIndex(v=>v>=a[N]*k/n)/N)})();
function archPts(w,spring,bulge=.36,bend=BEND){const c=w*.16,rad=w/2+c,end=Math.acos(-c/rad),n=5,P=[];
  const at=t=>{const a=Math.PI-(Math.PI-end)*t;return[c+Math.cos(a)*rad,spring+Math.sin(a)*rad]};
  for(let i=0;i<n;i++){const A=at(i/n),B=at((i+1)/n),dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy);for(const u of bend){const k=Math.sin(Math.PI*u)*l*bulge;P.push([A[0]+dx*u-dy/l*k,A[1]+dy*u+dx/l*k])}}
  const apex=at(1);return[[-w/2,0],...P,[0,apex[1]],...P.slice().reverse().map(([x,y])=>[-x,y]),[w/2,0]]}
const v2=p=>p.map(([x,y])=>new T.Vector2(x,y));
// Of a wall only the front and the inside of the opening can be seen. The opening keeps every point; the front stops behind the
// marble trim (t wide), where a rougher edge is covered. The opening reaches the ground, so it is part of the outline.
function archWall(W,H,w,spring,d,t){const o=a=>new T.Shape(v2([[-W/2,0],...a,[W/2,0],[W/2,H],[-W/2,H]]));
  return mergeGeometries([cut(new T.ExtrudeGeometry(o(archPts(w,spring)),{depth:d,bevelEnabled:false}),(n,p)=>Math.abs(n.z)<.5&&n.y<.99&&Math.abs(p.x)<W/2-.05),new T.ShapeGeometry(o(archPts(w+t,spring,.33,[0,.22,.5,.78]))).toNonIndexed().translate(0,0,d)].map(g=>{g.clearGroups();return g}))}
function archTrim(w,spring,t,d){const a=archPts(w,spring),b=archPts(w+t*2,spring,.3);return new T.ExtrudeGeometry(new T.Shape(v2([...a,...b.reverse()])),{depth:d,bevelEnabled:false})}

const CW=11,CH=9.2,AW=7.2,AS=2.7,SW=4.8,SS=2.8,cross=shape('cross',()=>archWall(CW,CH,AW,AS,.8,.14),seenOnWalk),trim=shape('trim',()=>archTrim(AW,AS,.14,.08).translate(0,0,.4),seenOnWalk);
// Both sides of a bay are one shape, so each side keeps only what can be seen of it.
const M=(x,y,z,ry=0)=>new T.Matrix4().makeRotationY(ry).setPosition(x,y,z);
const both=(g,x)=>mergeGeometries([M(-x,0,0,Math.PI/2),M(x,0,0,-Math.PI/2)].map(m=>g.clone().applyMatrix4(m)));
const side=shape('side',()=>both(archWall(BAY,CH,SW,SS,.7,.12),CW/2+.7),seenOnWalk),sTrim=shape('sTrim',()=>both(archTrim(SW,SS,.12,.06),CW/2),seenOnWalk);
const crossZ=[];for(let z=-2;z>END;z-=BAY)crossZ.push(z);
const inst=(g,m,ms)=>repeat(S,g,m,ms);
inst(cross,wall,crossZ.map(z=>M(0,0,z-.4)));inst(trim,marble,crossZ.map(z=>M(0,0,z)));
const bays=[14,6,...crossZ.map(z=>z-4)].filter(z=>z>END);
inst(side,wall,bays.map(z=>M(0,0,z)));
inst(sTrim,marble,bays.map(z=>M(0,0,z)));
const roofT=Mu.mirror();roofT.repeat.set(2.4,29.5);const roof=mesh(new T.PlaneGeometry(CW,LEN),new T.MeshStandardMaterial({color:0x2a1710,roughness:.5,emissive:0xffffff,emissiveMap:roofT,emissiveIntensity:.85}),0,CH,MID);roof.rotation.x=Math.PI/2;roof.userData.far=true;
await breathe();if(!wanted())return;
// Star lattice in the spandrels, the space between an arch and its frame.
const spandrel=(...a)=>shape('spandrel'+a,()=>spandrel0(...a)),spandrel0=(w,spring,W,top)=>{const a=archPts(w+.3,spring,.3).slice(1,-1);return new T.ShapeGeometry(new T.Shape(v2([[-W/2,spring],...a,[W/2,spring],[W/2,top],[-W/2,top]])))};
const redInlay=Mu.lattice();redInlay.repeat.set(.42,.42);const spM=new T.MeshStandardMaterial({map:redInlay,roughness:.7});
inst(spandrel(AW,AS,8.3,7.67),spM,crossZ.map(z=>M(0,0,z+.42)));
const sideFaces=(g,m,dz,y,off=.02)=>inst(g,m,bays.flatMap(z=>dz.flatMap(d=>[M(-CW/2+off,y,z+d,Math.PI/2),M(CW/2-off,y,z+d,-Math.PI/2)])));
sideFaces(spandrel(SW,SS,5.6,6.9),spM,[0],0);
await breathe();if(!wanted())return;
// Inscriptions. Text checked letter for letter against Tanzil and Quran.com; English is from published translations, listed in design-previews/NOTES.md.
// The words are drawn above the scene at full resolution, so the floor never mirrors them.
const std=(map,o={})=>new T.MeshStandardMaterial({map,roughness:.5,...o}),zf=.43;
const Q=[
  {ar:'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ',en:'In the name of Allah, the Most Gracious, the Most Merciful (1:1)',at:-2},
  {ar:'وَلِبَاسُ ٱلتَّقْوَىٰ ذَٰلِكَ خَيْرٌ',en:'The clothing of righteousness\u00a0– that is best (7:26)',at:-18},
  {ar:'وَمَا تَوْفِيقِىٓ إِلَّا بِٱللَّهِ',en:'And my success can only come from Allah (11:88)',at:-34},
  {ar:'ٱلَّذِى عَلَّمَ بِٱلْقَلَمِ',en:'He who taught by the pen (96:4)',at:-50},
  {ar:'وَقُولُوا۟ لِلنَّاسِ حُسْنًا',en:'Speak good words to all people (2:83)',at:-66},
  {ar:'وَأَن لَّيْسَ لِلْإِنسَـٰنِ إِلَّا مَا سَعَىٰ',en:'That man can have nothing but what he strives for (53:39)',at:-82},
  {ar:'وَقُل رَّبِّ زِدْنِى عِلْمًا',en:'And say, “My Lord, increase me in knowledge.” (20:114)'}];
const slabs=[],shade=new T.Color(0x5d3a2b),lit=new T.Color(1,1,1);
const LW=7,LH=1.9,LY=5.56,slabT=Mu.blank(LW,LH);
for(const q of Q)if(q.at){slabs.push([mesh(new T.PlaneGeometry(LW,LH),std(slabT,{emissive:0xffffff,emissiveMap:slabT,emissiveIntensity:.34}),0,LY,q.at+.16),q.at,q.at===-2?40:17.5,.34]);}
{const at=Q.filter(q=>q.at).map(q=>q.at);inst(new T.BoxGeometry(LW+.1,LH,.3),marble,at.map(z=>M(0,LY,z)));inst(new T.BoxGeometry(LW,.09,.42),new T.MeshStandardMaterial({color:0x7d3524,roughness:.7}),at.flatMap(z=>[M(0,LY-LH/2,z),M(0,LY+LH/2,z)]))}
await breathe();if(!wanted())return;
const words=Mu.inscriptions(document.getElementById('ayat'),Q.map((q,i)=>q.at?{ar:[q.ar],en:q.en,z:q.at+.17,y:LY+.3,ey:LY-.53,w:4.1,h:.92,ew:i?4.9:5.5,es:i?.25:.28,col:'#120d0a',ecol:'#5a1510',from:i?17.5:40,till:i===2||i===5?12.6:11}
  :{ar:['وَقُل رَّبِّ','زِدْنِى عِلْمًا'],en:q.en,z:END-.36,y:4.5,ey:2.12,w:1.78,h:1.6,ew:3.7,es:.25,col:'#ffdc92',ecol:'#4a120d',from:24,till:2}));
inst(new T.PlaneGeometry(.62,6.35),std(Mu.strip()),crossZ.flatMap(z=>[M(4.46,4.49,z+zf),M(-4.46,4.49,z+zf)]));
{const t=redInlay.clone();t.repeat.set(12,.9);inst(new T.PlaneGeometry(9.5,.7),std(t),crossZ.map(z=>M(0,8.02,z+zf)))}
await breathe();if(!wanted())return;
// Marble dado, glazed tile panels, cornice.
const dadoM=std(Mu.dado(),{roughness:.35});inst(new T.PlaneGeometry(1.5,1.07),dadoM,crossZ.flatMap(z=>[M(4.62,.66,z+zf),M(-4.62,.66,z+zf)]));
sideFaces(new T.PlaneGeometry(.68,2.53),std(Mu.tile(),{roughness:.22}),[-3.2,3.2],3.1);sideFaces(new T.PlaneGeometry(.9,.64),dadoM,[-3.14,3.14],.5);
mesh(mergeGeometries([-1,1].flatMap(x=>[[8.62,.16,.3],[8.8,.12,.44],[7.05,.08,.1]].map(([y,h,d])=>new T.BoxGeometry(d,h,LEN).translate(x*(CW/2-d/2),y,MID)))),marble,0,0,0);
await breathe();if(!wanted())return;
// Everything so far is the building itself; the marble of the ayat stands a little in front of it.
const shell=new Set(S.children.filter(o=>o.isMesh&&!slabs.some(s=>s[0]===o)));
const garden=Mu.garden(S,still,lite);
const matte=root=>root.traverse(o=>{if(!o.isMesh)return;const w=shell.has(o)?'shell':o.userData.out?'outside':'';o.material=Array.isArray(o.material)?o.material.map(m=>baked(m,w)):baked(o.material,w,o.isInstancedMesh?o.instanceColor?2:1:'');if(root!==S){o.updateMatrix();o.matrixAutoUpdate=false}});
{const now=[...S.children];now.forEach(matte);begin(now)}

await breathe();if(!wanted())return;
const before=S.children.length;
// End window: pierced stone screen with the sun behind it.
const jaali=canvas(1024,1024,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);const n=8,c=w/n;g.fillStyle='#000';for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){star(g,i*c,j*c,c*.44);g.fill();star(g,(i+.5)*c,(j+.5)*c,c*.2);g.fill()}});jaali.colorSpace=T.NoColorSpace;
const glow=canvas(512,512,(g,w)=>{const s=g.createRadialGradient(w/2,w*.55,10,w/2,w*.55,w*.6);s.addColorStop(0,'#fff3d6');s.addColorStop(.25,'#ffc777');s.addColorStop(.65,'#e8743c');s.addColorStop(1,'#6a2a20');g.fillStyle=s;g.fillRect(0,0,w,w)});
const sunM=new T.MeshBasicMaterial({map:glow,fog:false});sunM.color.setScalar(1.7);mesh(new T.PlaneGeometry(CW,CH),sunM,0,CH/2,END-1.2);
const scr=new T.MeshStandardMaterial({color:0x4a2015,roughness:.9,fog:false,alphaTest:.5});
jaali.wrapS=jaali.wrapT=T.RepeatWrapping;jaali.repeat.set(1.3,1.09);scr.alphaMap=jaali;
mesh(new T.PlaneGeometry(CW,CH),scr,0,CH/2,END-.5);
const rd=Mu.roundel(),pl=Mu.blank(4.3,1);slabs.push([mesh(new T.PlaneGeometry(4.3,1),new T.MeshStandardMaterial({map:pl,emissive:0xffffff,emissiveMap:pl,emissiveIntensity:.42,fog:false}),0,2.12,END-.38),END,24,.42]);mesh(new T.CircleGeometry(1.55,32),new T.MeshStandardMaterial({map:rd,emissive:0xffffff,emissiveMap:rd,emissiveIntensity:.42,roughness:.4,fog:false}),0,4.5,END-.4);mesh(shape('end ring',()=>new T.TorusGeometry(1.58,.07,10,48).translate(0,4.5,0),seenOnWalk),new T.MeshStandardMaterial({color:0xd09a45,metalness:.5,roughness:.35,emissive:0x4a2a08,fog:false}),0,0,END-.4);

await breathe();if(!wanted())return;
const ends=S.children.slice(before);
// Polished floor.
const floor=new Reflector(new T.PlaneGeometry(CW,LEN),{textureWidth:512,textureHeight:512,multisample:2,clipBias:.002,shader:{name:'floor',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},bk:{value:null}},
vertexShader:`uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:WALL+`uniform sampler2D tDiffuse;varying vec4 u;varying vec3 w;
float sq(vec2 p,float r){return max(abs(p.x),abs(p.y))-r;}
void main(){vec2 p=mod(w.xz+vec2(0.,0.),2.)-1.;float c=.70710678;vec2 q=mat2(c,-c,c,c)*p;float s=min(sq(p,.52),sq(q,.52));float aa=max(fwidth(s),.004);
float inlay=1.-smoothstep(.018,.018+aa*1.5,abs(s));float cen=1.-smoothstep(0.,aa*1.5,s+.2);vec2 e=1.-abs(p);float grid=1.-smoothstep(.012,.012+aa*1.5,min(e.x,e.y));
float far=length(w-cameraPosition);float fine=1.-smoothstep(14.,40.,far);
vec2 uv=u.xy/u.w;vec3 r=vec3(0.);float b=.0011;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)r+=texture2D(tDiffuse,uv+vec2(float(i)*1.6+float(j)*.5,float(j)*3.6+float(i)*.7)*b).rgb;r/=9.;
#ifdef SCREEN
r=r*r*(r*.3+.7);
#endif
vec3 V=normalize(cameraPosition-w);float fr=.3+.6*pow(1.-V.y,3.);vec3 base=mix(vec3(.018,.034,.042),vec3(.16,.06,.035),cen*fine);base=mix(base,vec3(.30,.25,.19),max(inlay,grid*.5)*fine);
base*=.5+.6*bl(vec2(0.,0.),vec2(w.x/11.+.5,mod(w.z+2.,8.)/8.));r=min(r,vec3(2.))*fr*(1.-inlay*.35*fine);float dim=smoothstep(30.,95.,far)*.6;
#ifdef SCREEN
gl_FragColor=vec4(mix(base,vec3(.0033,.0137,.0222),dim),1.);
#include <tonemapping_fragment>
gl_FragColor.rgb+=r*(1.-dim);
#else
gl_FragColor=vec4(mix(base+r,vec3(.0033,.0137,.0222),dim),1.);
#include <tonemapping_fragment>
#endif
#include <colorspace_fragment>
}`}});
floor.material.uniforms.bk=wallMap;
// Phones: the mirror holds the finished picture, exactly as the screen does. Every surface then uses one shader for both,
// instead of changing over twice in each frame, and the mirror takes half the memory.
if(lite){const m=floor.getRenderTarget();m.isXRRenderTarget=true;Object.assign(m.texture,{type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'});floor.material.defines={SCREEN:''}}
floor.rotation.x=-Math.PI/2;floor.position.set(0,0,MID);S.add(floor);begin([floor]);
// While the visitor stands still the reflection is kept, like a baked one. A computer refreshes it now and then; a phone
// takes one last clean picture and holds it, unless something in the hall has changed ("stale").
// A phone mirrors pictures of the hall (see mirror.js), which is light enough for every frame of a walk. The slowest phones refresh it every second frame.
let shownOnce=false,rest=0,turn=0,stale=true,glass0=null,drawn=false;const mirrorNow=floor.onBeforeRender;floor.onBeforeRender=(r,s,c)=>{
  // The very first picture goes out without its reflection: the hall is still fully see-through then, and opens sooner.
  if(!shownOnce){shownOnce=true;return}
  if(lite?stale||rest===1||!rest&&(lv||turn++%2===0):rest%6===0){stale=false;if(glass0&&!drawn){glass0.place(c);mirrorNow(r,glass0.scene,c)}else mirrorNow(r,s,c)}};

const lampM=new T.MeshBasicMaterial({color:new T.Color(0xffb560).multiplyScalar(2.4)}),brass=new T.MeshStandardMaterial({color:0x6b4a22,metalness:.7,roughness:.4});
// Twelve lamps, two shapes: the chain, cap and ring as one, and the glass.
const lampZ=[-94,-86,-78,-70,-62,-54,-46,-38,-30,-22,-14,-6],lampAt=lampZ.map(z=>M(0,CH,z));
// They hang far above, so a chain two points thick needs six sides, and their tops and backs are never seen, even as they swing.
const below=(n,p)=>{p.y+=CH;return[-.04,0,.04].some(a=>seenOnWalk(new T.Vector3(n.x-a*n.y,n.y+a*n.x,n.z),p))};
const lampSet=[inst(shape('lamp',()=>mergeGeometries([new T.CylinderGeometry(.012,.012,2.1,6,1,true).translate(0,-1.05,0),new T.ConeGeometry(.24,.22,8).translate(0,-2.02,0),new T.TorusGeometry(.22,.02,6,16).rotateX(Math.PI/2).translate(0,-2.3,0)]),below),brass,lampAt),inst(shape('lamp glass',()=>new T.OctahedronGeometry(.2,1).translate(0,-2.3,0),below),lampM,lampAt)];
const swing=t=>{lampZ.forEach((z,i)=>{const m=lampAt[i].makeRotationZ(Math.sin(t*.7+(11-i)*1.3)*.018).setPosition(0,CH,z);for(const o of lampSet)o.setMatrixAt(i,m)});for(const o of lampSet)o.instanceMatrix.needsUpdate=true};
await breathe();if(!wanted())return;
// Name, standing on the floor. The words part as you walk in.
const NL=lite?8:16;
function word(txt){const g=new T.Group();let w=0;const t=canvas(1400,460,(x,W,H)=>{x.font='600 330px Geologica,sans-serif';x.letterSpacing='-10px';w=x.measureText(txt).width;x.fillStyle='#fff';x.textBaseline='alphabetic';x.fillText(txt,20,330)});
  const geo=new T.PlaneGeometry(1400/200,460/200);geo.translate(700/200,(330-230)/200,0);
  const back=new T.MeshStandardMaterial({color:0x7d3524,roughness:.6,alphaMap:t,alphaTest:.73,userData:{byAlpha:true}}),front=new T.MeshBasicMaterial({color:new T.Color(0xfff0dc).multiplyScalar(1.05),map:t,alphaTest:.45,alphaToCoverage:lite,fog:false});baked(front);
  const layers=new T.InstancedMesh(geo,back,NL);for(let i=0;i<NL;i++)layers.setMatrixAt(i,M(0,0,-(i+1)*.288/NL));layers.frustumCulled=false;g.add(layers);mesh(geo,front,0,0,0,g).onBeforeRender=(r,q,c)=>front.color.set(0xfff0dc).multiplyScalar(c===cam?1.05:.3);g.w=(w+20)/200;S.add(g);return g}
const w1=word('TAYYAB'),w2=word('NASIR');

await breathe();if(!wanted())return;
// Exhibits.
const plinth=(x,z,w,d,far)=>{const g=new T.Group();g.position.set(x,0,z);if(!far)S.add(g);mesh(Mu.box(w,.42,d,3,.04),marble,0,.21,0,g);mesh(new T.BoxGeometry(w-.24,.05,d-.24),new T.MeshStandardMaterial({color:0x5b2b22,roughness:.7}),0,.44,0,g);return g};
const XN=plinth(1.75,-14,4,1.7),X0=plinth(-1.75,-30,4.4,1.3),X1=plinth(1.75,-46,3.7,1.7,1),X2=plinth(-1.75,-62,3.7,1.7,1),X3=plinth(1.85,-78,2.9,1.2,1);
XN.rotation.y=-.24;X0.rotation.y=.26;X1.rotation.y=-.3;X2.rotation.y=.3;X3.rotation.y=-.26;
// The stops that cannot be seen from the entrance are built after the hall is open (see "later", below).
// Until then these do nothing.
let queue=()=>{},paint=()=>{},ring=null,ringM=null;
const dark=new T.MeshStandardMaterial({color:0x14252c,roughness:.35,metalness:.5});
// Tayyab Chat: one message, three devices.
const lines=['Class starts at 9','On my way','Salaam everyone','Deployed. Check it now','Chai after the lab?'];let log=[2,1,4,0],pulse=0;
// Phones are modelled properly: metal band, black glass, rounded screen, camera cut-out, side buttons.
const rr=(w,h,r)=>{const p=new T.Shape(),x=w/2,y=h/2;p.moveTo(-x+r,-y);p.lineTo(x-r,-y);p.absarc(x-r,-y+r,r,-Math.PI/2,0);p.lineTo(x,y-r);p.absarc(x-r,y-r,r,0,Math.PI/2);p.lineTo(-x+r,y);p.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);p.lineTo(-x,-y+r);p.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return p};
const body=(w,h,r)=>shape('body'+[w,h,r],()=>new T.ExtrudeGeometry(rr(w,h,r),{depth:.04,bevelEnabled:true,bevelSize:.01,bevelThickness:.012,bevelSegments:1,curveSegments:6}),front);
const plate=(w,h,r)=>{const g=new T.ShapeGeometry(rr(w,h,r),10),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);return g};
const gilt=new T.MeshStandardMaterial({color:0xd09a45,metalness:.55,roughness:.32,emissive:0x3a2208}),pane=new T.MeshBasicMaterial({color:0x040607});
document.getElementById('msg').onclick=()=>{log.push((log.at(-1)+1)%lines.length);if(log.length>5)log.shift();pulse=1;paint()};
const eduStop=async()=>{
// EduStream: uploads queue in glass, three workers drain it.
const glass=new T.MeshPhysicalMaterial({color:0x9fd0d8,transparent:true,opacity:.13,roughness:.08,depthWrite:false,side:T.DoubleSide});
mesh(new T.BoxGeometry(2.1,1.15,.86),glass,-.62,1.32,0,X1);const eg=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2.1,1.15,.86)),new T.LineBasicMaterial({color:0xcfeef0,transparent:true,opacity:.75}));eg.position.set(-.62,1.32,0);X1.add(eg);
[-1.5,.26].forEach(x=>[-.3,.3].forEach(z=>mesh(new T.CylinderGeometry(.025,.025,.3,16),brass,x,.6,z,X1)));
const led=[];
for(let i=0;i<3;i++){mesh(Mu.box(.72,.46,.86,3,.05),dark,1.25,.74+i*.56,0,X1);const m=new T.MeshBasicMaterial({color:0x2f6f6f});mesh(new T.PlaneGeometry(.42,.035),m,1.25,.8+i*.56,.432,X1);led.push(m)}
await pause();
const NQ=150,cubes=new T.InstancedMesh(Mu.box(.15,.15,.15,1,.025),new T.MeshBasicMaterial({map:canvas(128,128,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.fillStyle='#4a1d08';g.beginPath();g.moveTo(46,34);g.lineTo(96,64);g.lineTo(46,94);g.fill()})}),NQ);cubes.frustumCulled=false;X1.add(cubes);cubes.setColorAt(0,new T.Color());alive(cubes);
const cA=new T.Color(0xffa445).multiplyScalar(1.02),cB=new T.Color(0x57e0c4).multiplyScalar(1.25),dm=new T.Object3D();let jobs=[],work=[0,0,0],pend=0,drip=0,lull=0,waiting=-1;
const slot=i=>{const col=Math.floor(i/15),r=i%15;return[.3-col*.2,.86+Math.floor(r/3)*.2,((r%3)-1)*.24]};
for(let i=0;i<14;i++){const[a,b,c]=slot(i);jobs.push({x:a,y:b,z:c,s:0})}
// While the visitor is here, a class uploads together: 60 videos land at once, wait in the queue,
// and the three workers clear them. After a short rest the next class arrives.
queue=(dt,near)=>{drip+=dt;const left=jobs.reduce((a,j)=>a+(j.s===0),0)+pend;if(drip>.16&&left<14){drip=0;pend++}
  if(!near)lull=1.2;else if(left<=15&&(lull-=dt)<=0){lull=3.5;pend+=60}
  const now=jobs.reduce((a,j)=>a+(j.s===0),0);if(now!==waiting){waiting=now;tally(now)}
  if(pend>0&&jobs.length<NQ-2){const n=Math.min(pend,Math.ceil(dt*45));pend-=n;for(let i=0;i<n;i++)jobs.push({x:-1.7-Math.random()*1.4,y:2.2+Math.random()*1.6,z:(Math.random()-.5)*.8,s:0})}
  let q=0;work=work.map(w=>w-dt);const k=1-Math.exp(-dt*6);
  for(const j of jobs){if(j.s===0){const w=work.findIndex(v=>v<=0);if(q===0&&w>=0&&j.x>.05){j.s=1;j.w=w;j.t=.4;work[w]=.42}else{const[a,b,c]=slot(q++);j.x+=(a-j.x)*k;j.y+=(b-j.y)*k;j.z+=(c-j.z)*k}}
    else if(j.s===1){j.t-=dt;j.x+=(1.25-j.x)*k*1.6;j.y+=(.74+j.w*.56-j.y)*k*2;j.z+=(0-j.z)*k;if(j.t<=0){j.s=2;j.t=0;j.x=1.66}}
    else{j.t+=dt;j.x+=dt*.9;j.y+=dt*(.25+j.t*.9)}}
  jobs=jobs.filter(j=>j.s<2||j.t<.75);led.forEach((m,i)=>m.color.set(work[i]>0?0x8fffe6:0x2f6f6f));
  cubes.count=Math.min(NQ,jobs.length);for(let i=0;i<cubes.count;i++){const j=jobs[i];dm.position.set(j.x,j.y,j.z);dm.scale.setScalar(j.s===2?Math.max(.01,1-j.t/.75):1);dm.updateMatrix();cubes.setMatrixAt(i,dm.matrix);cubes.setColorAt(i,j.s===2?cB:cA)}
  cubes.instanceMatrix.needsUpdate=true;cubes.instanceColor.needsUpdate=true}
await pause();
const sign=(x,w)=>{const c=document.createElement('canvas');c.width=w*600;c.height=144;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;mesh(new T.PlaneGeometry(w,.24),new T.MeshBasicMaterial({map:t,transparent:true}),x,.21,.853,X1);return txt=>{const g=c.getContext('2d');g.clearRect(0,0,c.width,144);g.font='600 92px Geologica,sans-serif';g.textAlign='center';g.fillStyle='#5a2316';g.fillText(txt,c.width/2,104);t.needsUpdate=true}};
const qs=sign(-.62,2);sign(1.25,.95)('EC2');function tally(n){qs('Queue: '+n+' waiting')}
await pause();
// EduStream: the real app, above its queue.
{const w=1.9,h=w*726/1109,y=2.12+h/2,g=new T.Group();g.position.set(-.1,0,-.62);X1.add(g);mesh(Mu.box(w+.12,h+.12,.07,3,.03),dark,0,y,0,g);mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:EDmap,color:new T.Color().setScalar(.8)}),0,y,.037,g);for(const x of[-.7,.7])mesh(new T.CylinderGeometry(.028,.028,1.7,12),gilt,x,1.3,-.02,g)}
};
const chatStop=async()=>{
const devs=[['Web',2.1,1.3,-.62,1.26],['iPhone',.62,1.27,.82,1.067],['Android',.62,1.29,1.42,1.074]].map(([n,w,h,x,y],i)=>{const g=new T.Group();g.position.set(x,y,i?.08:-.1);g.rotation.order='YXZ';g.rotation.y=[.1,.02,-.12][i];X2.add(g);if(i)g.scale.setScalar(.68);
  const c=document.createElement('canvas'),k=i?620:400,b=i?.045:.07;c.width=Math.round((w-b)*k);c.height=Math.round((h-b)*k);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;const sm=new T.MeshBasicMaterial({map:t});
  if(!i){mesh(Mu.box(w,h,.07,4,.035),dark,0,0,0,g);alive(mesh(new T.PlaneGeometry(w-b,h-b),sm,0,0,.037,g),1);mesh(new T.CylinderGeometry(.045,.06,.2,16),dark,0,-h/2-.06,-.02,g);mesh(Mu.box(.6,.03,.3,3,.014),dark,0,-h/2-.125,0,g);return{c,t,n,i}}
  const r=i===1?.105:.06,band=new T.MeshStandardMaterial(i===1?{color:0xb9ab98,metalness:.5,roughness:.35,emissive:0x2a241c}:{color:0x5f7d72,metalness:.5,roughness:.35,emissive:0x12201b});
  g.rotation.x=-.17;mesh(body(w-.02,h-.02,r-.01),band,0,0,-.03,g);
  mesh(plate(w-.016,h-.016,r-.008),pane,0,0,.0235,g);alive(mesh(plate(w-b,h-b,r-.022),sm,0,0,.0245,g),1);
  if(i===1)mesh(plate(.17,.046,.023),pane,0,h/2-.075,.0255,g);else mesh(new T.CircleGeometry(.019,20),pane,0,h/2-.066,.0255,g);
  for(const[X,Y,L]of i===1?[[1,.2,.17],[-1,.3,.09],[-1,.17,.09]]:[[1,.1,.1],[1,.28,.19]])mesh(Mu.box(.014,L,.022,2,.006),band,X*(w/2+.004),Y,-.01,g);
  // Holder: a brass ledge and back plate on a stem, standing on a round marble foot.
  const lo=-h/2-.018;mesh(Mu.box(.34,.024,.12,3,.011),gilt,0,lo,.0,g);for(const X of[-.12,.12])mesh(Mu.box(.05,.06,.02,3,.009),gilt,X,lo+.02,.052,g);mesh(Mu.box(.2,.62,.022,3,.01),gilt,0,-h/2+.29,-.056,g);
  const st=new T.Group();st.position.set(x,.465,.08);st.rotation.y=g.rotation.y;st.scale.set(.78,1,.78);X2.add(st);mesh(new T.CylinderGeometry(.27,.29,.045,40),marble,0,.0225,0,st);mesh(new T.TorusGeometry(.275,.011,8,48),gilt,0,.045,0,st).rotation.x=Math.PI/2;
  mesh(new T.CylinderGeometry(.026,.034,.15,16),gilt,0,.11,.06,st);mesh(new T.CylinderGeometry(.05,.07,.025,20),gilt,0,.055,.06,st);return{c,t,n,i}});
// Large letters: these screens are small in the hall, above all on a phone.
paint=()=>{for(const{c,t,n,i}of devs){const g=c.getContext('2d'),W=c.width,H=c.height,q=i?1.75:1.65,L0=i?0:214;g.fillStyle='#0f3440';g.fillRect(0,0,W,H);const top=i?168:70;g.fillStyle='#14485a';g.fillRect(0,0,W,top);if(i){g.fillStyle='#f7efe3';g.font='600 21px Geologica';g.textAlign='left';g.fillText('9:41',34,54);g.fillRect(W-62,40,28,14)}
  const hy=i?122:36;g.fillStyle='#ffbe73';g.beginPath();g.arc(i?52:38,hy,i?25:18,0,7);g.fill();g.fillStyle='#1d0f08';g.textAlign='center';g.font=`650 ${i?26:20}px Geologica`;g.fillText('T',i?52:38,hy+(i?9:7));g.textAlign='left';g.fillStyle='#f7efe3';g.font=`600 ${i?46:36}px Geologica`;g.fillText(n,i?92:68,hy+(i?16:13));
  if(i){g.globalAlpha=.7;g.beginPath();g.roundRect(W/2-58,H-19,116,6,3);g.fill();g.globalAlpha=1}
  if(!i){g.fillStyle='#0b2832';g.fillRect(0,top,L0,H);for(let k=0;k<5;k++){const Y=top+44+k*76;if(!k){g.fillStyle='#14485a';g.fillRect(0,Y-38,L0,76)}g.fillStyle=['#ffbe73','#57b3a6','#c97b62','#8fa9c9','#d8b65e'][k];g.beginPath();g.arc(42,Y,20,0,7);g.fill();g.fillStyle='rgba(247,239,227,.55)';g.beginPath();g.roundRect(76,Y-13,[96,74,108,84,92][k],9,4);g.fill();g.fillStyle='rgba(247,239,227,.25)';g.beginPath();g.roundRect(76,Y+6,[112,98,80,106,70][k],7,3);g.fill()}}let y=H-(i?48:20);const fs=30*q,lh=38*q;for(let m=log.length-1;m>=0;m--){const s=lines[log[m]];g.font=`450 ${fs}px Geologica`;const L=[''];for(const w of s.split(' ')){const z=(L.at(-1)+' '+w).trim();g.measureText(z).width>W-L0-92?L.push(w):L[L.length-1]=z}const h=L.length*lh+26,bw=Math.max(...L.map(l=>g.measureText(l).width))+40,last=m===log.length-1;if(y-h<top+12)break;g.fillStyle=last?'#ffbe73':'#27606c';g.beginPath();g.roundRect(L0+22,y-h,bw,h,22);g.fill();g.fillStyle=last?'#1d0f08':'#f7efe3';L.forEach((l,k)=>g.fillText(l,L0+42,y-h+12+fs*.98+k*lh));y-=h+14}t.needsUpdate=true}}
paint();const ringM0=new T.MeshBasicMaterial({color:new T.Color(0xffb560).multiplyScalar(1.8),transparent:true,opacity:0,depthWrite:false}),ring0=mesh(new T.RingGeometry(.97,1,64),ringM0,0,.49,.2,X2);ring0.rotation.x=-Math.PI/2;ring=ring0;ringM=ringM0;
};
await breathe();if(!wanted())return;
// Framed photographs with garlands.
const small=[],load=early=>{const t=new T.Texture();t.colorSpace=T.SRGBColorSpace;t.anisotropy=lite?4:16;if(early)small.push(early.then(i=>{Object.assign(t,i);t.needsUpdate=true}).catch(()=>{}));return t},F0map=load(nearFirst[0]),F3map=load(),
  // The full photographs arrive after the hall is open; from the doorway the small one is sharp enough.
  // They are unpacked away from the main thread, so the walk does not wait for them.
  full=(map,u)=>fetch(u).then(r=>r.blob()).then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(im=>{map.dispose();map.flipY=false;map.image=im;map.needsUpdate=true;R.initTexture(map);stale=true}).catch(()=>{}),rnd=a=>(Math.random()-.5)*a;
function along(o,from,step,size,spread){const P=[];let c=0;for(let i=1;i<o.length;i++){const[a,b]=o[i-1],[x,y]=o[i],l=Math.hypot(x-a,y-b);for(c+=l;c>step;c-=step){const k=1-(c-step)/l,Y=b+(y-b)*k;if(Y>from)P.push([a+(x-a)*k+rnd(spread),Y+rnd(spread),.1+Math.random()*.08,size*(.75+Math.random()*.5)])}}return P}
const heap=(x,y,n,w,h,s)=>Array.from({length:n},()=>{const a=Math.random()*Math.PI,q=Math.sqrt(Math.random());return[x+Math.cos(a)*q*w,y+Math.sin(a)*q*h,.32+Math.random()*.22,s*(.75+Math.random()*.5)]});
X3.scale.setScalar(.9);
const F0=Mu.frame(X0,archPts,F0map,3.1,2.48,.46,'1st');Mu.bloom(X0,[...along(F0.outline,2.3,.085,.125,.1),...heap(-1.75,.5,30,.5,.62,.15),...heap(1.75,.5,30,.5,.62,.15),...Array.from({length:22},(_,i)=>[-1.25+i*.12,.52+rnd(.06),.5,.1])]);
const portraitStop=async()=>{const F3=Mu.frame(X3,archPts,F3map,1.8,2.4,.46);Mu.bloom(X3,[...heap(-1.12,.5,22,.36,.5,.13),...heap(1.12,.5,22,.36,.5,.13)])};
// Nure Asmir: the client's shop on a large framed screen, and on a phone that scrolls through the page by itself.
const NDmap=load(nearFirst[1]),EDmap=load(),NPmap=load(),shop=(()=>{const lit=m=>new T.MeshBasicMaterial({map:m,color:new T.Color().setScalar(.8)}),w=2.72,h=w*842/1360,y=.5+.17+h/2,g=new T.Group();g.position.set(-.42,0,-.22);XN.add(g);
  mesh(Mu.box(w+.2,h+.2,.09,3,.03),gilt,0,y,-.02,g);mesh(Mu.box(w+.1,h+.1,.05,3,.02),dark,0,y,.012,g);mesh(new T.PlaneGeometry(w,h),lit(NDmap),0,y,.0385,g);
  for(const x of[-.85,.85]){mesh(Mu.box(.1,.2,.09,3,.02),gilt,x,.55,-.02,g);mesh(Mu.box(.3,.04,.46,3,.015),gilt,x,.485,-.02,g)}
  const pw=.52,ph=1.08,b=.04,q=new T.Group();q.position.set(1.33,1.06,.42);q.rotation.order='YXZ';q.rotation.set(-.12,-.12,0);XN.add(q);
  mesh(body(pw-.02,ph-.02,.08),new T.MeshStandardMaterial({color:0xb9ab98,metalness:.5,roughness:.35,emissive:0x2a241c}),0,0,-.03,q);
  mesh(plate(pw-.014,ph-.014,.08),pane,0,0,.0235,q);const scrn=mesh(plate(pw-b,ph-b,.066),lit(NPmap),0,0,.0245,q);mesh(plate(.13,.034,.017),pane,0,ph/2-.05,.0255,q);
  mesh(Mu.box(.3,.024,.12,3,.011),gilt,0,-ph/2-.016,0,q);mesh(Mu.box(.16,.5,.022,3,.01),gilt,0,-ph/2+.24,-.056,q);
  const st=new T.Group();st.position.set(1.33,.465,.42);XN.add(st);mesh(new T.CylinderGeometry(.21,.225,.04,40),marble,0,.02,0,st);mesh(new T.TorusGeometry(.214,.009,8,48),gilt,0,.04,0,st).rotation.x=Math.PI/2;
  // The page is long: only one screenful shows, moving down in steps with a rest at each, then back to the top.
  const see=(ph-b)/(pw-b)*512/3085,stop=[0,.3,.62,1,1];NPmap.repeat.y=see;NPmap.matrixAutoUpdate=true;
  return t=>{const c=t/3.6%(stop.length),i=Math.floor(c),a=stop[i],z=stop[(i+1)%stop.length],k=Math.min(1,Math.max(0,(c-i-.55)/.45));NPmap.offset.y=(1-see)*(1-(a+(z-a)*ease(k)))}})();
// Roses at the feet of the shop.
Mu.bloom(XN,[...heap(-1.86,.5,16,.2,.3,.12),...heap(1.88,.5,12,.16,.24,.11)]);
await breathe();if(!wanted())return;
// Petals on the floor.
const petals=Mu.petals(S,430);
// What the floor shows on a phone: pictures of the hall and its exhibits, and live petals, name, queue and chat screens.
const standing={XN:[XN,4,1.7,-.1],X0:[X0,4.4,1.3,0],X1:[X1,3.7,1.7,-.3],X2:[X2,3.7,1.7,-.18],X3:[X3,2.9,1.2,0]},hidden=[];
if(lite){glass0=mirrorHall({picture,exposure:R.toneMappingExposure,crossZ,bays,lampZ,slabZ:slabs.filter(s=>s[1]!==END).map(s=>s[1]),END,CW,CH,groups:standing});glass0.scene.fog=S.fog;glass0.live(petals.mesh);for(const w of[w1,w2])glass0.live(w.children[1]);begin([glass0.scene])}
// Mirrors a part live. Its picture leaves it out, unless it lies flat in front of its own picture.
const alive=(o,shown)=>{if(!shown)hidden.push(o);glass0?.live(o)};

// Dust in the lamplight.
const DN=420,dp=new Float32Array(DN*3);for(let i=0;i<DN;i++){dp[i*3]=(Math.random()-.5)*10;dp[i*3+1]=Math.random()*7;dp[i*3+2]=10-Math.random()*100}
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));const dot=canvas(32,32,g=>{const s=g.createRadialGradient(16,16,0,16,16,16);s.addColorStop(0,'#fff');s.addColorStop(1,'transparent');g.fillStyle=s;g.fillRect(0,0,32,32)});
const dust=new T.Points(dg,new T.PointsMaterial({map:dot,color:0xffc98a,size:.045,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,fog:false}));S.add(dust);

await breathe();if(!wanted())return;
// On phones the glow around the lamps and the end window is a soft light picture instead of an effect.
if(lite){scr.alphaToCoverage=true;const add=(size,k,pts)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));const o=new T.Points(g,new T.PointsMaterial({map:halo,color:new T.Color(0xffa452).multiplyScalar(k),size,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));o.frustumCulled=false;o.layers.set(1);S.add(o)};
  const halo=canvas(128,128,g=>{const s=g.createRadialGradient(64,64,0,64,64,64);for(const[a,b]of[[0,1],[.12,.55],[.3,.2],[.6,.05],[1,0]])s.addColorStop(a,`rgba(255,255,255,${b})`);g.fillStyle=s;g.fillRect(0,0,128,128)});add(2.6,.42,lampZ.flatMap(z=>[0,CH-2.3,z+.25]));cam.layers.enable(1);
  // Birds, fountains, leaves and the far garden are too small to see in the floor.
}
const faint=root=>{if(lite)root.traverse(o=>{if(o.userData.far)o.layers.set(1)})};faint(S);
// Post.
comp=lite?null:new EffectComposer(R,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:2}));const bloom=lite?null:new UnrealBloomPass(new T.Vector2(4,4),.42,.6,.95);// The glow is soft, so it is worked out at a little over half size.
if(!lite){comp.addPass(new RenderPass(S,cam));const f=bloom.setSize.bind(bloom);bloom.setSize=(w,h)=>f(w*.55,h*.55);comp.addPass(bloom);comp.addPass(new OutputPass())}
// Every surface gets its baked light. Parts that never move also keep their place in the hall instead of working it out again.
matte(S);
await breathe();if(!wanted())return;
// Still parts of an exhibit that share a material become one shape, so each is drawn in a single go.
// Faces that point away from the whole walk, or stand flat on the plinth, are left out.
const fuse=root=>{root.updateMatrixWorld(true);const n0=new T.Vector3(),p0=new T.Vector3(),seen=(n,p)=>!(n.y<-.99&&p.y>.01&&p.y<.47)&&seenOnWalk(n0.copy(n).transformDirection(root.matrixWorld),p0.copy(p).applyMatrix4(root.matrixWorld),3);const back=root.matrixWorld.clone().invert(),by=new Map();root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&!o.material.transparent&&Object.keys(o.geometry.attributes).sort().join()==='normal,position,uv')by.set(o.material,[...(by.get(o.material)||[]),o])});
  for(const[m,os]of by){if(os.length<2)continue;root.add(new T.Mesh(cut(mergeGeometries(os.map(o=>(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(back.clone().multiply(o.matrixWorld)))),seen),m));os.forEach(o=>o.removeFromParent())}};
for(const X of[X0,XN])fuse(X);
await breathe();if(!wanted())return;
// Prepare every shader in view before showing anything, so neither the opening nor the walk stutters.
const post=new T.Scene();if(bloom)for(const m of[bloom.materialHighPassFilter,...bloom.separableBlurMaterials,bloom.compositeMaterial,bloom.blendMaterial,bloom.basic])post.add(new T.Mesh(new T.PlaneGeometry(),m));
const shaders=(root,...more)=>{R.setRenderTarget(comp?comp.readBuffer:null);const w=[root,...more].map(o=>R.compileAsync(o,cam,S));R.setRenderTarget(null);R.getContext().flush();return Promise.all(w)};
// The graphics card works on them while the camera, the pictures and the text are made ready.
const compiling=shaders(S,...(comp?[post]:[]),...(glass0?[glass0.scene]:[]));compiling.catch(()=>{});
// Camera stops: position z, x, look-at x/y.
const stops=()=>port?[[11.6,0,0,2.35],[-4.7,1.2,1,2.55],[-20.7,-1.2,-1.15,2.55],[-36.7,1.2,1.2,2.55],[-52.7,-1.2,-1,2.55],[-68.7,1.2,1,2.5],[-83,0,0,2.6]]:[[12.8,0,0,1.95],[-4.7,-.3,.5,2.2],[-20.7,.3,-.5,2.2],[-36.7,-.3,.5,2.2],[-52.7,.3,-.5,2.2],[-68.7,-.3,.2,2.2],[-86.5,.3,-2.5,2.9]];
// Each description sits below the ayah of its stop. The lower edge of the ayah's panel is worked
// out for this screen, and the text (with its dark backing) shrinks until it stays clear of it.
const N=texts.length-1,probe=new T.PerspectiveCamera(),pt=new T.Vector3();
function fitText(el,i){if(!i)return;const st=stops(),[z,x,lx,ly]=st[i];probe.copy(cam);probe.position.set(x,1.72,z);probe.lookAt(lx,ly,z-7);probe.updateMatrixWorld();
  const at=i<N?Q[i].at+.2:END-.36,low=i<N?LY-LH/2-.05:1.6,hw=i<N?LW/2:2.2,ys=[-hw,hw].map(X=>{pt.set(X,low,at).project(probe);return(1-pt.y)/2*H}),line=i===N&&!port?H*.12:Math.max(...ys),pad=parseFloat(getComputedStyle(el).bottom)||0,room=seen-pad-line-18;
  // Upright phones: the text also gives way a little to keep the exhibit's stand in view.
  let foot=0;if(port&&i<N){const X=[0,XN,X0,X1,X2,X3][i].position;pt.set(X.x,.3,X.z+.6).project(probe);foot=H-pad-(1-pt.y)/2*H-(H-seen)}
  let k=1;el.style.setProperty('--k',k);while(k>.66&&el.offsetHeight>room||foot&&k>.89&&el.offsetHeight>foot)el.style.setProperty('--k',k=+(k-.03).toFixed(2));el.style.setProperty('--up',Math.round(Math.max(0,Math.min(port?0:H*.2,seen-pad-el.offsetHeight-line-4)))+'px')}
const fit=()=>texts.forEach(fitText);
// Phones: the picture is as tall as the screen without the address bar, so the bar sliding away changes nothing.
// "seen" is the shortest view so far; text is fitted to that, so it never meets an ayah.
let ready=false;function size(){measure();seen=lite?Math.min(seen||1e5,innerHeight):H;port=W/H<.8;X0.position.x=port?-1.8:-2.6;X0.scale.setScalar(port?.76:.8);XN.position.x=port?1.42:2.12;XN.scale.setScalar(port?.86:1.06);X2.position.x=port?-1.42:-2;X2.scale.setScalar(port?.88:1.12);res();stale=true;cam.aspect=W/H;cam.fov=port?58:42;port?cam.setViewOffset(W,H,0,H*.2,W,H):cam.clearViewOffset();cam.updateProjectionMatrix();words.size(W,H);if(ready)fit()}
size();

let walk=null,lin=0,test;
const ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
let p=0,pv=0,mx=0,my=0,sx=0,sy=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/W-.5;my=e.clientY/H-.5}});
const target=()=>{let y=scrollY,i=0;while(i<secs.length-2&&y>=secs[i+1].offsetTop)i++;const a=secs[i].offsetTop,b=i+1===secs.length-1?document.documentElement.scrollHeight-innerHeight:secs[i+1].offsetTop;return Math.min(N,i+Math.max(0,y-a)/Math.max(1,b-a))};
// In-page links land exactly on a stop.
const hold=f=>Math.min(1,Math.max(0,(f-.04)/.92));
function frame(dt,t){
  // A button walk is one continuous curve from the present place and speed to rest at the next stop.
  if(walk&&!still&&dt){walk.s=(walk.s??0)+dt;const k=Math.min(1,walk.s/walk.d),D=walk.to-walk.from,V=walk.v*walk.d,a=10*D-6*V,b=8*V-15*D,c=6*D-3*V;p=Math.min(N,Math.max(0,walk.from+V*k+k*k*k*(a+k*(b+k*c))));pv=(V+k*k*(3*a+k*(4*b+k*5*c)))/walk.d;lin=Math.min(1,lin+dt*1.5);scrollTo(0,yOf(p));if(k===1){p=walk.to;pv=0;scrollTo(0,top(walk.to));walk=null}}
  else lin=Math.max(0,lin-dt*1.5);
  const q=target();
  // Critically damped spring: wheel notches blend into one glide with no overshoot.
  if(still||!dt){p=q;pv=0}else if(!walk){const w=4.2,x=p-q,k=Math.exp(-w*dt),j=(pv+w*x)*dt;p=q+(x+j)*k;pv=(pv-w*j)*k;if(Math.abs(p-q)<1e-5&&Math.abs(pv)<1e-5){p=q;pv=0}}const st=stops(),i=Math.min(N-1,Math.floor(p)),h=hold(p-i),e=mix(h*.3+ease(h)*.7,p-i,ease(lin)),A=st[i],B=st[i+1];
  sx+=(mx-sx)*Math.min(1,dt*3);sy+=(my-sy)*Math.min(1,dt*3);const z=mix(A[0],B[0],e),sway=still?0:1;
  const bob=Math.sin(e*Math.PI*6)*.025*Math.sin(e*Math.PI)*sway;cam.position.set(mix(A[1],B[1],e)*(1-Math.sin(e*Math.PI)*.8)+sx*.9*sway,1.72+bob-sy*.35*sway,z);cam.lookAt(mix(A[2],B[2],e)+sx*.5*sway,mix(A[3],B[3],e)+Math.sin(e*Math.PI)*(port?.2:.75),z-7);
  cam.updateMatrixWorld();ahead(cam);
  const o=ease(Math.min(1,p<1?hold(p)*1.9:1)),sc=port?.72:Math.min(.92,W/H*.56);w1.scale.setScalar(sc);w2.scale.setScalar(sc);const gap=.5,tot=w1.w+gap+w2.w,px=port?[-w1.w/2*sc,-w2.w/2*sc]:[-tot/2*sc,(-tot/2+w1.w+gap)*sc];
  w1.position.set(px[0]-o*7,port?1.38:.02,1);w2.position.set(px[1]+o*7,.02,1.001);w1.rotation.y=o*.7;w2.rotation.y=-o*.7;w1.visible=w2.visible=o<.995;
  for(const[o,at,from,g]of slabs){const k=ease(Math.min(1,Math.max(0,(from+.5-(z-at))/2.5)));o.material.color.lerpColors(shade,lit,k);o.material.emissiveIntensity=g*(.12+.88*k)}
  [X0,XN,X1,X2,X3].forEach(g=>g.visible=g.position.z<z+2&&g.position.z>z-58);
  Mu.roses(z);if(z>-22)shop(t);if(Math.abs(z+39)<16)queue(dt,Math.abs(p-3)<.3);pulse=Math.max(0,pulse-dt*.9);if(ring){ring.scale.setScalar(.2+(1-pulse)*1.9);ringM.opacity=pulse}
  if(!still){garden(t,cam);swing(t);dust.position.y=Math.sin(t*.14)*.35;dust.position.x=Math.sin(t*.1)*.4}
  petals(dt,t,cam,test??pv,mix(.1,-.03,Math.min(1,Math.max(0,p-N+1))));
  if(still)garden(0,cam);texts.forEach((el,i)=>{const d=Math.abs(p-i),a=Math.max(0,1-Math.max(0,d-.12)/.2);el.style.opacity=a;el.style.pointerEvents=a>.5?'auto':'none'});
  comp?comp.render():R.render(S,cam);words.draw(cam)}
// Next, Back, menu links and the arrow keys glide from stop to stop. Scrolling takes over at any moment.
const names=['Start','Nure Asmir','AUREX award','EduStream','Tayyab Chat','Experience','Contact'],nx=document.getElementById('next'),bk=document.getElementById('back');let shown=-1;
const top=i=>i>=N?document.documentElement.scrollHeight-innerHeight:secs[i].offsetTop,here=()=>walk?walk.to:Math.round(target());
const yOf=q=>{const i=Math.min(N-1,Math.floor(q));return top(i)+(q-i)*(top(i+1)-top(i))};
const go=(i,least=2.6)=>{i=Math.min(N,Math.max(0,i));if(still){scrollTo(0,top(i));return}const n=Math.abs(i-p);if(n<.002)return;
  // Arriving fast, the walk is shorter instead of running past the stop and coming back.
  const on=pv*(i-p)>0,d=Math.min(11,least+n*2.2),t=on?Math.max(.7,Math.min(d,2.4*n/Math.abs(pv))):d;walk={to:i,from:p,s:null,v:on?Math.sign(pv)*Math.min(Math.abs(pv),2.4*n/t):pv,d:t}};
const signs=()=>{const i=here();if(i===shown)return;shown=i;const f=document.activeElement;nx.hidden=i===N;bk.hidden=i===0;nx.textContent=i===0?'Walk in':'Next: '+names[i+1];bk.setAttribute('aria-label',i?'Back to '+names[i-1]:'Back');if(f===nx&&nx.hidden)bk.focus();if(f===bk&&bk.hidden)nx.focus()};
nx.onclick=()=>go(here()+1);bk.onclick=()=>go(here()-1);
for(const e of['wheel','touchstart'])addEventListener(e,()=>{walk=null},{passive:true});
// The hall never comes to rest between two stops. When a scroll, a swipe or an interrupted walk ends part of the way,
// it carries on to the next stop in that direction. A very small movement goes back to where it began.
let home=0,held=false,moved=0;addEventListener('touchstart',()=>{held=true},{passive:true});
for(const e of['touchend','touchcancel'])addEventListener(e,ev=>{held=ev.touches.length>0;moved=performance.now()},{passive:true});
for(const e of['scroll','wheel'])addEventListener(e,()=>{moved=performance.now()},{passive:true});
let way=0,was=0;const settle=t=>{const q=target();if(Math.abs(q-was)>1e-4){way=Math.sign(q-was);was=q}if(walk)return;const n=Math.round(q);if(Math.abs(q-n)<.004){home=n;return}if(held||t-moved<170)return;go(Math.abs(q-home)<.06?home:way<0?Math.floor(q):Math.ceil(q),1.5)};
addEventListener('keydown',e=>{if(!wanted()||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];if(d){e.preventDefault();go(here()+d)}else if(['ArrowUp','ArrowDown','Home','End',' '].includes(e.key))walk=null});
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{if(!wanted())return;e.preventDefault();go({'#top':0,'#work':1,'#contact':N}[a.getAttribute('href')])}));
// Every section stays readable to screen readers. Tabbing to a link in another section walks there.
texts.forEach((el,i)=>el.addEventListener('focusin',()=>{if(wanted()&&i!==here())go(i)}));
// Turning a phone or resizing the window keeps the visitor at the same place in the hall.
let wide=innerWidth;addEventListener('resize',()=>{if(!wanted())return;if(lite&&innerWidth===wide&&gl.clientHeight===H){if(innerHeight<seen){seen=innerHeight;fit()}return}seen=0;size();if(innerWidth!==wide){wide=innerWidth;scrollTo(0,yOf(walk?walk.to:p));if(walk){p=walk.to;pv=0;walk=null}}});
// Resolution moves in small steps to the sharpest level that still walks smoothly here. A level that proved too heavy is not tried again.
let since=performance.now(),sum=0,last=0,slow=0,n=0,good=0,quiet=0,odd=false,stir=0;addEventListener('pointermove',()=>{stir=performance.now()},{passive:true});
function loop(t){if(!wanted())return;requestAnimationFrame(loop);
  // When the visitor stands still, only lamps, dust and sky move. Every second frame is enough, and saves battery.
  // A phone aims for 30 frames a second then, and never skips one when it is already slower than that.
  const calm=!walk&&Math.abs(pv)<.002&&Math.abs(target()-p)<.002&&!petals.stats.air&&pulse<=0&&Math.abs(p-3)>.3&&t-stir>1500&&t>4000;
  if(calm&&(lite?t-last<28:odd=!odd))return;
  rest=calm?rest+1:0;
  const d=t-last,dt=Math.min(.05,d/1000),settled=!walk&&Math.abs(pv)<.002&&Math.abs(target()-p)<.002&&!petals.stats.air;
  quiet=settled?quiet+d:0;const want=settled&&quiet>500&&t>4000;
  if(want!==sharp){sharp=want;n=slow=sum=0;const v=sharp?best:pace[lv];if(v!==dpr){dpr=v;res()}}
  else if(last&&!sharp&&document.visibilityState==='visible'&&t>2500&&t-since>2500&&d<(lite?1500:200)&&++n>8){sum+=d;if(d>long)slow++;if(n>=(lite?28:53)){
    if(slow>(lite?9:18)&&lv>0){ceil=lv=lite&&sum>1200?0:lv-1;good=0;dpr=pace[lv];memo(dpr);res()}else if(slow<3&&lv<ceil&&++good>=2){lv++;good=0;dpr=pace[lv];memo(dpr);res()}else if(slow>=3)good=0;
    n=slow=sum=0}}
  last=t;settle(performance.now());frame(dt,t/1000);signs()}
performance.mark('hall-built');
const linked=new Set(),link=async wait=>{for(const q of[...R.info.programs])if(!linked.has(q)){linked.add(q);q.getUniforms();q.getAttributes();await wait()}};
// Send the pictures and patterns to the graphics card one at a time.
const sent=new Set(),pictures=async(root,wait)=>{const maps=new Set();root.traverse(o=>{for(const m of[o.material].flat())for(const k of['map','emissiveMap','alphaMap'])if(m?.[k]?.image&&!sent.has(m[k]))maps.add(m[k])});
  for(const m of maps){sent.add(m);if(lite)m.anisotropy=4;R.initTexture(m);await wait()}};
await Promise.all([...small,glass0?.ready]);await pictures(S,breathe);if(glass0?.map.image)R.initTexture(glass0.map);performance.mark('hall-textures');
await compiling;await link(breathe);performance.mark('hall-shaders');
if(!wanted())return;
frame(0,0);document.documentElement.classList.add('on');performance.mark('hall-open');requestAnimationFrame(loop);
// The rest of the hall, in small pieces between frames, nearest stop first. Each stop joins the hall only when it is complete.
const later=async()=>{
  // The texts of the other stops are fitted to this screen one at a time; none of them shows yet.
  ready=true;for(let i=1;i<texts.length;i++){await pause();fitText(texts[i],i)}
  for(const[X,build]of[[X1,eduStop],[X2,chatStop],[X3,portraitStop]]){
    await pause();await build();await pause();faint(X);matte(X);fuse(X);await pause();
    await shaders(X);await link(pause);await pictures(X,pause);if(!wanted())return;S.add(X);stale=true}
  await words.rest(pause);performance.mark('hall-complete')};
const photos=()=>Promise.all([full(NDmap,nureDesk),full(NPmap,nurePhone)]).then(()=>full(F0map,aurex)).then(()=>full(EDmap,eduApp)).then(()=>full(F3map,portrait));
photos();later().catch(e=>console.error(e));
if(import.meta.env.DEV)window.__drawn=v=>{drawn=v;stale=true},window.__photograph=()=>photograph({R,S,shell,slabs,lampSet,ends,groups:standing,END,CW,CH,hidden});
// Checks in development use this to jump to a stop.
if(import.meta.env.DEV)Object.assign(window,{__lv:()=>[dpr,lv,ceil,pace,sharp],__res:v=>{dpr=v;res()},__frame:frame,__gl:R,__S:S,__at:v=>{scrollTo(0,yOf(v));p=v;pv=0;walk=null},__petals:petals,__words:words,__cam:cam,__go:(i,wind)=>{test=wind;const f=Math.floor(i),a=secs[f].offsetTop;scrollTo(0,i===N?1e6:a+(i-f)*secs[f].offsetHeight);p=target();pv=0;for(let k=0;k<40;k++)frame(.03,k*.03);return[p,R.info.render.calls,dpr]}});
}
