// The evening sky with drifting clouds and stars, and the crescent moon.
import * as T from "three";
import { drawnPicture } from "../graphics/drawn-picture.js";
import { phone } from "../graphics/device.js";

export function createSky(S) {
  // The sky is painted by direction, not by its faces, so a few large ones do. It covers what is ahead and to the sides.
  const sky = new T.Mesh(new T.SphereGeometry(160, 16, 12, Math.PI * 1.5 - 2, 4), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 } }, vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec3 d;uniform float t;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(vec3(1.25,.50,.19),vec3(.86,.34,.27),smoothstep(-.02,.09,y));c=mix(c,vec3(.24,.21,.36),smoothstep(.07,.24,y));c=mix(c,vec3(.028,.085,.17),smoothstep(.2,.5,y));c=mix(c,vec3(.006,.02,.055),smoothstep(.45,.95,y));
  c+=vec3(1.1,.45,.12)*pow(max(0.,1.-abs(y-.0)*3.2),3.)*pow(max(0.,-v.z),2.)*.6;
  vec2 q=vec2(atan(v.x,-v.z)*3.2,y*11.);float k=fb(q*vec2(1.,1.)+vec2(t*.012,0.));float cl=smoothstep(.47,.74,k)*smoothstep(.0,.08,y)*(1.-smoothstep(.3,.62,y));vec3 cc=mix(vec3(1.5,.62,.34),vec3(.34,.20,.32),smoothstep(.04,.34,y));c=mix(c,cc,cl*.75);
  vec2 g=vec2(atan(v.x,v.z)*60.,asin(clamp(y,-1.,1.))*60.);vec2 id=floor(g);float r=h(id);vec2 f=fract(g)-.5-(vec2(h(id+3.),h(id+9.))-.5)*.6;float st=step(.955,r)*smoothstep(.11,.0,length(f))*smoothstep(.2,.5,y)*(.7+.3*sin(t*1.7+r*90.));c+=st*vec3(1.2,1.15,1.);
  if(y<0.)c=mix(c,vec3(.05,.07,.08),smoothstep(0.,-.05,y));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
  sky.renderOrder = 10;
  S.add(sky);

  // Crescent and star, high on the left side
  const moon = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshBasicMaterial({ map: drawnPicture(256, 256, (g) => {
    g.fillStyle = "#fff6df";
    g.beginPath();
    g.arc(128, 128, 70, 0, 7);
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    g.arc(156, 112, 62, 0, 7);
    g.fill();
  }), transparent: true, fog: false, depthWrite: false }));
  moon.material.color.setScalar(1.5);

  // On phones the moon is cut out like the end window's screen, so it needs no shader of its own. It then has to follow the sky.
  if (phone) {
    Object.assign(moon.material, { transparent: false, alphaTest: 0.5, alphaToCoverage: true });
    moon.renderOrder = 11;
  }
  moon.position.set(-104, 46, -112);
  moon.lookAt(0, 2, -20);
  S.add(moon);
  return (t, cam) => {
    sky.position.copy(cam.position);
    sky.material.uniforms.t.value = t;
  };
}
