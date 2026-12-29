// The last steps for anything built: give it the baked light, and join what can be drawn together.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { baked } from './baked-light.js';
import { cut, seenOnWalk } from './shapes.js';
import { phone } from './device.js';

// Remembers what belongs to the building itself; it is lit in more detail than what stands in it.
// The marble of the ayat stands a little in front of the walls, so it does not count.
export function rememberBuilding(hall) {
  hall.building = new Set(hall.scene.children.filter((o) => o.isMesh && !hall.ayahPanels.some(({ panel }) => panel === o)));
}

// Every surface gets its baked light. Parts that never move also keep their place in the hall instead of working it out again.
export function giveBakedLight(hall, root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    const where = hall.building.has(o) ? 'shell' : o.userData.out ? 'outside' : '';
    const many = o.isInstancedMesh ? (o.instanceColor ? 2 : 1) : '';
    o.material = Array.isArray(o.material) ? o.material.map((m) => baked(m, where)) : baked(o.material, where, many);
    if (root !== hall.scene) {
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    }
  });
}

// On phones, birds, fountains, leaves and the far garden are too small to see in the floor, so it does not mirror them.
export function leaveSmallThingsOutOfMirror(root) {
  if (phone) root.traverse((o) => {
    if (o.userData.far) o.layers.set(1);
  });
}

// Still parts of an exhibit that share a material become one shape, so each material is drawn in a single go.
// Faces that point away from the whole walk, or lie flat on the stand, are left out.
export function joinStillParts(root) {
  root.updateMatrixWorld(true);
  const facing = new T.Vector3(), middle = new T.Vector3(), back = root.matrixWorld.clone().invert(), byMaterial = new Map();
  const isSeen = (n, p) => !(n.y < -0.99 && p.y > 0.01 && p.y < 0.47)
    && seenOnWalk(facing.copy(n).transformDirection(root.matrixWorld), middle.copy(p).applyMatrix4(root.matrixWorld), 3);
  root.traverse((o) => {
    const canJoin = o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && !o.material.transparent
      && Object.keys(o.geometry.attributes).sort().join() === 'normal,position,uv';
    if (canJoin) byMaterial.set(o.material, [...(byMaterial.get(o.material) || []), o]);
  });
  for (const [material, parts] of byMaterial) {
    if (parts.length < 2) continue;
    const shapes = parts.map((o) => (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(back.clone().multiply(o.matrixWorld)));
    root.add(new T.Mesh(cut(mergeGeometries(shapes), isSeen), material));
    parts.forEach((o) => o.removeFromParent());
  }
}
