// Fountains: 46 points of water each, moved by the graphics card.
import * as T from "three";

export function createFountains(S, places) {
  const N = 46;
  const fp = new Float32Array(places.length * N * 3);
  const fs = new Float32Array(places.length * N * 2);
  places.forEach(([x, z], i) => {
    for (let k = 0; k < N; k++) {
      const j = i * N + k;
      fp.set([x, -0.5, z], j * 3);
      fs.set([Math.random(), Math.random() * 6.28], j * 2);
    }
  });
  const fg = new T.BufferGeometry();
  fg.setAttribute("position", new T.BufferAttribute(fp, 3));
  fg.setAttribute("s", new T.BufferAttribute(fs, 2));
  const fm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: `attribute vec2 s;uniform float t;varying float a;void main(){float l=fract(t*.55+s.x);vec3 p=position;p.y+=l*(1.-l)*7.2;p.x+=cos(s.y)*l*.6;p.z+=sin(s.y)*l*.6;a=1.-l*.6;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=min(9.,75./-v.z);gl_Position=projectionMatrix*v;}`, fragmentShader: `varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.82,.66)*a*.42*smoothstep(.5,.1,d),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const fo = new T.Points(fg, fm);
  fo.frustumCulled = false;
  fo.userData.far = true;
  S.add(fo);
  return (t) => {
    fm.uniforms.t.value = t;
  };
}
