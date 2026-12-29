// The arches across the hall and along its sides, and the mirror-work ceiling.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shape, seenOnWalk } from '../graphics/shapes.js';
import { archWall, archTrim, placed } from './arch-shapes.js';
import { mirrorMosaic } from './patterns.js';
import { BAY, WIDTH, HEIGHT, LENGTH, MIDDLE, CROSS_ARCH, SIDE_ARCH, archesAt, baysAt } from './measurements.js';

// Both sides of a section are one shape, so each side keeps only what can be seen of it.
const bothSides = (g, x) => mergeGeometries([placed(-x, 0, 0, Math.PI / 2), placed(x, 0, 0, -Math.PI / 2)].map((m) => g.clone().applyMatrix4(m)));

export function buildArches(hall) {
  const { wall, marble } = hall.materials;
  const across = shape('cross', () => archWall(WIDTH, HEIGHT, CROSS_ARCH.width, CROSS_ARCH.spring, 0.8, 0.14), seenOnWalk);
  const acrossTrim = shape('trim', () => archTrim(CROSS_ARCH.width, CROSS_ARCH.spring, 0.14, 0.08).translate(0, 0, 0.4), seenOnWalk);
  const side = shape('side', () => bothSides(archWall(BAY, HEIGHT, SIDE_ARCH.width, SIDE_ARCH.spring, 0.7, 0.12), WIDTH / 2 + 0.7), seenOnWalk);
  const sideTrim = shape('sTrim', () => bothSides(archTrim(SIDE_ARCH.width, SIDE_ARCH.spring, 0.12, 0.06), WIDTH / 2), seenOnWalk);

  hall.repeat(across, wall, archesAt.map((z) => placed(0, 0, z - 0.4)));
  hall.repeat(acrossTrim, marble, archesAt.map((z) => placed(0, 0, z)));
  hall.repeat(side, wall, baysAt.map((z) => placed(0, 0, z)));
  hall.repeat(sideTrim, marble, baysAt.map((z) => placed(0, 0, z)));

  const mosaic = mirrorMosaic();
  mosaic.repeat.set(2.4, 29.5 / 136 * LENGTH);
  const ceiling = hall.add(new T.PlaneGeometry(WIDTH, LENGTH), new T.MeshStandardMaterial({ color: 0x2a1710, roughness: 0.5, emissive: 0xffffff, emissiveMap: mosaic, emissiveIntensity: 0.85 }), 0, HEIGHT, MIDDLE);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.userData.far = true;
}
