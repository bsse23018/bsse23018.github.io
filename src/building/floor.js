// The polished floor and what it reflects.
import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { WALL, wallMap } from '../graphics/baked-light.js';
import { phone } from '../graphics/device.js';
import { WIDTH, LENGTH, MIDDLE } from './measurements.js';

const VERTEX = `uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

// Draws the star inlay of the floor, its light, and the blurred reflection over it. SCREEN is the version for phones, whose
// mirror already holds finished colours.
const FRAGMENT = WALL + `uniform sampler2D tDiffuse;varying vec4 u;varying vec3 w;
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
}`;

export function buildFloor(hall) {
  const floor = new Reflector(new T.PlaneGeometry(WIDTH, LENGTH), {
    textureWidth: 512,
    textureHeight: 512,
    multisample: 2,
    clipBias: 0.002,
    shader: { name: 'floor', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, bk: { value: null } }, vertexShader: VERTEX, fragmentShader: FRAGMENT },
  });
  floor.material.uniforms.bk = wallMap;

  // Phones: the mirror holds the finished picture, exactly as the screen does. Every surface then uses one shader for both,
  // instead of changing over twice in each frame, and the mirror takes half the memory.
  if (phone) {
    const mirror = floor.getRenderTarget();
    mirror.isXRRenderTarget = true;
    Object.assign(mirror.texture, { type: T.UnsignedByteType, colorSpace: T.SRGBColorSpace, internalFormat: 'RGBA8' });
    floor.material.defines = { SCREEN: '' };
  }
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, MIDDLE);
  hall.scene.add(floor);
  hall.shaders.begin([floor]);

  // While the visitor stands still the reflection is kept, like a baked one. A computer refreshes it now and then; a phone
  // takes one last clean picture and holds it, unless something in the hall has changed.
  // A phone mirrors pictures of the hall (see graphics/mirror.js), which is light enough for every frame of a walk.
  // The slowest phones refresh it every second frame.
  const reflection = hall.reflection = {
    changed: true,     // something in the hall looks different, so the reflection must be taken again
    framesAtRest: 0,
    pictures: null,    // on phones: the flat hall that is mirrored instead of the real one
  };
  const takeReflection = floor.onBeforeRender;
  let isFirst = true, turn = 0;
  const isDue = () => {
    const rest = reflection.framesAtRest;
    if (!phone) return rest % 6 === 0;
    return reflection.changed || rest === 1 || (!rest && (!hall.sharpness.isLowest() || turn++ % 2 === 0));
  };
  floor.onBeforeRender = (renderer, scene, camera) => {
    // The very first picture goes out without its reflection: the hall is still fully see-through then, and opens sooner.
    if (isFirst) { isFirst = false; return; }
    if (!isDue()) return;
    reflection.changed = false;
    const { pictures } = reflection;
    if (pictures) pictures.place(camera);
    takeReflection(renderer, pictures ? pictures.scene : scene, camera);
  };
}
