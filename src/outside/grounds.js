// The garden on both sides of the hall: lawns, water channels, paths, cypress trees and kiosks.
import * as T from "three";
import { shape, from } from "../graphics/shapes.js";
import { END } from "../building/measurements.js";
import { kiosk, put, join, placeAll, lawnColour, whiteMarble, redStone, cypressGreen, pathColour, lampGlow } from "./outdoor-parts.js";

export function buildGrounds(S) {
  // Trees and kiosks turn their modelled side to the hall.
  // On the right that is a quarter turn, so on both sides the same two of the four sides point to the visitor and up the hall.
  const m4 = (x, y, z, s = 1, sy = s) => new T.Matrix4().makeRotationY(x > 0 ? -Math.PI / 2 : 0).scale(new T.Vector3(s, sy, s)).setPosition(x, y, z);

  // From x metres to the side: always ahead of the visitor, on the left (first) and, turned, on the right.
  const aside = (x, low) => {
    const see = from([x - 2, x + 14].flatMap((X) => [X / 3, 140].flatMap((z) => [4, 1.8, -1.2, -2.6].flatMap((y) => [[X, y, z], [z, y, X]]))));
    return (n, p) => see(n, p) && !(n.y < -0.99 && p.y < low);
  };
  let modelled;
  const kk = (k) => (modelled ??= kiosk(1.5, 2.7))[k];
  const cw = shape("kiosk marble", () => kk(0), aside(23, 0.6));
  const cs = shape("kiosk stone", () => kk(1), aside(23, 0.6));
  const trees = [];
  const kiosks = [];
  const fountains = [];
  const cyp = shape("cypress", () => {
    const cyp2 = new T.LatheGeometry([[0, 0], [0.12, 0], [0.13, 0.5], [0.62, 0.9], [0.8, 2], [0.66, 3.7], [0.36, 5.2], [0, 6.5]].map((a) => new T.Vector2(...a)), 9);
    {
      const p = cyp2.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = 1 + Math.sin(i * 12.9) * 0.12;
        p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
      }
      cyp2.computeVertexNormals();
    }
    return cyp2;
  }, aside(8, 0.1));
  const flat = (w, h) => new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2);
  const lawns = [];
  const water = [];
  const paths = [];
  for (const s of [1, -1]) {
    const q = (g, list, x, y, z) => list.push(put(g, s * x, y, z));
    q(flat(150, 290), lawns, 81, -0.62, -46);
    q(flat(7, 250), water, 16.5, -0.52, -46);
    for (const x of [12.4, 20.6]) q(new T.BoxGeometry(1.1, 0.22, 250), paths, x, -0.5, -46);
    for (let z = 6; z > END - 24.8; z -= 32) {
      q(flat(26, 5), water, 33, -0.52, z - 6);
      for (const d of [-3, 3]) q(new T.BoxGeometry(26, 0.22, 0.9), paths, 33, -0.5, z - 6 + d);
    }
    for (let z = 6; z > END - 20.8; z -= 8) {
      trees.push(m4(s * 10.4, -0.6, z, 0.62 + Math.random() * 0.12, 0.66 + Math.random() * 0.1));
      trees.push(m4(s * 23, -0.6, z + 4, 1 + Math.random() * 0.2, 1.05 + Math.random() * 0.25));
    }
    for (let z = 2; z > END - 26.8; z -= 16) kiosks.push(m4(s * 28, -0.6, z, 1.05));
    for (let z = 2; z > END - 16.8; z -= 8) fountains.push([s * 16.5, z - 2]);
  }
  const waves = new T.ShaderMaterial({ fog: false, uniforms: { t: { value: 0 } }, vertexShader: `varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `varying vec3 w;uniform float t;void main(){vec3 v=normalize(w-cameraPosition);float r=sin(w.x*3.1+t*1.1+sin(w.z*1.7))*.5+sin(w.z*4.3-t*.9+sin(w.x*2.3))*.5;float y=-v.y+r*.035;vec3 c=mix(vec3(1.1,.45,.2),vec3(.5,.24,.27),smoothstep(.0,.12,y));c=mix(c,vec3(.03,.12,.2),smoothstep(.08,.42,y));c+=pow(max(0.,r),9.)*vec3(.7,.45,.25);gl_FragColor=vec4(c*.85,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  for (const [list, m] of [[lawns, lawnColour], [water, waves], [paths, pathColour]]) {
    const o = new T.Mesh(join(list), m);
    o.userData.out = true;
    S.add(o);
  }
  placeAll(S, cyp, cypressGreen, trees);
  placeAll(S, cw, whiteMarble, kiosks);
  placeAll(S, cs, redStone, kiosks);
  placeAll(S, shape("kiosk lamp", () => new T.SphereGeometry(0.24, 8, 6), aside(23, 0)), lampGlow, kiosks.map((m) => m.clone().multiply(new T.Matrix4().setPosition(0, 2, 0))));
  return { fountains, animate(t) {
    waves.uniforms.t.value = t;
  } };
}
