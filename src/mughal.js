// Mughal ornament, flowers and the garden outside.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {shape,note,front,from,seenOnWalk,repeat} from './shapes.js';
// Boxes keep flat faces and one bevel along each edge: 108 triangles instead of 588, and the same look at this size.
export const box=(w,h,d,_,r)=>shape('box'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,1,r),front);
export const tex=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d',{willReadFrequently:globalThis.phone}),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t};
const P={ivory:'#efe3cd',ink:'#1a1512',red:'#a3271f',gold:'#c8963e',lapis:'#1d4a78',turq:'#2a8f8d',green:'#2f6b45',ochre:'#d79a2f',rose:'#c8566b'};
const V=p=>p.map(([x,y])=>new T.Vector2(x,y));
export const star=(g,x,y,r)=>{g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?r*.765:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()};
const flower=(g,x,y,r,c,mid=P.ochre,n=6)=>{g.fillStyle=c;for(let i=0;i<n;i++){const a=i*Math.PI*2/n;g.beginPath();g.ellipse(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.5,r*.3,a,0,7);g.fill()}g.fillStyle=mid;g.beginPath();g.arc(x,y,r*.24,0,7);g.fill()};
const leaf=(g,x,y,a,l,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-l*.32,l,0);g.quadraticCurveTo(l*.5,l*.32,0,0);g.fill();g.restore()};
// A curling vine that ends in a flower: the base unit of the arabesque.
function vine(g,x,y,a,r,dir,cols){g.strokeStyle=cols.stem;g.lineWidth=cols.w;g.beginPath();let X=x,Y=y,h=a;g.moveTo(X,Y);const n=54;for(let i=0;i<n;i++){const k=i/n;h+=dir*(.045+.22*k*k);const s=r*.075*(1-k*.62);X+=Math.cos(h)*s;Y+=Math.sin(h)*s;g.lineTo(X,Y);if(i%9===5){g.stroke();leaf(g,X,Y,h-dir*1.1,r*.26*(1-k*.4),cols.leaf);g.strokeStyle=cols.stem;g.beginPath();g.moveTo(X,Y)}}g.stroke();flower(g,X,Y,r*.24,cols.flower,cols.mid)}

export const arabesque=(bg,cols)=>{const t=tex(1024,1024,(g,w)=>{if(bg)bg(g,w);for(const[sx,sy]of[[1,1],[-1,1],[1,-1],[-1,-1]]){g.save();g.translate(w/2,w/2);g.scale(sx,sy);vine(g,0,60,.25,190,1,cols);vine(g,60,420,-1.0,180,-1,cols);vine(g,330,60,1.1,170,-1,cols);vine(g,440,430,-2.4,150,1,cols);g.restore()}flower(g,w/2,w/2,64,cols.flower,cols.mid,8);for(const[x,y]of[[0,0],[w,0],[0,w],[w,w],[w/2,0],[w/2,w],[0,w/2],[w,w/2]])flower(g,x,y,48,cols.flower,cols.mid,8)});t.wrapS=t.wrapT=T.RepeatWrapping;return t};
export const inlayCols={stem:'#e2c9a4',leaf:'#ecd9ba',flower:'#f4e8d2',mid:'#b0532f',w:7};
export const paintCols={stem:P.green,leaf:P.green,flower:P.red,mid:P.gold,w:6};

// ---- Inscriptions. Every ayah is set in a Quranic face and placed by its measured ink,
// so no letter or mark can touch the line above, the line below or the border.
const QF='"Scheherazade New"',ink=(g,t)=>{const m=g.measureText(t);return{w:m.actualBoundingBoxLeft+m.actualBoundingBoxRight,l:m.actualBoundingBoxLeft,r:m.actualBoundingBoxRight,a:m.actualBoundingBoxAscent,d:m.actualBoundingBoxDescent}};
const slab=(g,W,H)=>{g.fillStyle=P.ivory;g.fillRect(0,0,W,H);g.strokeStyle=P.red;g.lineWidth=6;g.strokeRect(9,9,W-18,H-18);g.strokeStyle=P.gold;g.lineWidth=3;g.strokeRect(20,20,W-40,H-40)};
// Blank marble for the walls. The words themselves are drawn by inscriptions(), below.
export const blank=(w,h)=>tex(Math.round(w*150),Math.round(h*150),slab);
// Plain geometric strip for the sides of the arch.
export const strip=()=>tex(143,1460,(g,W,H)=>{slab(g,W,H);const n=13,c=(H-60)/n;for(let i=0;i<n;i++){g.fillStyle=[P.lapis,P.red,P.turq][i%3];const y=30+(i+.5)*c;star(g,W/2,y,c*.38);g.fill();mark(g,W/2,y,c*.27,P.ivory,P.ochre)}});
// Gold roundel for the end window, without its words.
export const roundel=()=>tex(1024,1024,(g,w)=>{const c=w/2;g.fillStyle='#0b2a35';g.fillRect(0,0,w,w);const G=g.createLinearGradient(0,0,w,w);G.addColorStop(0,'#ffe3a0');G.addColorStop(.5,'#e0b050');G.addColorStop(1,'#ffe9b8');g.strokeStyle=G;for(const[r,k]of[[498,16],[406,5],[394,2]]){g.lineWidth=k;g.beginPath();g.arc(c,c,r,0,7);g.stroke()}
  for(let i=0;i<24;i++){const a=i*Math.PI/12;mark(g,c+Math.cos(a)*451,c+Math.sin(a)*451,i%2?16:32,i%2?'#2a8f8d':'#f0cf83','#a3271f')}});
// The ayat are drawn as live vector text on their own canvas, always at the full pixel
// density of the screen, whatever resolution the 3D scene has dropped to. Each item sits on
// a wall at p; it is shown only while it is close enough to read and nothing is in front.
export const inscriptions=(el,items)=>{const g=el.getContext('2d'),U=200,m=document.createElement('canvas').getContext('2d');let D=1,W=0,H=0,nav=[],age=0;
  // Lay each block out once, in units of 1/200 m, by measured ink. The first is needed at once; the others are
  // worked out after the hall opens, or on the spot if a visitor gets there sooner.
  const lay=it=>{if(!it.lines)Object.assign(it,document.fonts.check('600 100px '+QF,'بِسْمِ ٱللَّهِ')?note('ayah '+it.ar,()=>measure(it)):measure(it))},measure=it0=>{const it={...it0},was=Object.keys(it);m.direction='rtl';m.textAlign='center';const w=it.w*U,h=it.h*U;
    // Letters scale evenly: measure once at a large size, jump close to the answer, then confirm it below.
    m.font=`600 300px ${QF}`;const big=it.ar.map(t=>ink(m,t)),need=Math.max(1,big.reduce((a,k)=>a+k.a+k.d,60*(big.length-1))/h,...big.map(k=>k.w/w));let s=Math.min(300,Math.floor(300/need)+2),K,gap;for(;;s-=1){m.font=`600 ${s}px ${QF}`;K=it.ar.map(t=>ink(m,t));gap=s*.2;const tall=K.reduce((a,k)=>a+k.a+k.d,gap*(K.length-1));if(tall<=h&&K.every(k=>k.w<=w))break}
    const tall=K.reduce((a,k)=>a+k.a+k.d,gap*(K.length-1));let y=-tall/2;it.arFont=`600 ${s}px ${QF}`;it.arW=Math.max(...K.map(k=>k.w))/U;it.lines=it.ar.map((t,i)=>{const k=K[i],o=[t,(k.l-k.r)/2,y+k.a];y+=k.a+k.d+gap;return o});
    m.direction='ltr';let e=it.es*U,L;const words=it.en.split(' ');for(;;e*=.97){m.font=`600 ${e}px Geologica`;const wd=t=>m.measureText(t).width;L=[it.en];if(wd(it.en)>it.ew*U){let best=1e9;for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),d=Math.max(wd(a),wd(b));if(d<best){best=d;L=[a,b]}}}if(L.every(l=>wd(l)<=it.ew*U))break}it.enFont=`600 ${e}px Geologica`;it.enW=Math.max(...L.map(l=>m.measureText(l).width))/U;it.enLines=L.map((l,i)=>[l,0,(i-(L.length-1)/2)*e*1.2]);return Object.fromEntries(Object.entries(it).filter(([k])=>!was.includes(k)))};
  lay(items[0]);
  const v=new T.Vector3(),px=(cam,x,y,z)=>{v.set(x,y,z).project(cam);return[(v.x+1)/2*W*D,(1-v.y)/2*H*D]};
  const block=(cam,x,y,z,font,col,lines,rtl)=>{const c=px(cam,x,y,z),a=px(cam,x+.5,y,z),a2=px(cam,x-.5,y,z),b=px(cam,x,y-.25,z),b2=px(cam,x,y+.25,z);g.setTransform((a[0]-a2[0])/U,(a[1]-a2[1])/U,(b[0]-b2[0])*2/U,(b[1]-b2[1])*2/U,c[0],c[1]);g.font=font;g.fillStyle=col;g.direction=rtl?'rtl':'ltr';for(const[t,X,Y]of lines)g.fillText(t,X,Y)};
  const st=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};let dirty=true;const menu=[...document.querySelectorAll('header a')].filter(e=>e.offsetWidth);
  // 1 while a line is below the menu or fits between its words, 0 before it would touch them.
  const clear=(cam,it,top,wide,nav)=>{const l=px(cam,-wide/2,top,it.z),r=px(cam,wide/2,top,it.z),y=Math.min(l[1],r[1])/D;let k=1;for(const b of nav){const side=Math.max(b.left-r[0]/D,l[0]/D-b.right);k=Math.min(k,Math.max(st(b.bottom-7,b.bottom+4,y),st(2,10,side)))}return k};
  return{size(w,h){D=Math.min(3,Math.max(1,devicePixelRatio||1));W=w;H=h;age=0;el.width=Math.round(w*D);el.height=Math.round(h*D)},
    // An ayah is gone before it can slide up behind the menu.
    items,async rest(wait){for(const it of items){lay(it);await wait()}},draw(cam){if(!(age++%20))nav=menu.map(e=>e.getBoundingClientRect());if(dirty){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,el.width,el.height);dirty=false}cam.updateMatrixWorld();for(const it of items){const d=cam.position.z-it.z;if(d<=0||d>=it.from||d<=it.till-1.5){it.a=0;continue}lay(it);const a=d>0?(1-st(it.from-2.5,it.from,d))*st(it.till-1.5,it.till,d)*Math.min(clear(cam,it,it.y+it.h/2,it.arW,nav),clear(cam,it,it.ey+it.es,it.enW,nav)):0;it.a=a;if(a<.01)continue;dirty=true;g.globalAlpha=a;g.textAlign='center';g.textBaseline='alphabetic';block(cam,0,it.y,it.z,it.arFont,it.col,it.lines,true);g.textBaseline='middle';block(cam,0,it.ey,it.z,it.enFont,it.ecol,it.enLines,false)}g.globalAlpha=1}}};
// Star and cross lattice (khatam): the geometric pattern for the walls. c = cell size.
const mark=(g,x,y,r,a,b)=>{g.fillStyle=a;star(g,x,y,r);g.fill();g.fillStyle=b;star(g,x,y,r*.45);g.fill()};
const khatam=(g,x0,y0,nx,ny,c,k)=>{for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+(i+.5)*c,y=y0+(j+.5)*c;g.lineJoin='miter';g.fillStyle=k.star[(i+j)%k.star.length];star(g,x,y,c*.5);g.fill();g.strokeStyle=k.line;g.lineWidth=c*.045;g.stroke();star(g,x,y,c*.3);g.fillStyle=k.in;g.fill();g.lineWidth=c*.025;g.stroke();g.fillStyle=k.line;star(g,x,y,c*.1);g.fill()}
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=x0+i*c,y=y0+j*c,q=c*.13;if((i===0||i===nx||j===0||j===ny)&&k.clip)continue;g.fillStyle=k.gem;g.beginPath();g.moveTo(x,y-q);g.lineTo(x+q,y);g.lineTo(x,y+q);g.lineTo(x-q,y);g.fill()}};
export const lattice=()=>{const t=tex(1024,1024,(g,w)=>{g.fillStyle='#6f2c1e';g.fillRect(0,0,w,w);khatam(g,0,0,4,4,w/4,{star:['#7d3524'],in:'#8d4029',line:'#dcc19a',gem:'#dcc19a'})});t.wrapS=t.wrapT=T.RepeatWrapping;return t};
// Glazed tile panel (kashi-kari) in the colours of the Wazir Khan Mosque, geometric only.
export const tile=()=>tex(420,1560,(g,W,H)=>{g.fillStyle=P.lapis;g.fillRect(0,0,W,H);const d=(x,y,a)=>{g.fillStyle=a;g.beginPath();g.moveTo(x,y-15);g.lineTo(x+15,y);g.lineTo(x,y+15);g.lineTo(x-15,y);g.fill()};for(let y=30,i=0;y<H;y+=60,i++)for(const x of[22,W-22])d(x,y,i%2?P.ivory:P.ochre);for(let x=90,i=0;x<W-60;x+=60,i++)for(const y of[22,H-22])d(x,y,i%2?P.ivory:P.ochre);
  g.fillStyle=P.ivory;g.fillRect(44,44,W-88,H-88);g.fillStyle='#143a5e';g.fillRect(54,54,W-108,H-108);g.save();g.beginPath();g.rect(54,54,W-108,H-108);g.clip();khatam(g,54,54-22,3,15,104,{star:[P.turq,P.ochre],in:P.ivory,line:'#f4ead6',gem:P.red});g.restore()});
// White marble dado inlaid with one great star.
export const dado=()=>tex(900,640,(g,W,H)=>{g.fillStyle='#e9dfcf';g.fillRect(0,0,W,H);g.strokeStyle='#8d5a34';g.lineWidth=8;g.strokeRect(22,22,W-44,H-44);g.lineWidth=3;g.strokeRect(40,40,W-80,H-80);const c=W/2,y=H/2;for(const[q,a]of[[235,P.lapis],[212,'#e9dfcf'],[196,P.red],[150,'#e9dfcf'],[136,P.green],[84,P.ochre],[40,'#e9dfcf']]){g.fillStyle=a;star(g,c,y,q);g.fill()}for(const x of[130,W-130])for(const[Y,q]of[[y,62],[y-165,40],[y+165,40]]){g.fillStyle=P.lapis;star(g,x,Y,q);g.fill();mark(g,x,Y,q*.72,'#e9dfcf',P.red)}});
// Mirror mosaic for the ceiling (ayina kari), after the Sheesh Mahal in Lahore Fort.
export const mirror=()=>{const t=tex(1024,1024,(g,w)=>{g.fillStyle='#120b08';g.fillRect(0,0,w,w);const n=4,c=w/n;const chip=(f)=>{const v=Math.random();g.fillStyle=v>.94?'#ffe9bd':v>.7?'#8a6338':v>.4?'#4c3a2c':'#2b3b40';f();g.fill()};
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i+.5)*c,y=(j+.5)*c;for(let ring=0;ring<4;ring++){const N=[8,16,16,16][ring],r0=c*[.03,.13,.24,.36][ring],r1=c*[.12,.225,.345,.47][ring];for(let k=0;k<N;k++){const a=k*2*Math.PI/N+.02,b=(k+1)*2*Math.PI/N-.02,s=k%2?1:.86;chip(()=>{g.beginPath();g.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);g.lineTo(x+Math.cos(a)*r1*s,y+Math.sin(a)*r1*s);g.lineTo(x+Math.cos(b)*r1,y+Math.sin(b)*r1);g.lineTo(x+Math.cos(b)*r0,y+Math.sin(b)*r0);g.closePath()})}}for(const[a,b]of[[0,0]])for(let k=0;k<8;k++){const q=k*Math.PI/4;chip(()=>star(g,x-c/2+Math.cos(q)*c*.09,y-c/2+Math.sin(q)*c*.09,c*.05))}}});t.wrapS=t.wrapT=T.RepeatWrapping;return t};

// Flowers: one modelled rose, instanced in many colours.
function roseGeo(){const parts=[];for(const[n,tilt,len,wd,lift]of[[7,1.12,1,.92,0],[6,.78,.82,.8,.06],[5,.42,.62,.62,.12],[3,.14,.42,.44,.16]])for(let i=0;i<n;i++){const g=new T.PlaneGeometry(1,1,2,2),p=g.attributes.position,c=[];for(let k=0;k<p.count;k++){const u=p.getX(k),v=p.getY(k)+.5,w=Math.sin(Math.min(1,.16+v*.95)*Math.PI*.78)*wd;p.setXYZ(k,u*w,v*len,-u*u*.5*len+Math.sin(v*2.2)*.16);const s=.38+.62*v;c.push(s,s,s)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.rotateX(tilt);g.translate(0,lift,.03);g.rotateY(i*Math.PI*2/n+tilt*3);g.deleteAttribute('uv');parts.push(g)}const m=mergeGeometries(parts);m.computeVertexNormals();return m}
function leafGeo(){const g=new T.PlaneGeometry(1,1,2,2),p=g.attributes.position;for(let k=0;k<p.count;k++){const u=p.getX(k),v=p.getY(k)+.5;p.setXYZ(k,u*Math.sin(v*Math.PI)*.55,v,Math.abs(u)*.25+Math.sin(v*2)*.14)}g.computeVertexNormals();return g}
const rose=roseGeo(),lg=leafGeo();
// From 24 m a rose is about twenty points wide: there each petal needs three triangles instead of eight,
// with its middle fold evened out. Nearer than that the full flower stays: trimming it opened tiny holes.
const roseFar=(()=>{const g=roseGeo(),p=g.attributes.position,I=[];for(let k=0;k<p.count;k+=9){for(const[a,b,m]of[[0,2,1],[3,5,4]]){const d=['X','Y','Z'].map(c=>(p['get'+c](k+m)-(p['get'+c](k+a)+p['get'+c](k+b))/2)*.5);for(const v of[a,b])p.setXYZ(k+v,p.getX(k+v)+d[0],p.getY(k+v)+d[1],p.getZ(k+v)+d[2])}I.push(k,k+3,k+2,k+3,k+5,k+2,k+3,k+7,k+5)}g.setIndex(I);return g})();
const beds=[];export const roses=z=>{for(const[X,f]of beds)f.geometry=z-X.position.z>24?roseFar:rose};
const roseM=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75}),leafM=new T.MeshStandardMaterial({vertexColors:true,color:0x3d6b38,side:T.DoubleSide,roughness:.8});
// Leaves and birds carry a plain white colour of their own, so they share the roses' shader instead of needing two more.
const tinted=o=>{const g=o.geometry;if(!g.attributes.color)g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(o.count*3).fill(1),3);return o};
const COL=[0xc3132b,0xc3132b,0xe0394a,0xfff4e6,0xfff4e6,0xf59a1c,0xf59a1c,0xf2a0b0].map(c=>new T.Color(c));
// pts: [x,y,z,size]; flowers face +z with some scatter.
export function bloom(parent,pts,leaves=1.3){const o=new T.Object3D(),f=new T.InstancedMesh(rose,roseM,pts.length),n=Math.round(pts.length*leaves),l=tinted(new T.InstancedMesh(lg,leafM,n));const r=()=>Math.random()-.5;
  pts.forEach(([x,y,z,s],i)=>{o.position.set(x,y,z);o.rotation.set(Math.PI/2+r()*.9,r()*3,r()*.9);o.scale.setScalar(s);o.updateMatrix();f.setMatrixAt(i,o.matrix);f.setColorAt(i,COL[Math.random()*COL.length|0])});
  for(let i=0;i<n;i++){const[x,y,z,s]=pts[i%pts.length];o.position.set(x+r()*s,y+r()*s,z-s*.25);o.rotation.set(r()*1.2,r()*1.2,Math.random()*6.3);o.scale.setScalar(s*1.7);o.updateMatrix();l.setMatrixAt(i,o.matrix)}f.frustumCulled=l.frustumCulled=false;l.userData.far=true;parent.add(l,f);beds.push([parent,f])}
// Petals and wind. Scrolling raises a gust that crosses the hall from left to right. It picks up
// some of the petals lying on the floor and carries them out through the arches, and brings new
// ones in behind it, which flutter down and stay. They are held below the line of sight to the ayat.
const PET=[['#7b4bb0','#c9a8ec'],['#8a3fa0','#e58fd0'],['#d02f8c','#7a2f9e'],['#f08ab8','#fff0f4'],['#b01e5c','#f5a3c4'],['#5b2a86','#f3e6ff'],['#c3132b','#e8495a'],['#a879d6','#f6d2e6']];
function petalGeo(){const g0=new T.PlaneGeometry(1,1,4,5),p=g0.attributes.position;for(let k=0;k<p.count;k++){const u=p.getX(k)*2,v=p.getY(k)+.5,w=Math.pow(Math.sin(Math.PI*Math.min(1,.06+v*.8)),.75)*.42;p.setXYZ(k,u*w,v-.5-(v>.95?(1-Math.abs(u))*.1:0),u*u*.13+(v-.5)*(v-.5)*.5)}return g0}
export function petals(parent,n){const L=26,g0=petalGeo(),g=new T.InstancedBufferGeometry(),R=Math.random;g.index=g0.index;g.setAttribute('position',g0.attributes.position);g.instanceCount=n;
  const A=new Float32Array(n*3),B=new Float32Array(n*3),Z=new Float32Array(n),X=new Float32Array(n*3),Q=new Float32Array(n*3),c=new T.Color(),P=[];
  for(let i=0;i<n;i++){const q=PET[R()*PET.length|0];c.set(q[0]).toArray(A,i*3);c.set(q[1]).toArray(B,i*3);Z[i]=.1+R()*.075;P.push({x:(R()-.5)*8.4,y:.03,z:13-R()*L,vx:0,vy:0,vz:0,a:-1.45,b:R()*6.3,wa:0,wb:0,air:0,seen:0,r:R(),ph:R()*6.3})}
  const at=(k,a,s)=>{const b=new T.InstancedBufferAttribute(a,s);g.setAttribute(k,b);return b};at('ca',A,3);at('cb',B,3);at('sz',Z,1);const px=at('p',X,3),pq=at('q',Q,3);px.setUsage(T.DynamicDrawUsage);pq.setUsage(T.DynamicDrawUsage);
  const o=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`attribute vec3 p,q,ca,cb;attribute float sz;varying vec3 c;varying float f;
  mat3 rx(float a){float k=sin(a),q=cos(a);return mat3(1.,0.,0.,0.,q,k,0.,-k,q);}mat3 ry(float a){float k=sin(a),q=cos(a);return mat3(q,0.,-k,0.,1.,0.,k,0.,q);}
  void main(){mat3 M=ry(q.y)*rx(q.x);vec3 nn=M*vec3(0.,0.,1.);float l=.42+.5*abs(nn.y)+.15*nn.x;c=mix(ca,cb,smoothstep(-.35,.45,position.y))*l*(.75+position.z*1.6);
  vec4 v=viewMatrix*vec4(p+M*position*sz*q.z,1.);f=smoothstep(12.,26.,-v.z);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec3 c;varying float f;void main(){gl_FragColor=vec4(mix(c,vec3(.02,.025,.03),f*.8),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));
  o.frustumCulled=false;parent.add(o);let clock=9,id=0;const stats={gusts:0,lifted:0,left:0,landed:0};
  const enter=(p,ez)=>{p.x=-5.6-R()*2.6;p.y=.4+R()*2.1;p.z=ez-3-Math.pow(R(),1.3)*13;p.vx=3+R()*3.5;p.vy=.3+R()*1.1;p.vz=(R()-.5)*1.2;p.air=1;p.seen=id;p.wa=3+R()*6;p.wb=(R()-.5)*8};
  const step=(dt,t,cam,speed,cap)=>{const e=cam.position,v=Math.abs(speed);clock+=dt;
    // A gust starts as soon as the visitor moves, and again now and then on a long scroll.
    if(v>.035&&(clock>4.6)){clock=0;id++;stats.gusts++;
      // Petals too far off or already passed ride in on the front of the wind.
      for(const p of P){const d=e.z-p.z;if(!p.air&&(d>15||d<1.2)&&R()<.8){enter(p,e.z);p.x-=R()*7}}}
    const blow=clock<3.1?Math.sin(Math.min(1,clock/.4)*Math.PI/2)*(clock<1.7?1:Math.max(0,1-(clock-1.7)/1.4)):0,front=-6+clock*6.5;let air=0;
    for(let i=0;i<n;i++){const p=P[i];
      if(!p.air){let d=e.z+1-p.z;if(d<0)p.z-=L*Math.ceil(-d/L);else if(d>L)p.z+=L*Math.floor(d/L);
        if(blow>.2&&p.seen!==id&&front>p.x){p.seen=id;if(R()<.55){p.air=1;p.vx=1+R()*2;p.vy=2.3+R()*2.6;p.vz=(R()-.5)*1.3;p.wa=4+R()*7;p.wb=(R()-.5)*9;stats.lifted++}}}
      if(p.air){const near=e.z-p.z,hi=Math.max(.05,e.y-.21+Math.max(0,near)*cap),fl=t*2.6+p.ph;
        p.vx+=((blow*(2.9+p.r*2.6)+Math.sin(fl)*.35)-p.vx)*Math.min(1,dt*(blow>.05?2.6:.95));p.vz+=(Math.cos(fl*.8)*.4-p.vz)*Math.min(1,dt*1.4);p.vy+=((blow*(.45+.9*Math.sin(fl*1.1+p.x*.8))-.55-p.r*.25)-p.vy)*Math.min(1,dt*1.7);
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y>hi){p.y+=(hi-p.y)*Math.min(1,dt*9);if(p.y>hi+.02)p.y=hi+.02;p.vy=Math.min(0,p.vy)}
        p.a+=p.wa*dt;p.b+=p.wb*dt;const slow=Math.min(1,dt*.8);p.wa-=p.wa*slow*.6;p.wb-=p.wb*slow;
        if(p.y<.4&&p.vy<0){const flat=-1.45+Math.round((p.a+1.45)/6.2832)*6.2832;p.a+=(flat-p.a)*Math.min(1,dt*6);p.wa*=1-Math.min(1,dt*5)}
        if(p.x>5.8){stats.left++;if(clock<2.3)enter(p,e.z);else{p.air=0;p.x=(R()-.5)*8.4;p.y=.03;p.z=e.z+.9;p.a=-1.45}}
        else if(p.y<=.03){p.y=.03;p.air=0;p.vx=p.vy=p.vz=0;p.a=-1.45;stats.landed++;if(Math.abs(p.x)>4.4)p.x=Math.sign(p.x)*(4.4-R()*.8)}}
      if(p.air)air++;const near=e.z-p.z;X[i*3]=p.x;X[i*3+1]=p.y;X[i*3+2]=p.z;Q[i*3]=p.a;Q[i*3+1]=p.b;const k=Math.min(1,Math.max(0,(near-.9)/2.3));Q[i*3+2]=k*k*(3-2*k)}
    stats.air=air;px.needsUpdate=pq.needsUpdate=true};step.stats=stats;step.all=P;step.mesh=o;return step}

// Carved marble and gilt frame with a cusped crest.
export function frame(parent,archPts,map,pw,ph,y0,badge){const gold=new T.MeshStandardMaterial({color:0xd09a45,metalness:.55,roughness:.32,emissive:0x3a2208}),W=pw+.62,sp=y0+ph+.42;
  const turn=parent.rotation.y,up=new T.Vector3(0,1,0),X=parent.position,seen=dz=>(n,p)=>seenOnWalk(n.clone().applyAxisAngle(up,turn),p.clone().setZ(p.z+dz).applyAxisAngle(up,turn).setY(p.y*.8).add(X),3);
  const out=w=>{const a=archPts(w,0,.4);return a.map(([x,y],i)=>i===0||i===a.length-1?[x,y0]:[x,sp+y*.4])};
  const body=new T.Mesh(shape('frame'+[pw,ph,y0],()=>new T.ExtrudeGeometry(new T.Shape(V(out(W))),{depth:.14,bevelEnabled:false}),seen(-.14)),[new T.MeshStandardMaterial({map:(()=>{const t=arabesque((g,w)=>{g.fillStyle='#ede2cf';g.fillRect(0,0,w,w)},paintCols);t.repeat.set(.72,.72);return t})(),roughness:.5}),gold]);body.position.z=-.14;parent.add(body);
  const o=out(W+.2),i=out(W-.02),rim=new T.Shape(V([...o,...i.slice().reverse()]));const r=new T.Mesh(shape('rim'+[pw,ph,y0],()=>new T.ExtrudeGeometry(rim,{depth:.2,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:1}),seen(-.15)),gold);r.position.z=-.15;parent.add(r);
  const cy=y0+.2+ph/2;for(const[e,d,m]of[[.2,.07,gold],[.1,.1,new T.MeshStandardMaterial({color:0x5c1d18,roughness:.6})],[.05,.12,gold]]){const b=new T.Mesh(box(pw+e,ph+e,d,2,.02),m);b.position.set(0,cy,.02);parent.add(b)}
  const pm=new T.MeshBasicMaterial({map});const ph0=new T.Mesh(new T.PlaneGeometry(pw,ph),pm);ph0.position.set(0,cy,.085);parent.add(ph0);
  if(badge){const b=new T.Mesh(new T.CircleGeometry(.3,48),new T.MeshStandardMaterial({map:tex(512,512,(g,w)=>{g.fillStyle='#7c1a1c';g.fillRect(0,0,w,w);g.strokeStyle='#f0cf83';g.lineWidth=16;g.beginPath();g.arc(256,256,238,0,7);g.stroke();g.fillStyle='#f0cf83';star(g,256,256,205);g.lineWidth=6;g.stroke();g.font='700 200px Geologica';g.textAlign='center';g.fillText(badge,256,326)}),roughness:.4,emissive:0x2a1005}));b.position.set(0,sp+.2,.03);parent.add(b)}
  return{W,sp,outline:out(W+.25)}}

// ---------- Outside: a char-bagh at dusk, with a mosque across the water ----------
export function garden(S,still,lite){const up=[];// Trees and kiosks turn their modelled side to the hall.
  // On the right that is a quarter turn, so on both sides the same two of the four sides point to the visitor and up the hall.
  const m4=(x,y,z,s=1,sy=s)=>new T.Matrix4().makeRotationY(x>0?-Math.PI/2:0).scale(new T.Vector3(s,sy,s)).setPosition(x,y,z);
  // The sky is painted by direction, not by its faces, so a few large ones do. It covers what is ahead and to the sides.
  const sky=new T.Mesh(new T.SphereGeometry(160,16,12,Math.PI*1.5-2,4),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0}},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 d;uniform float t;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(vec3(1.25,.50,.19),vec3(.86,.34,.27),smoothstep(-.02,.09,y));c=mix(c,vec3(.24,.21,.36),smoothstep(.07,.24,y));c=mix(c,vec3(.028,.085,.17),smoothstep(.2,.5,y));c=mix(c,vec3(.006,.02,.055),smoothstep(.45,.95,y));
  c+=vec3(1.1,.45,.12)*pow(max(0.,1.-abs(y-.0)*3.2),3.)*pow(max(0.,-v.z),2.)*.6;
  vec2 q=vec2(atan(v.x,-v.z)*3.2,y*11.);float k=fb(q*vec2(1.,1.)+vec2(t*.012,0.));float cl=smoothstep(.47,.74,k)*smoothstep(.0,.08,y)*(1.-smoothstep(.3,.62,y));vec3 cc=mix(vec3(1.5,.62,.34),vec3(.34,.20,.32),smoothstep(.04,.34,y));c=mix(c,cc,cl*.75);
  vec2 g=vec2(atan(v.x,v.z)*60.,asin(clamp(y,-1.,1.))*60.);vec2 id=floor(g);float r=h(id);vec2 f=fract(g)-.5-(vec2(h(id+3.),h(id+9.))-.5)*.6;float st=step(.955,r)*smoothstep(.11,.0,length(f))*smoothstep(.2,.5,y)*(.7+.3*sin(t*1.7+r*90.));c+=st*vec3(1.2,1.15,1.);
  if(y<0.)c=mix(c,vec3(.05,.07,.08),smoothstep(0.,-.05,y));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sky.renderOrder=10;S.add(sky);
  // Crescent and star, high on the left side
  const moon=new T.Mesh(new T.PlaneGeometry(9,9),new T.MeshBasicMaterial({map:tex(256,256,g=>{g.fillStyle='#fff6df';g.beginPath();g.arc(128,128,70,0,7);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(156,112,62,0,7);g.fill()}),transparent:true,fog:false,depthWrite:false}));moon.material.color.setScalar(1.5);
  // On phones the moon is cut out like the end window's screen, so it needs no shader of its own. It then has to follow the sky.
  if(lite){Object.assign(moon.material,{transparent:false,alphaTest:.5,alphaToCoverage:true});moon.renderOrder=11}moon.position.set(-104,46,-112);moon.lookAt(0,2,-20);S.add(moon);
  const lam=(c,e=0)=>new T.MeshLambertMaterial({color:c,emissive:e,fog:false});
  const lawn=lam(0x27503a,0x07130f),stoneM=lam(0xb8694c,0x2a100c),white=lam(0xf0ddd0,0x3a2430),dark=lam(0x1d3f30,0x060f0d),pathM=lam(0xc79a7c,0x2c1712);
  const lit=new T.MeshBasicMaterial({color:new T.Color(0xffb35c).multiplyScalar(1.5),fog:false});
  const domeG=(r,h,fine)=>{const p=[];for(let i=0;i<=16;i++){const t=i/16,a=t*Math.PI*.5;let x=Math.cos(a)*r*(1+.2*Math.sin(Math.min(1,t*2.2)*Math.PI)),y=Math.sin(a)*r*h;if(t>.72)x*=1-(t-.72)*.5;p.push(new T.Vector2(Math.max(.001,x*(i===16?0:1)),y+(t>.86?(t-.86)*r*1.5:0)))}const g=new T.LatheGeometry(p,22);
    // Rings that lie on the line between their neighbours, to less than half a pixel, are dropped. The others keep their shading.
    const keep=[0],off=(a,b)=>{let m=0,at=0;const d=p[b].clone().sub(p[a]),l=d.length();for(let i=a+1;i<b;i++){const q=Math.abs((p[i].x-p[a].x)*d.y-(p[i].y-p[a].y)*d.x)/l;if(q>m){m=q;at=i}}return m>fine?[...off(a,at),...off(at,b)]:[b]};keep.push(...off(0,16));
    const I=[];for(let c=0;c<22;c++)for(let k=1;k<keep.length;k++){const a=c*17+keep[k-1],d=c*17+keep[k],b=a+17,e=d+17;I.push(a,b,d,e,d,b)}g.setIndex(I);return g};
  const put=(g,x,y,z)=>{const o=g.index?g.toNonIndexed():g.clone();o.translate(x,y,z);return o},mrg=a=>mergeGeometries(a);
  const chh=(r,h)=>{const w=[put(domeG(r*.92,1.15,.008),0,h+.16*r,0),put(new T.CylinderGeometry(.03*r,.05*r,.75*r,6),0,h+1.95*r,0),put(new T.CylinderGeometry(r*1.45,r*1.45,.1*r,8),0,h+.1*r,0)];const s=[put(new T.CylinderGeometry(r*1.3,r*1.4,.35*r,8),0,.17*r,0)];for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;s.push(put(new T.CylinderGeometry(.09*r,.1*r,h-.2*r,6),Math.cos(a)*r,h/2+.1*r,Math.sin(a)*r))}return[mrg(w),mrg(s)]};
  // Mosque, modelled once and placed on both sides
  const mosque=()=>{const W=[],St=[];St.push(put(new T.BoxGeometry(38,7.5,8),0,3.75,0),put(new T.BoxGeometry(11.5,11.5,9.4),0,5.75,0),put(new T.BoxGeometry(50,1.2,20),0,.2,2));
  for(let i=-18;i<=18;i+=1.5)St.push(put(new T.BoxGeometry(.8,.9,.4),i,7.9,3.8));
  for(const[x,r,y]of[[0,4.3,13],[-11.5,3.2,8.9],[11.5,3.2,8.9]]){W.push(put(new T.CylinderGeometry(r*.96,r,1.8,24),x,y-.7,-.5),put(domeG(r,1.28,.015),x,y,-.5),put(new T.CylinderGeometry(.05,.14,r*.8,6),x,y+r*1.75,-.5),put(new T.SphereGeometry(r*.07,8,6),x,y+r*1.6,-.5))}
  for(const x of[-21.5,21.5]){St.push(put(new T.CylinderGeometry(1.05,1.45,21,8),x,10.5,2));for(const y of[7.2,14,20.6])W.push(put(new T.CylinderGeometry(1.75,1.2,.7,8),x,y,2));for(let i=0;i<6;i++){const a=i*Math.PI/3;St.push(put(new T.CylinderGeometry(.11,.11,2,5),x+Math.cos(a)*.95,22,2+Math.sin(a)*.95))}W.push(put(domeG(1.3,1.2,.015),x,23,2),put(new T.CylinderGeometry(.03,.07,1.4,5),x,25.6,2))}
  return[mrg(W),mrg(St)]};const along=[-120,-80,-50,-25,0,25,50,80,120],eyes=along.flatMap(x=>[[x,2.4,45],[x,2.4,55],[x,-1.2,45],[x,-1.2,55]]);let both;const part=k=>(both??=mosque())[k],open=from(eyes),
    // The undersides are in the ground or inside another part, but for the topmost balconies.
    out=(n,p)=>open(n,p)&&!(n.y<-.99&&Math.abs(p.y-20.25)>.1),wg=shape('mosque marble',()=>part(0),out),sg=shape('mosque stone',()=>part(1),out);
  const face=(w,h,n)=>tex(n*150,Math.round(n*150*h/w),(g,X,Y)=>{const c=X/n;g.fillStyle='#a65a40';g.fillRect(0,0,X,Y);for(let i=0;i<n;i++){const x=i*c;g.strokeStyle='#ecd9c0';g.lineWidth=5;g.strokeRect(x+12,14,c-24,Y-14);const L=g.createLinearGradient(0,Y*.2,0,Y);L.addColorStop(0,'#5a2a1c');L.addColorStop(1,'#ffbd6a');g.fillStyle=L;g.beginPath();const a=x+c*.2,b=x+c*.8,m=x+c/2,t=Y*.24;g.moveTo(a,Y);g.lineTo(a,Y*.52);g.quadraticCurveTo(a,Y*.33,m,t);g.quadraticCurveTo(b,Y*.33,b,Y*.52);g.lineTo(b,Y);g.fill();g.lineWidth=4;g.stroke()}});
  const fA=new T.MeshBasicMaterial({map:face(36,7,9),fog:false}),fB=new T.MeshBasicMaterial({map:face(10.5,11,1),fog:false});fA.color.setScalar(.72);fB.color.setScalar(.85);
  // Both sides of the hall share every outdoor shape: each is stored once and drawn everywhere in one go.
  const I=(g,m,a)=>{const o=repeat(S,g,m,a);o.userData.far=o.userData.out=true};
  const mosques=[[1,-18],[-1,-34],[1,-78],[-1,-108]].map(([s,z])=>new T.Matrix4().makeRotationY(-s*Math.PI/2).setPosition(s*50,-.6,z));
  I(wg,white,mosques);I(sg,stoneM,mosques);I(put(new T.PlaneGeometry(37,7),0,3.9,4.03),fA,mosques);I(put(new T.PlaneGeometry(10.8,10.8),0,5.7,4.75),fB,mosques);
  // From x metres to the side: always ahead of the visitor, on the left (first) and, turned, on the right.
  const aside=(x,low)=>{const see=from([x-2,x+14].flatMap(X=>[X/3,140].flatMap(z=>[4,1.8,-1.2,-2.6].flatMap(y=>[[X,y,z],[z,y,X]]))));return(n,p)=>see(n,p)&&!(n.y<-.99&&p.y<low)};let kiosk;const kk=k=>(kiosk??=chh(1.5,2.7))[k],cw=shape('kiosk marble',()=>kk(0),aside(23,.6)),cs=shape('kiosk stone',()=>kk(1),aside(23,.6)),tr=[],ch=[],cz=[];
  const cyp=shape('cypress',()=>{const cyp=new T.LatheGeometry([[0,0],[.12,0],[.13,.5],[.62,.9],[.8,2],[.66,3.7],[.36,5.2],[0,6.5]].map(a=>new T.Vector2(...a)),9);{const p=cyp.attributes.position;for(let i=0;i<p.count;i++){const k=1+(Math.sin(i*12.9)*.12);p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k)}cyp.computeVertexNormals()}return cyp},aside(8,.1));
  const flat=(w,h)=>new T.PlaneGeometry(w,h).rotateX(-Math.PI/2),lawns=[],water=[],paths=[];
  for(const s of[1,-1]){const q=(g,list,x,y,z)=>list.push(put(g,s*x,y,z));q(flat(150,290),lawns,81,-.62,-46);
    q(flat(7,250),water,16.5,-.52,-46);for(const x of[12.4,20.6])q(new T.BoxGeometry(1.1,.22,250),paths,x,-.5,-46);for(let z=6;z>-124;z-=32){q(flat(26,5),water,33,-.52,z-6);for(const d of[-3,3])q(new T.BoxGeometry(26,.22,.9),paths,33,-.5,z-6+d)}
    for(let z=6;z>-120;z-=8){tr.push(m4(s*10.4,-.6,z,.62+Math.random()*.12,.66+Math.random()*.1));tr.push(m4(s*23,-.6,z+4,1+Math.random()*.2,1.05+Math.random()*.25))}for(let z=2;z>-126;z-=16)ch.push(m4(s*(28),-.6,z,1.05));for(let z=2;z>-116;z-=8)cz.push([s*16.5,z-2])}
  const wt=new T.ShaderMaterial({fog:false,uniforms:{t:{value:0}},vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`varying vec3 w;uniform float t;void main(){vec3 v=normalize(w-cameraPosition);float r=sin(w.x*3.1+t*1.1+sin(w.z*1.7))*.5+sin(w.z*4.3-t*.9+sin(w.x*2.3))*.5;float y=-v.y+r*.035;vec3 c=mix(vec3(1.1,.45,.2),vec3(.5,.24,.27),smoothstep(.0,.12,y));c=mix(c,vec3(.03,.12,.2),smoothstep(.08,.42,y));c+=pow(max(0.,r),9.)*vec3(.7,.45,.25);gl_FragColor=vec4(c*.85,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});up.push(t=>wt.uniforms.t.value=t);
  for(const[list,m]of[[lawns,lawn],[water,wt],[paths,pathM]]){const o=new T.Mesh(mrg(list),m);o.userData.out=true;S.add(o)}
  I(cyp,dark,tr);I(cw,white,ch);I(cs,stoneM,ch);I(shape('kiosk lamp',()=>new T.SphereGeometry(.24,8,6),aside(23,0)),lit,ch.map(m=>m.clone().multiply(new T.Matrix4().setPosition(0,2,0))));
  // Fountains
  const N=46,fp=new Float32Array(cz.length*N*3),fs=new Float32Array(cz.length*N*2);cz.forEach(([x,z],i)=>{for(let k=0;k<N;k++){const j=i*N+k;fp.set([x,-.5,z],j*3);fs.set([Math.random(),Math.random()*6.28],j*2)}});const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('s',new T.BufferAttribute(fs,2));
  const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:`attribute vec2 s;uniform float t;varying float a;void main(){float l=fract(t*.55+s.x);vec3 p=position;p.y+=l*(1.-l)*7.2;p.x+=cos(s.y)*l*.6;p.z+=sin(s.y)*l*.6;a=1.-l*.6;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=min(9.,75./-v.z);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.82,.66)*a*.42*smoothstep(.5,.1,d),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const fo=new T.Points(fg,fm);fo.frustumCulled=false;fo.userData.far=true;S.add(fo);up.push(t=>fm.uniforms.t.value=t);
  // Birds going home
  const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute([0,0,.22,0,0,-.22,1,.0,-.1, 0,0,-.22,0,0,.22,-1,0,-.1],3));const BN=22,birds=tinted(new T.InstancedMesh(bg,new T.MeshBasicMaterial({vertexColors:true,color:0x1a1420,side:T.DoubleSide,fog:false}),BN)),bo=new T.Object3D();birds.frustumCulled=false;birds.userData.far=true;S.add(birds);const bd=Array.from({length:BN},(_,i)=>({s:i%2?1:-1,o:Math.random()*8,x:(Math.random()-.5)*12,y:(Math.random()-.5)*5,z:Math.random()*16}));
  up.push(t=>{bd.forEach((b,i)=>{const z=30-((t*2.2+b.z+(b.s>0?50:0))%150);bo.position.set(b.s*(33+b.x),15+b.y+Math.sin(t*.4+b.o),z);bo.rotation.z=Math.sin(t*.5+b.o)*.15;const f=.45+.55*Math.abs(Math.sin(t*4+b.o));bo.scale.set(.55*f,.55,.55);bo.updateMatrix();birds.setMatrixAt(i,bo.matrix)});birds.instanceMatrix.needsUpdate=true});
  return(t,cam)=>{sky.position.copy(cam.position);sky.material.uniforms.t.value=t;up.forEach(f=>f(t))}}
