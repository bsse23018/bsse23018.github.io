// What the buildings and gardens outside are made of: colours, domes, and a way to place one shape in many spots.
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { repeat } from "../graphics/shapes.js";
const matt = (c, e = 0) => new T.MeshLambertMaterial({ color: c, emissive: e, fog: false });
export const lawnColour = matt(0x27503a, 0x07130f);
export const redStone = matt(0xb8694c, 0x2a100c);
export const whiteMarble = matt(0xf0ddd0, 0x3a2430);
export const cypressGreen = matt(0x1d3f30, 0x060f0d);
export const pathColour = matt(0xc79a7c, 0x2c1712);
export const lampGlow = new T.MeshBasicMaterial({ color: new T.Color(0xffb35c).multiplyScalar(1.5), fog: false });

// Onion dome: radius, height, and how far its outline may stray from the smooth curve, in metres.
export const dome = (r, h, fine) => {
  const p = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const a = t * Math.PI * 0.5;
    let x = Math.cos(a) * r * (1 + 0.2 * Math.sin(Math.min(1, t * 2.2) * Math.PI));
    let y = Math.sin(a) * r * h;
    if (t > 0.72) x *= 1 - (t - 0.72) * 0.5;
    p.push(new T.Vector2(Math.max(1e-3, x * (i === 16 ? 0 : 1)), y + (t > 0.86 ? (t - 0.86) * r * 1.5 : 0)));
  }
  const g = new T.LatheGeometry(p, 22);

  // Rings that lie on the line between their neighbours, to less than half a pixel, are dropped. The others keep their shading.
  const keep = [0];
  const off = (a, b) => {
    let m = 0;
    let at = 0;
    const d = p[b].clone().sub(p[a]);
    const l = d.length();
    for (let i = a + 1; i < b; i++) {
      const q = Math.abs((p[i].x - p[a].x) * d.y - (p[i].y - p[a].y) * d.x) / l;
      if (q > m) {
        m = q;
        at = i;
      }
    }
    return m > fine ? [...off(a, at), ...off(at, b)] : [b];
  };
  keep.push(...off(0, 16));
  const placeAll2 = [];
  for (let c = 0; c < 22; c++) for (let k = 1; k < keep.length; k++) {
    const a = c * 17 + keep[k - 1];
    const d = c * 17 + keep[k];
    const b = a + 17;
    const e = d + 17;
    placeAll2.push(a, b, d, e, d, b);
  }
  g.setIndex(placeAll2);
  return g;
};

// Moves a shape, ready to be joined with others.
export const put = (g, x, y, z) => {
  const o = g.index ? g.toNonIndexed() : g.clone();
  o.translate(x, y, z);
  return o;
};

export const join = (a) => mergeGeometries(a);

// A small domed kiosk (chhatri): its marble and its stone.
export const kiosk = (r, h) => {
  const w = [put(dome(r * 0.92, 1.15, 8e-3), 0, h + 0.16 * r, 0), put(new T.CylinderGeometry(0.03 * r, 0.05 * r, 0.75 * r, 6), 0, h + 1.95 * r, 0), put(new T.CylinderGeometry(r * 1.45, r * 1.45, 0.1 * r, 8), 0, h + 0.1 * r, 0)];
  const s = [put(new T.CylinderGeometry(r * 1.3, r * 1.4, 0.35 * r, 8), 0, 0.17 * r, 0)];
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * Math.PI / 4;
    s.push(put(new T.CylinderGeometry(0.09 * r, 0.1 * r, h - 0.2 * r, 6), Math.cos(a) * r, h / 2 + 0.1 * r, Math.sin(a) * r));
  }
  return [join(w), join(s)];
};

// Both sides of the hall share every outdoor shape: each is stored once and drawn everywhere in one go.
export const placeAll = (S, g, m, a) => {
  const o = repeat(S, g, m, a);
  o.userData.far = o.userData.out = true;
};
