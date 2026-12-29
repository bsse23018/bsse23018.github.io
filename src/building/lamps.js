// The hanging lamps, swinging a little. Two shapes serve all of them: the chain, cap and ring as one, and the glass.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shape, seenOnWalk } from '../graphics/shapes.js';
import { placed } from './arch-shapes.js';
import { HEIGHT, lampsAt } from './measurements.js';

// They hang far above, so a chain two points thick needs six sides, and their tops and backs are never seen, even as they swing.
const seenFromBelow = (n, p) => {
  p.y += HEIGHT;
  return [-0.04, 0, 0.04].some((a) => seenOnWalk(new T.Vector3(n.x - a * n.y, n.y + a * n.x, n.z), p));
};

export function buildLamps(hall) {
  const places = lampsAt.map((z) => placed(0, HEIGHT, z));
  const glow = new T.MeshBasicMaterial({ color: new T.Color(0xffb560).multiplyScalar(2.4) });
  const metal = shape('lamp', () => mergeGeometries([
    new T.CylinderGeometry(0.012, 0.012, 2.1, 6, 1, true).translate(0, -1.05, 0),
    new T.ConeGeometry(0.24, 0.22, 8).translate(0, -2.02, 0),
    new T.TorusGeometry(0.22, 0.02, 6, 16).rotateX(Math.PI / 2).translate(0, -2.3, 0),
  ]), seenFromBelow);
  const glass = shape('lamp glass', () => new T.OctahedronGeometry(0.2, 1).translate(0, -2.3, 0), seenFromBelow);
  const parts = [hall.repeat(metal, hall.materials.brass, places), hall.repeat(glass, glow, places)];
  hall.lamps = {
    parts,
    swing(time) {
      lampsAt.forEach((z, i) => {
        const m = places[i].makeRotationZ(Math.sin(time * 0.7 + (lampsAt.length - 1 - i) * 1.3) * 0.018).setPosition(0, HEIGHT, z);
        for (const part of parts) part.setMatrixAt(i, m);
      });
      for (const part of parts) part.instanceMatrix.needsUpdate = true;
    },
  };
}
