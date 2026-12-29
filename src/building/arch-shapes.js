// The pointed, cusped Mughal arch, and the walls and trims made from it.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shape, cut } from '../graphics/shapes.js';

const CUSPS = 5; // on each side

// The points of each cusp sit closer together where it bends most: eight of them follow the curve as closely as ten
// evenly spaced ones did.
const BEND = (() => {
  const n = 8, N = 4000, a = [0];
  for (let i = 1; i <= N; i++) a.push(a[i - 1] + Math.sqrt(Math.sin(Math.PI * (i - 0.5) / N)));
  return Array.from({ length: n }, (_, k) => a.findIndex((v) => v >= a[N] * k / n) / N);
})();

// The outline of an opening, from its bottom left over the point to its bottom right.
// spring: the height where the curve begins. bulge: how deep the cusps are.
export function archPoints(width, spring, bulge = 0.36, bend = BEND) {
  const c = width * 0.16, radius = width / 2 + c, end = Math.acos(-c / radius), left = [];
  const at = (t) => {
    const a = Math.PI - (Math.PI - end) * t;
    return [c + Math.cos(a) * radius, spring + Math.sin(a) * radius];
  };
  for (let i = 0; i < CUSPS; i++) {
    const A = at(i / CUSPS), B = at((i + 1) / CUSPS), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy);
    for (const u of bend) {
      const k = Math.sin(Math.PI * u) * l * bulge;
      left.push([A[0] + dx * u - dy / l * k, A[1] + dy * u + dx / l * k]);
    }
  }
  const right = left.slice().reverse().map(([x, y]) => [-x, y]);
  return [[-width / 2, 0], ...left, [0, at(1)[1]], ...right, [width / 2, 0]];
}

const toShape = (points) => new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));

// Of a wall only the front and the inside of the opening can be seen. The opening keeps every point; the front stops behind
// the marble trim, where a rougher edge is covered. The opening reaches the ground, so it is part of the outline.
export function archWall(wallWidth, wallHeight, width, spring, depth, trim) {
  const outline = (arch) => toShape([[-wallWidth / 2, 0], ...arch, [wallWidth / 2, 0], [wallWidth / 2, wallHeight], [-wallWidth / 2, wallHeight]]);
  const opening = cut(new T.ExtrudeGeometry(outline(archPoints(width, spring)), { depth, bevelEnabled: false }),
    (n, p) => Math.abs(n.z) < 0.5 && n.y < 0.99 && Math.abs(p.x) < wallWidth / 2 - 0.05);
  const face = new T.ShapeGeometry(outline(archPoints(width + trim, spring, 0.33, [0, 0.22, 0.5, 0.78]))).toNonIndexed().translate(0, 0, depth);
  return mergeGeometries([opening, face].map((g) => {
    g.clearGroups();
    return g;
  }));
}

// The marble band around an opening.
export function archTrim(width, spring, thickness, depth) {
  const inner = archPoints(width, spring), outer = archPoints(width + thickness * 2, spring, 0.3);
  return new T.ExtrudeGeometry(toShape([...inner, ...outer.reverse()]), { depth, bevelEnabled: false });
}

// The space between an arch and its square frame.
export const spandrel = (width, spring, frameWidth, top) => shape('spandrel' + [width, spring, frameWidth, top], () => {
  const arch = archPoints(width + 0.3, spring, 0.3).slice(1, -1);
  return new T.ShapeGeometry(toShape([[-frameWidth / 2, spring], ...arch, [frameWidth / 2, spring], [frameWidth / 2, top], [-frameWidth / 2, top]]));
});

// A place in the hall, turned around the upright axis.
export const placed = (x, y, z, turn = 0) => new T.Matrix4().makeRotationY(turn).setPosition(x, y, z);
