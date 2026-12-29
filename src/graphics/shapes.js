// Shapes worked out drawOnlyAhead of time. Arches, frames, rounded boxes and the mosque are the same on every visit, so they are
// made once by "npm run cook" and kept zipped in img/shapes.bin, together with the measured layout of the ayat.
// If the file is missing or a shape is not in it, that shape is simply made on the spot.
import * as T from "three";
import url from "../img/shapes.bin?url";
const cooking = import.meta.env.DEV && /[?&]cook\b/.test(location.search);
const kept = /* @__PURE__ */ new Map();
const notes = {};
export const ready = cooking ? Promise.resolve() : (async () => {
  const r = await fetch(url);
  if (!r.ok) return;
  const b = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const n = new Uint32Array(b, 0, 1)[0];
  const list = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  const d = new Int16Array(b.slice(4 + n));
  Object.assign(notes, list.notes);

  // Numbers are stored as the difference from the one before, which zips far smaller.
  let o = 0;
  const read = (count, size, lo, step) => {
    const a = new Float32Array(count * size);
    for (let s = 0; s < size; s++) {
      let v = 0;
      for (let i = 0; i < count; i++) {
        v = v + d[o++] & 65535;
        a[i * size + s] = lo[s] + v * step[s];
      }
    }
    return a;
  };
  for (const s of list.shapes) {
    const g = new T.BufferGeometry();
    for (const [name, size, lo, step] of s.a) g.setAttribute(name, new T.BufferAttribute(read(s.n, size, lo, step), size));
    const x = new Uint16Array(s.i);
    let v = 0;
    for (let i = 0; i < s.i; i++) x[i] = v = v + d[o++] & 65535;
    g.setIndex(new T.BufferAttribute(x, 1));
    for (const q of s.g) g.addGroup(...q);
    kept.set(s.k, g);
  }
})().catch(() => {
});
const made = cooking && /* @__PURE__ */ new Map();

// The visitor only ever walks forward, so many faces can never be seen, not even in the floor: the backs of boxes, the outside
// of the walls, the far side of the mosque. "seen" says whether a triangle (its facing n, its middle p) can be; the rest go.
export const front = (n) => n.z > -0.99;
export const from = (eyes) => (n, p) => eyes.some(([x, y, z]) => n.x * (x - p.x) + n.y * (y - p.y) + n.z * (z - p.z) > 0);

// The same for things that stand along the hall: the eye is always nearer to the entrance than what it looks at, within 2 m of
// the middle, at eye height or mirrored below the floor, and never looks up steeper than this. x and y are places in the hall.
// Undersides on the floor stay: the soft reflection picks them up where a wall meets the floor.
export const seenOnWalk = (n, p, wide = 2) => [-wide, wide].some((x) => [1.4, 2.1, -1.4, -2.1].some((y) => [Math.abs(p.y - y) / 2.5, 110].some((d) => n.x * (x - p.x) + n.y * (y - p.y) + n.z * d > 0)));
export const cut = (g0, seen) => {
  const g = g0.index ? g0.toNonIndexed() : g0;
  const P = g.attributes.position;
  const v = [0, 1, 2].map(() => new T.Vector3());
  const n = new T.Vector3();
  const p = new T.Vector3();
  const keep = [];
  const groups = [];
  for (const q of g0.groups.length ? g0.groups : [{ start: 0, count: P.count, materialIndex: 0 }]) {
    const s = keep.length;
    for (let i = q.start; i < q.start + q.count; i += 3) {
      v.forEach((a, k) => a.fromBufferAttribute(P, i + k));
      p.copy(v[0]).add(v[1]).add(v[2]).divideScalar(3);
      v[1].sub(v[0]);
      v[2].sub(v[0]);
      n.crossVectors(v[1], v[2]);
      if (n.length() < 1e-9) continue;
      n.normalize();
      if (seen(n, p)) keep.push(i, i + 1, i + 2);
    }
    groups.push([s, keep.length - s, q.materialIndex]);
  }
  const o = new T.BufferGeometry();
  for (const [k, a] of Object.entries(g.attributes)) {
    const w = a.itemSize;
    const b = new Float32Array(keep.length * w);
    keep.forEach((i, j) => {
      for (let c = 0; c < w; c++) b[j * w + c] = a.array[i * w + c];
    });
    o.setAttribute(k, new T.BufferAttribute(b, w));
  }
  if (g0.groups.length) groups.forEach((q) => o.addGroup(...q));
  return o;
};

// Parts that repeat along the hall are drawn in one go, farthest first, so those the visitor has walked past can be left off the end.
// "near" is where each one's far end lies, "side" how far from the middle they all are at least.
const lines = [];
const ray = new T.Vector3();
export const repeat = (parent, g, m, ms) => {
  g.computeBoundingBox();
  let side = 1 / 0;
  const a = ms.map((M) => {
    const b = g.boundingBox.clone().applyMatrix4(M);
    side = Math.min(side, b.min.x > 0 ? b.min.x : b.max.x < 0 ? -b.max.x : 0);
    return [b.min.z, M];
  }).sort((a2, b) => a2[0] - b[0]);
  const o = new T.InstancedMesh(g, m, ms.length);
  a.forEach(([, M], i) => o.setMatrixAt(i, M));
  o.frustumCulled = false;
  parent.add(o);
  lines.push([o, a.map((q) => q[0] - 0.1), side]);
  return o;
};

// Something x to the side can only be seen from as far back as the widest corner of the view reaches it. The mirror looks the same way.
export const drawOnlyAhead = (cam) => {
  let wide = 0;
  for (const [x2, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    ray.set(x2, y, 0.5).applyMatrix4(cam.projectionMatrixInverse).transformDirection(cam.matrixWorld);
    wide = Math.max(wide, ray.z < -0.05 ? Math.abs(ray.x / ray.z) : 1e9);
  }
  const { x, z } = cam.position;
  for (const [o, near, side] of lines) {
    const end = z - Math.max(0, side - Math.abs(x) - 0.1) / wide;
    let n = near.length;
    while (n && near[n - 1] > end) n--;
    o.count = n;
    o.visible = n > 0;
  }
};

// Every one of them again, for the pictures "npm run cook" takes from other places.
export const drawAll = () => {
  for (const [o, near] of lines) {
    o.count = near.length;
    o.visible = true;
  }
};

export const shape = (key, make, seen) => {
  let g = kept.get(key);
  if (!g) {
    g = make();
    if (seen) g = cut(g, seen);
    kept.set(key, g);
    if (cooking) made.set(key, g);
  }
  return g;
};

export const note = (key, make) => notes[key] ?? (notes[key] = make());
if (cooking) window.__cook = async () => {
  const out = [];
  const shapes = [];
  for (const [k, g] of made) {
    const at = Object.entries(g.attributes);
    const n = g.index ? g.index.count : g.attributes.position.count;
    const seen = /* @__PURE__ */ new Map();
    const keep = [];
    const index = [];
    const q = at.map(([name, a]) => {
      const lo = [];
      const step = [];
      for (let s = 0; s < a.itemSize; s++) {
        let l = 1 / 0;
        let h2 = -1 / 0;
        for (let i = 0; i < a.count; i++) {
          const v = a.getComponent(i, s);
          l = Math.min(l, v);
          h2 = Math.max(h2, v);
        }
        if (name === "normal") {
          l = -1;
          h2 = 1;
        }
        lo.push(l);
        step.push((h2 - l) / (name === "normal" ? 254 : 65535) || 0);
      }
      return [name, a.itemSize, lo, step, a];
    });
    for (let i = 0; i < n; i++) {
      const j = g.index ? g.index.getX(i) : i;
      const v = q.flatMap(([, size, lo, step, a]) => Array.from({ length: size }, (_, s) => step[s] ? Math.round((a.getComponent(j, s) - lo[s]) / step[s]) : 0));
      const id = v.join();
      if (!seen.has(id)) {
        seen.set(id, keep.length);
        keep.push(v);
      }
      index.push(seen.get(id));
    }
    let c = 0;
    for (const [, size] of q) {
      for (let s = 0; s < size; s++, c++) {
        let p2 = 0;
        for (const v of keep) {
          out.push(v[c] - p2);
          p2 = v[c];
        }
      }
    }
    let p = 0;
    for (const v of index) {
      out.push(v - p);
      p = v;
    }
    if (keep.length > 65535) throw Error("too many points: " + k);
    shapes.push({ k, n: keep.length, i: n, g: g.groups.map((x) => [x.start, x.count, x.materialIndex]), a: q.map((x) => x.slice(0, 4)) });
  }
  let head = JSON.stringify({ notes, shapes });
  while (new TextEncoder().encode(head).length % 4) head += " ";
  const h = new TextEncoder().encode(head);
  const b = new Uint8Array(4 + h.length + out.length * 2);
  new Uint32Array(b.buffer, 0, 1)[0] = h.length;
  b.set(h, 4);
  b.set(new Uint8Array(new Int16Array(out).buffer), 4 + h.length);
  return { shapes: shapes.length, bytes: btoa(Array.from(b, (v) => String.fromCharCode(v)).join("")) };
};
