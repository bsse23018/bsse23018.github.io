import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FOG=0x0b1f29,BAY=8,END=-75.2;
const texts=[...document.querySelectorAll('.t')],secs=[...document.querySelectorAll('section')];
const R=new T.WebGLRenderer({canvas:document.getElementById('gl'),powerPreference:'high-performance'});
document.body.classList.add('gl');
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const S=new T.Scene();S.background=new T.Color(FOG);S.fog=new T.Fog(FOG,12,74);
const cam=new T.PerspectiveCamera(42,1,.1,220);
const mesh=(g,m,x=0,y=0,z=0,p=S)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};

// Eight-point star, the motif shared by the stone, the floor and the end window.
const star=(g,x,y,r)=>{g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?r*.765:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()};
const stone=canvas(512,512,(g,w,h)=>{g.fillStyle='#96705f';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?'rgba(255,200,160,.05)':'rgba(40,5,0,.06)';const s=1+Math.random()*3;g.fillRect(Math.random()*w,Math.random()*h,s*2,s)}g.strokeStyle='rgba(50,10,5,.5)';g.lineWidth=2;for(let r=0;r<4;r++){g.strokeRect(-4,r*128,w+8,128);for(let c=0;c<2;c++){g.beginPath();g.moveTo(c*256+(r%2)*128,r*128);g.lineTo(c*256+(r%2)*128,r*128+128);g.stroke()}}});
stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.repeat.set(.25,.25);
const wall=new T.MeshStandardMaterial({map:stone,roughness:.82});
const marble=new T.MeshStandardMaterial({color:0xe9dcc8,roughness:.45});

// Pointed, cusped Mughal arch.
function archPts(w,spring,bulge=.36){const c=w*.16,rad=w/2+c,end=Math.acos(-c/rad),n=5,P=[];
  const at=t=>{const a=Math.PI-(Math.PI-end)*t;return[c+Math.cos(a)*rad,spring+Math.sin(a)*rad]};
  for(let i=0;i<n;i++){const A=at(i/n),B=at((i+1)/n),dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy);for(let s=0;s<10;s++){const u=s/10,k=Math.sin(Math.PI*u)*l*bulge;P.push([A[0]+dx*u-dy/l*k,A[1]+dy*u+dx/l*k])}}
  const apex=at(1);return[[-w/2,0],...P,[0,apex[1]],...P.slice().reverse().map(([x,y])=>[-x,y]),[w/2,0]]}
const v2=p=>p.map(([x,y])=>new T.Vector2(x,y));
function archWall(W,H,w,spring,d){const s=new T.Shape(v2([[-W/2,0],[-W/2,H],[W/2,H],[W/2,0]]));const a=archPts(w,spring);
  // The opening reaches the ground, so trace it as part of the outline.
  const o=new T.Shape(v2([[-W/2,0],...a,[W/2,0],[W/2,H],[-W/2,H]]));return new T.ExtrudeGeometry(o,{depth:d,bevelEnabled:false})}
function archTrim(w,spring,t,d){const a=archPts(w,spring),b=archPts(w+t*2,spring,.3);return new T.ExtrudeGeometry(new T.Shape(v2([...a,...b.reverse()])),{depth:d,bevelEnabled:false})}

const CW=11,CH=8.4,cross=archWall(CW,CH,7.8,3,.8),trim=archTrim(7.8,3,.16,.06),side=archWall(BAY,CH,5,2.7,.7),sTrim=archTrim(5,2.7,.12,.06);
const crossZ=[];for(let z=-2;z>END;z-=BAY)crossZ.push(z);
const inst=(g,m,ms)=>{const o=new T.InstancedMesh(g,m,ms.length);ms.forEach((M,i)=>o.setMatrixAt(i,M));o.frustumCulled=false;S.add(o);return o};
const M=(x,y,z,ry=0)=>new T.Matrix4().makeRotationY(ry).setPosition(x,y,z);
inst(cross,wall,crossZ.map(z=>M(0,0,z-.4)));inst(trim,marble,crossZ.map(z=>M(0,0,z+.4)));
const bays=[14,6,...crossZ.map(z=>z-4)].filter(z=>z>END);
inst(side,wall,bays.flatMap(z=>[M(-CW/2-.7,0,z,Math.PI/2),M(CW/2+.0,0,z,Math.PI/2)]));
inst(sTrim,marble,bays.flatMap(z=>[M(-CW/2,0,z,Math.PI/2),M(CW/2,0,z,-Math.PI/2)]));
const roof=mesh(new T.PlaneGeometry(CW,120),new T.MeshStandardMaterial({color:0x4a2419,roughness:1}),0,CH,-34);roof.rotation.x=Math.PI/2;

// Dusk over the city, seen through the side arches.
const dome=(g,x,b,r)=>{g.beginPath();g.moveTo(x-r*.86,b);g.bezierCurveTo(x-r*1.35,b-r*.75,x-r*.55,b-r*1.35,x,b-r*1.85);g.bezierCurveTo(x+r*.55,b-r*1.35,x+r*1.35,b-r*.75,x+r*.86,b);g.fill();g.fillRect(x-1.5,b-r*2.25,3,r*.5)};
const minar=(g,x,b,h,w)=>{g.fillRect(x-w/2,b-h,w,h);for(const k of[.45,.75,.98])g.fillRect(x-w*.85,b-h*k,w*1.7,5);dome(g,x,b-h,w*.55)};
const sky=canvas(2048,512,(g,w,h)=>{const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#0a3346');s.addColorStop(.42,'#2f6f7d');s.addColorStop(.66,'#e79a6a');s.addColorStop(.8,'#ffb66b');s.addColorStop(1,'#4b2a2a');g.fillStyle=s;g.fillRect(0,0,w,h);
  for(const[col,b,k]of[['rgba(120,70,75,.75)',400,.6],['#1b2830',430,1]]){g.fillStyle=col;g.fillRect(0,b,w,h);let x=k*40;let i=0;while(x<w){const q=(i*7+3)%5,W=50+q*22;g.fillRect(x,b-(18+q*13)*k,W,120);if(i%5===2){dome(g,x+W/2,b-(18+q*13)*k,34*k);minar(g,x-14,b,150*k,11*k);minar(g,x+W+14,b,150*k,11*k)}x+=W+14+q*9;i++}}});
const skyM=new T.MeshBasicMaterial({map:sky,fog:false});
[-1,1].forEach(s=>{const o=mesh(new T.PlaneGeometry(190,47),skyM,s*42,9.5,-34);o.rotation.y=-s*Math.PI/2});

// End window: pierced stone screen with the sun behind it.
const jaali=canvas(1024,1024,(g,w)=>{g.fillStyle='#000';g.fillRect(0,0,w,w);const n=8,c=w/n;g.fillStyle='#fff';for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){star(g,i*c,j*c,c*.44);g.fill();star(g,(i+.5)*c,(j+.5)*c,c*.2);g.fill()}});jaali.colorSpace=T.NoColorSpace;
const glow=canvas(512,512,(g,w)=>{const s=g.createRadialGradient(w/2,w*.55,10,w/2,w*.55,w*.6);s.addColorStop(0,'#fff3d6');s.addColorStop(.25,'#ffc777');s.addColorStop(.65,'#e8743c');s.addColorStop(1,'#6a2a20');g.fillStyle=s;g.fillRect(0,0,w,w)});
const sunM=new T.MeshBasicMaterial({map:glow,fog:false});sunM.color.setScalar(1.7);mesh(new T.PlaneGeometry(CW,CH),sunM,0,CH/2,END-1.2);
const scr=new T.MeshStandardMaterial({color:0x8a4631,roughness:.9,fog:false,alphaTest:.5});
{const c=jaali.image,g=document.createElement('canvas');g.width=g.height=1024;const x=g.getContext('2d');x.drawImage(c,0,0);const d=x.getImageData(0,0,1024,1024);for(let i=0;i<d.data.length;i+=4){const v=255-d.data[i];d.data[i]=d.data[i+1]=d.data[i+2]=v}x.putImageData(d,0,0);const t=new T.CanvasTexture(g);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1.3,1);t.anisotropy=8;scr.alphaMap=t}
mesh(new T.PlaneGeometry(CW,CH),scr,0,CH/2,END-.5);

// Polished floor.
const floor=new Reflector(new T.PlaneGeometry(CW,120),{textureWidth:1024,textureHeight:1024,clipBias:.002,shader:{name:'floor',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},
vertexShader:`uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform sampler2D tDiffuse;varying vec4 u;varying vec3 w;
float sq(vec2 p,float r){return max(abs(p.x),abs(p.y))-r;}
void main(){vec2 p=mod(w.xz+vec2(0.,0.),2.)-1.;float c=.70710678;vec2 q=mat2(c,-c,c,c)*p;float s=min(sq(p,.52),sq(q,.52));float aa=max(fwidth(s),.004);
float inlay=1.-smoothstep(.018,.018+aa*1.5,abs(s));float cen=1.-smoothstep(0.,aa*1.5,s+.2);vec2 e=1.-abs(p);float grid=1.-smoothstep(.012,.012+aa*1.5,min(e.x,e.y));
float far=length(w-cameraPosition);float fine=1.-smoothstep(14.,40.,far);
vec2 uv=u.xy/u.w;vec3 r=vec3(0.);float b=.0011;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)r+=texture2D(tDiffuse,uv+vec2(float(i),float(j)*2.2)*b).rgb;r/=25.;
vec3 V=normalize(cameraPosition-w);float fr=.3+.6*pow(1.-V.y,3.);vec3 base=mix(vec3(.018,.034,.042),vec3(.16,.06,.035),cen*fine);base=mix(base,vec3(.30,.25,.19),max(inlay,grid*.5)*fine);
vec3 col=base+min(r,vec3(2.))*fr*(1.-inlay*.35*fine);gl_FragColor=vec4(mix(col,vec3(.0033,.0137,.0222),smoothstep(30.,95.,far)*.6),1.);}`}});
floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-34);S.add(floor);

// Light: cool dusk from outside, lamps within.
S.add(new T.HemisphereLight(0x7fb4c6,0x4d3a38,1.0));
const dusk=new T.DirectionalLight(0xff9a5c,1.1);dusk.position.set(-20,7,6);S.add(dusk);
const lampM=new T.MeshBasicMaterial({color:new T.Color(0xffb560).multiplyScalar(2.4)}),brass=new T.MeshStandardMaterial({color:0x6b4a22,metalness:.7,roughness:.4}),lamps=[];
[-6,-14,-22,-30,-38,-46,-54,-62,-70].forEach((z,i)=>{const g=new T.Group();g.position.set(0,CH,z);S.add(g);mesh(new T.CylinderGeometry(.012,.012,2.1),brass,0,-1.05,0,g);mesh(new T.OctahedronGeometry(.2,1),lampM,0,-2.3,0,g);mesh(new T.ConeGeometry(.24,.22,8),brass,0,-2.02,0,g);mesh(new T.TorusGeometry(.22,.02,6,16),brass,0,-2.3,0,g).rotation.x=Math.PI/2;if(i%2===0){const l=new T.PointLight(0xffa85a,30,17,1.8);l.position.y=-2.7;g.add(l)}lamps.push(g)});
const key=new T.PointLight(0xffd2a0,15,18,1.7);S.add(key);

// Name, standing on the floor. The words part as you walk in.
await Promise.all([document.fonts.load('600 200px Geologica','Tayyab Nasir'),document.fonts.load('500 40px Geologica','a')]).catch(()=>{});
function word(txt){const g=new T.Group();let w=0;const t=canvas(1400,460,(x,W,H)=>{x.font='600 330px Geologica,sans-serif';x.letterSpacing='-10px';w=x.measureText(txt).width;x.fillStyle='#fff';x.textBaseline='alphabetic';x.fillText(txt,20,330)});
  const geo=new T.PlaneGeometry(1400/200,460/200);geo.translate(700/200,(330-230)/200,0);
  const back=new T.MeshStandardMaterial({color:0xb4553a,roughness:.6,alphaMap:t,map:null,alphaTest:.5}),front=new T.MeshBasicMaterial({color:new T.Color(0xfff0dc).multiplyScalar(1.05),map:t,alphaTest:.45,fog:false});
  back.alphaMap=canvas(1400,460,(x)=>{x.fillStyle='#000';x.fillRect(0,0,1400,460);x.font='600 330px Geologica,sans-serif';x.letterSpacing='-10px';x.fillStyle='#fff';x.fillText(txt,20,330)});
  for(let i=1;i<=16;i++)mesh(geo,back,0,0,-i*.018,g);mesh(geo,front,0,0,0,g);g.w=(w+20)/200;S.add(g);return g}
const w1=word('TAYYAB'),w2=word('NASIR');

// Exhibits.
const plinth=(x,z,w,d)=>{const g=new T.Group();g.position.set(x,0,z);S.add(g);mesh(new RoundedBoxGeometry(w,.42,d,3,.04),marble,0,.21,0,g);mesh(new T.BoxGeometry(w-.24,.05,d-.24),new T.MeshStandardMaterial({color:0x5b2b22,roughness:.7}),0,.44,0,g);return g};
const X1=plinth(1.75,-14,3.7,1.7),X2=plinth(-1.75,-30,3.7,1.7),X3=plinth(1.75,-46,3.7,1);
X1.rotation.y=-.3;X2.rotation.y=.3;X3.rotation.y=-.3;
// EduStream: uploads queue in glass, three workers drain it.
const glass=new T.MeshPhysicalMaterial({color:0x9fd0d8,transparent:true,opacity:.13,roughness:.08,depthWrite:false,side:T.DoubleSide});
mesh(new T.BoxGeometry(2.1,1.15,.86),glass,-.62,1.32,0,X1);const eg=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2.1,1.15,.86)),new T.LineBasicMaterial({color:0xcfeef0,transparent:true,opacity:.75}));eg.position.set(-.62,1.32,0);X1.add(eg);
[-1.5,.26].forEach(x=>[-.3,.3].forEach(z=>mesh(new T.CylinderGeometry(.025,.025,.3),brass,x,.6,z,X1)));
const dark=new T.MeshStandardMaterial({color:0x14252c,roughness:.35,metalness:.5}),led=[];
for(let i=0;i<3;i++){mesh(new RoundedBoxGeometry(.72,.46,.86,3,.05),dark,1.25,.74+i*.56,0,X1);const m=new T.MeshBasicMaterial({color:0x2f6f6f});mesh(new T.PlaneGeometry(.42,.035),m,1.25,.8+i*.56,.432,X1);led.push(m)}
const NQ=150,cubes=new T.InstancedMesh(new RoundedBoxGeometry(.15,.15,.15,2,.025),new T.MeshBasicMaterial(),NQ);cubes.frustumCulled=false;X1.add(cubes);
const cA=new T.Color(0xff9a3c).multiplyScalar(1.5),cB=new T.Color(0x57e0c4).multiplyScalar(1.25),dm=new T.Object3D();let jobs=[],work=[0,0,0],pend=0,drip=0;
const slot=i=>{const col=Math.floor(i/15),r=i%15;return[.3-col*.2,.86+Math.floor(r/3)*.2,((r%3)-1)*.24]};
for(let i=0;i<45;i++){const[a,b,c]=slot(i);jobs.push({x:a,y:b,z:c,s:0})}
function queue(dt){drip+=dt;if(drip>.09&&jobs.length<56){drip=0;pend++}
  if(pend>0&&jobs.length<NQ-2){const n=Math.min(pend,Math.ceil(dt*45));pend-=n;for(let i=0;i<n;i++)jobs.push({x:-1.7-Math.random()*1.4,y:2.2+Math.random()*1.6,z:(Math.random()-.5)*.8,s:0})}
  let q=0;work=work.map(w=>w-dt);const k=1-Math.exp(-dt*6);
  for(const j of jobs){if(j.s===0){const w=work.findIndex(v=>v<=0);if(q===0&&w>=0&&j.x>.05){j.s=1;j.w=w;j.t=.4;work[w]=.42}else{const[a,b,c]=slot(q++);j.x+=(a-j.x)*k;j.y+=(b-j.y)*k;j.z+=(c-j.z)*k}}
    else if(j.s===1){j.t-=dt;j.x+=(1.25-j.x)*k*1.6;j.y+=(.74+j.w*.56-j.y)*k*2;j.z+=(0-j.z)*k;if(j.t<=0){j.s=2;j.t=0;j.x=1.66}}
    else{j.t+=dt;j.x+=dt*.9;j.y+=dt*(.25+j.t*.9)}}
  jobs=jobs.filter(j=>j.s<2||j.t<1.3);led.forEach((m,i)=>m.color.set(work[i]>0?0x8fffe6:0x2f6f6f));
  for(let i=0;i<NQ;i++){const j=jobs[i];if(j){dm.position.set(j.x,j.y,j.z);dm.scale.setScalar(j.s===2?Math.max(.01,1-j.t/1.3):1)}else dm.scale.setScalar(0);dm.updateMatrix();cubes.setMatrixAt(i,dm.matrix);cubes.setColorAt(i,j&&j.s===2?cB:cA)}
  cubes.instanceMatrix.needsUpdate=true;cubes.instanceColor.needsUpdate=true}
document.getElementById('up').onclick=()=>pend+=60;
// Tayyab Chat: one message, three devices.
const lines=['Class starts at 9','On my way','Salaam everyone','Deployed. Check it now','Chai after the lab?'];let log=[4,0],pulse=0;
const devs=[['Web',1.62,1.06,-.98,1.12],['iPhone',.62,1.25,.35,1.13],['Android',.62,1.25,1.18,1.13]].map(([n,w,h,x,y],i)=>{const g=new T.Group();g.position.set(x,y+.02,i?.12:-.1);g.rotation.y=[.1,0,-.14][i];X2.add(g);mesh(new RoundedBoxGeometry(w,h,.07,4,.035),dark,0,0,0,g);
  const c=document.createElement('canvas');c.width=Math.round(w*400);c.height=Math.round(h*400);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;mesh(new T.PlaneGeometry(w-.07,h-.07),new T.MeshBasicMaterial({map:t}),0,0,.037,g);
  if(!i)mesh(new T.CylinderGeometry(.05,.16,.16),dark,0,-h/2-.06,-.02,g);return{c,t,n}});
function paint(){for(const{c,t,n}of devs){const g=c.getContext('2d'),W=c.width,H=c.height;g.fillStyle='#0f3440';g.fillRect(0,0,W,H);g.fillStyle='#f7efe3';g.font='560 26px Geologica';g.fillText(n,20,42);let y=H-20;for(let i=log.length-1;i>=0&&y>140;i--){const s=lines[log[i]];g.font='450 29px Geologica';const words=s.split(' '),L=[''];for(const w of words){const z=(L.at(-1)+' '+w).trim();g.measureText(z).width>W-72?L.push(w):L[L.length-1]=z}const h=L.length*38+28,bw=Math.max(...L.map(l=>g.measureText(l).width))+32;g.fillStyle=i===log.length-1?'#ffbe73':'#27606c';g.beginPath();g.roundRect(20,y-h,bw,h,18);g.fill();g.fillStyle=i===log.length-1?'#1d0f08':'#f7efe3';L.forEach((l,k)=>g.fillText(l,36,y-h+44+k*38));y-=h+14}t.needsUpdate=true}}
paint();const ringM=new T.MeshBasicMaterial({color:new T.Color(0xffb560).multiplyScalar(1.8),transparent:true,opacity:0,depthWrite:false}),ring=mesh(new T.RingGeometry(.97,1,64),ringM,0,.49,.2,X2);ring.rotation.x=-Math.PI/2;
document.getElementById('msg').onclick=()=>{log.push((log.at(-1)+1)%lines.length);if(log.length>5)log.shift();pulse=1;paint()};
// AUREX: the photograph, framed.
const ph=new T.TextureLoader().load('../public/hackathon-award.webp');ph.colorSpace=T.SRGBColorSpace;ph.anisotropy=8;
mesh(new RoundedBoxGeometry(3.36,2.56,.12,3,.03),new T.MeshStandardMaterial({color:0x9a6d35,metalness:.6,roughness:.35}),0,1.78,-.05,X3);const phM=new T.MeshBasicMaterial({map:ph});phM.color.setScalar(.95);mesh(new T.PlaneGeometry(3.2,2.4),phM,0,1.78,.02,X3);

// Dust in the lamplight.
const DN=420,dp=new Float32Array(DN*3);for(let i=0;i<DN;i++){dp[i*3]=(Math.random()-.5)*10;dp[i*3+1]=Math.random()*7;dp[i*3+2]=10-Math.random()*84}
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));const dot=canvas(32,32,g=>{const s=g.createRadialGradient(16,16,0,16,16,16);s.addColorStop(0,'#fff');s.addColorStop(1,'transparent');g.fillStyle=s;g.fillRect(0,0,32,32)});
const dust=new T.Points(dg,new T.PointsMaterial({map:dot,color:0xffc98a,size:.045,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending}));S.add(dust);

// Post.
const comp=new EffectComposer(R,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));const bloom=new UnrealBloomPass(new T.Vector2(4,4),.42,.6,.95);comp.addPass(bloom);comp.addPass(new OutputPass());
let W,H,port,dpr=Math.min(devicePixelRatio||1,1.6);
function size(){W=innerWidth;H=innerHeight;port=W/H<.8;R.setPixelRatio(dpr);R.setSize(W,H,false);comp.setPixelRatio(dpr);comp.setSize(W,H);cam.aspect=W/H;cam.fov=port?58:42;port?cam.setViewOffset(W,H,0,H*.2,W,H):cam.clearViewOffset();cam.updateProjectionMatrix()}
addEventListener('resize',size);size();

// Camera stops: position z, x, look-at x/y.
const stops=()=>port?[[13,0,0,1.5],[-4.6,1,1.75,1.1],[-20.6,-1,-1.75,1.1],[-37.2,1,1.75,1.4],[-54,0,0,2],[-59,0,0,2.4]]:[[12.8,0,0,1.12],[-5.2,-.3,.5,1.75],[-21.2,.3,-.5,1.75],[-37.2,-.3,.5,1.85],[-52,-0.6,1.9,2.4],[-62.5,0.3,-1.7,2.9]];
const ease=t=>t*t*t*(t*(t*6-15)+10),mix=(a,b,t)=>a+(b-a)*t;
let p=0,mx=0,my=0,sx=0,sy=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/W-.5;my=e.clientY/H-.5}});
const target=()=>{let y=scrollY,i=0;while(i<secs.length-2&&y>=secs[i+1].offsetTop)i++;const a=secs[i].offsetTop,b=i+1===secs.length-1?document.documentElement.scrollHeight-innerHeight:secs[i+1].offsetTop;return Math.min(5,i+Math.max(0,y-a)/Math.max(1,b-a))};
// In-page links land exactly on a stop.
const hold=f=>Math.min(1,Math.max(0,(f-.14)/.72));
function frame(dt,t){const q=target();p+=(q-p)*(still?1:1-Math.exp(-dt*5));if(Math.abs(q-p)<.0004)p=q;const st=stops(),i=Math.min(4,Math.floor(p)),e=ease(hold(p-i)),A=st[i],B=st[i+1];
  sx+=(mx-sx)*Math.min(1,dt*3);sy+=(my-sy)*Math.min(1,dt*3);const z=mix(A[0],B[0],e),sway=still?0:1;
  const bob=Math.sin(e*Math.PI*6)*.025*Math.sin(e*Math.PI)*sway;cam.position.set(mix(A[1],B[1],e)*(1-Math.sin(e*Math.PI)*.8)+sx*.9*sway,1.72+bob-sy*.35*sway,z);cam.lookAt(mix(A[2],B[2],e)+sx*.5*sway,mix(A[3],B[3],e),z-7);
  const o=ease(Math.min(1,p<1?hold(p)*1.9:1)),sc=port?.72:Math.min(.92,W/H*.56);w1.scale.setScalar(sc);w2.scale.setScalar(sc);const gap=.5,tot=w1.w+gap+w2.w,px=port?[-w1.w/2*sc,-w2.w/2*sc]:[-tot/2*sc,(-tot/2+w1.w+gap)*sc];
  w1.position.set(px[0]-o*7,port?1.38:.02,1);w2.position.set(px[1]+o*7,.02,1.001);w1.rotation.y=o*.7;w2.rotation.y=-o*.7;w1.visible=w2.visible=o<.995;
  key.position.set(cam.position.x*.5,3.6,z-4);floor.material.uniforms.color.value;
  if(Math.abs(z+7)<16||dt===0)queue(dt);pulse=Math.max(0,pulse-dt*.9);ring.scale.setScalar(.2+(1-pulse)*1.9);ringM.opacity=pulse;
  if(!still){lamps.forEach((l,i)=>l.rotation.z=Math.sin(t*.7+i*1.3)*.018);dust.position.y=Math.sin(t*.14)*.35;dust.position.x=Math.sin(t*.1)*.4}
  texts.forEach((el,i)=>{const d=Math.abs(p-i),a=Math.max(0,1-Math.max(0,d-.1)/.17);el.style.opacity=a;el.style.visibility=a>.01?'visible':'hidden'});
  comp.render()}
let last=0,slow=0,n=0;function loop(t){const dt=Math.min(.05,(t-last)/1000);if(last&&document.visibilityState==='visible'){n++;if(n>30&&t>6000&&t-last>30&&t-last<200)slow++;if(n>=110){if(slow>50&&dpr>.9){dpr=Math.max(.9,dpr*.85);size()}n=0;slow=0}}last=t;frame(dt,t/1000);requestAnimationFrame(loop)}
frame(0,0);document.body.classList.add('on');requestAnimationFrame(loop);
// Preview checks use this to jump to a stop.
window.__go=i=>{const f=Math.floor(i),a=secs[f].offsetTop;scrollTo(0,i===5?1e6:a+(i-f)*secs[f].offsetHeight);p=target();for(let k=0;k<40;k++)frame(.03,k*.03);return[p,R.info.render.calls,dpr]};
