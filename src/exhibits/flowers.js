// Roses, their leaves, and the garlands and heaps they are laid in. One rose is modelled and then drawn many times in many colours.
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
function roseGeo() {
  const parts = [];
  for (const [n, tilt, len, wd, lift] of [[7, 1.12, 1, 0.92, 0], [6, 0.78, 0.82, 0.8, 0.06], [5, 0.42, 0.62, 0.62, 0.12], [3, 0.14, 0.42, 0.44, 0.16]]) for (let i = 0; i < n; i++) {
    const g = new T.PlaneGeometry(1, 1, 2, 2);
    const p = g.attributes.position;
    const c = [];
    for (let k = 0; k < p.count; k++) {
      const u = p.getX(k);
      const v = p.getY(k) + 0.5;
      const w = Math.sin(Math.min(1, 0.16 + v * 0.95) * Math.PI * 0.78) * wd;
      p.setXYZ(k, u * w, v * len, -u * u * 0.5 * len + Math.sin(v * 2.2) * 0.16);
      const s = 0.38 + 0.62 * v;
      c.push(s, s, s);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.rotateX(tilt);
    g.translate(0, lift, 0.03);
    g.rotateY(i * Math.PI * 2 / n + tilt * 3);
    g.deleteAttribute("uv");
    parts.push(g);
  }
  const m = mergeGeometries(parts);
  m.computeVertexNormals();
  return m;
}

function leafGeo() {
  const g = new T.PlaneGeometry(1, 1, 2, 2);
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) {
    const u = p.getX(k);
    const v = p.getY(k) + 0.5;
    p.setXYZ(k, u * Math.sin(v * Math.PI) * 0.55, v, Math.abs(u) * 0.25 + Math.sin(v * 2) * 0.14);
  }
  g.computeVertexNormals();
  return g;
}
const rose = roseGeo();
const leaf = leafGeo();

// From 24 m a rose is about twenty points wide: there each petal needs three triangles instead of eight,
// with its middle fold evened out. Nearer than that the full flower stays: trimming it opened tiny holes.
const roseFar = (() => {
  const g = roseGeo();
  const p = g.attributes.position;
  const I = [];
  for (let k = 0; k < p.count; k += 9) {
    for (const [a, b, m] of [[0, 2, 1], [3, 5, 4]]) {
      const d = ["X", "Y", "Z"].map((c) => (p["get" + c](k + m) - (p["get" + c](k + a) + p["get" + c](k + b)) / 2) * 0.5);
      for (const v of [a, b]) p.setXYZ(k + v, p.getX(k + v) + d[0], p.getY(k + v) + d[1], p.getZ(k + v) + d[2]);
    }
    I.push(k, k + 3, k + 2, k + 3, k + 5, k + 2, k + 3, k + 7, k + 5);
  }
  g.setIndex(I);
  return g;
})();
const beds = [];
export const simplifyFarRoses = (z) => {
  for (const [X, f] of beds) f.geometry = z - X.position.z > 24 ? roseFar : rose;
};
const roseM = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.75 });
const leafM = new T.MeshStandardMaterial({ vertexColors: true, color: 0x3d6b38, side: T.DoubleSide, roughness: 0.8 });

// Leaves and birds carry a plain white colour of their own, so they share the simplifyFarRoses' shader instead of needing two more.
export const tinted = (o) => {
  const g = o.geometry;
  if (!g.attributes.color) g.setAttribute("color", new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
  o.instanceColor = new T.InstancedBufferAttribute(new Float32Array(o.count * 3).fill(1), 3);
  return o;
};
const ROSE_COLOURS = [0xc3132b, 0xc3132b, 0xe0394a, 0xfff4e6, 0xfff4e6, 0xf59a1c, 0xf59a1c, 0xf2a0b0].map((c) => new T.Color(c));

// pts: [x,y,z,size]; flowers face +z with some scatter.
export function layFlowers(parent, pts, leaves = 1.3) {
  const o = new T.Object3D();
  const f = new T.InstancedMesh(rose, roseM, pts.length);
  const n = Math.round(pts.length * leaves);
  const l = tinted(new T.InstancedMesh(leaf, leafM, n));
  const r = () => Math.random() - 0.5;
  pts.forEach(([x, y, z, s], i) => {
    o.position.set(x, y, z);
    o.rotation.set(Math.PI / 2 + r() * 0.9, r() * 3, r() * 0.9);
    o.scale.setScalar(s);
    o.updateMatrix();
    f.setMatrixAt(i, o.matrix);
    f.setColorAt(i, ROSE_COLOURS[Math.random() * ROSE_COLOURS.length | 0]);
  });
  for (let i = 0; i < n; i++) {
    const [x, y, z, s] = pts[i % pts.length];
    o.position.set(x + r() * s, y + r() * s, z - s * 0.25);
    o.rotation.set(r() * 1.2, r() * 1.2, Math.random() * 6.3);
    o.scale.setScalar(s * 1.7);
    o.updateMatrix();
    l.setMatrixAt(i, o.matrix);
  }
  f.frustumCulled = l.frustumCulled = false;
  l.userData.far = true;
  parent.add(l, f);
  beds.push([parent, f]);
}

const scatter = (a) => (Math.random() - 0.5) * a;

// Places for flowers in a line along an outline, above a height.
export function garland(o, from, step, size, spread) {
  const P = [];
  let c = 0;
  for (let i = 1; i < o.length; i++) {
    const [a, b] = o[i - 1];
    const [x, y] = o[i];
    const l = Math.hypot(x - a, y - b);
    for (c += l; c > step; c -= step) {
      const k = 1 - (c - step) / l;
      const Y = b + (y - b) * k;
      if (Y > from) P.push([a + (x - a) * k + scatter(spread), Y + scatter(spread), 0.1 + Math.random() * 0.08, size * (0.75 + Math.random() * 0.5)]);
    }
  }
  return P;
}

// Places for flowers in a heap: middle x and y, how many, half width, height, size of a flower.
export const heap = (x, y, n, w, h, s) => Array.from({ length: n }, () => {
  const a = Math.random() * Math.PI;
  const q = Math.sqrt(Math.random());
  return [x + Math.cos(a) * q * w, y + Math.sin(a) * q * h, 0.32 + Math.random() * 0.22, s * (0.75 + Math.random() * 0.5)];
});

export const rowOfFlowers = () => Array.from({ length: 22 }, (_, i) => [-1.25 + i * 0.12, 0.52 + scatter(0.06), 0.5, 0.1]);
