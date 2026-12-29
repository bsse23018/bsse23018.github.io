// What covers the walls: star lattice, bands, glazed tiles, the inlaid marble at the foot, and the cornice.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { spandrel, placed } from './arch-shapes.js';
import { redLattice, sideStrip, marbleDado, glazedTile } from './patterns.js';
import { WIDTH, LENGTH, MIDDLE, CROSS_ARCH, SIDE_ARCH, archesAt, baysAt } from './measurements.js';

const FRONT = 0.43; // from the middle of an arch across the hall to just in front of its face
const patterned = (map, settings = {}) => new T.MeshStandardMaterial({ map, roughness: 0.5, ...settings });

// Puts a flat shape on both side walls, in every section. along: places within the section.
const onSideWalls = (hall, g, material, along, y, off = 0.02) => hall.repeat(g, material, baysAt.flatMap((z) => along.flatMap((d) => [
  placed(-WIDTH / 2 + off, y, z + d, Math.PI / 2),
  placed(WIDTH / 2 - off, y, z + d, -Math.PI / 2),
])));

// Star lattice around the arches.
export function buildLattice(hall) {
  const lattice = redLattice();
  lattice.repeat.set(0.42, 0.42);
  const material = new T.MeshStandardMaterial({ map: lattice, roughness: 0.7 });
  hall.repeat(spandrel(CROSS_ARCH.width, CROSS_ARCH.spring, 8.3, 7.67), material, archesAt.map((z) => placed(0, 0, z + 0.42)));
  onSideWalls(hall, spandrel(SIDE_ARCH.width, SIDE_ARCH.spring, 5.6, 6.9), material, [0], 0);
  hall.lattice = lattice;
}

// The strips beside the arches across the hall, and the band above them.
export function buildBands(hall) {
  hall.repeat(new T.PlaneGeometry(0.62, 6.35), patterned(sideStrip()), archesAt.flatMap((z) => [placed(4.46, 4.49, z + FRONT), placed(-4.46, 4.49, z + FRONT)]));
  const band = hall.lattice.clone();
  band.repeat.set(12, 0.9);
  hall.repeat(new T.PlaneGeometry(9.5, 0.7), patterned(band), archesAt.map((z) => placed(0, 8.02, z + FRONT)));
}

// Marble dado, glazed tile panels, cornice.
export function buildTiles(hall) {
  const dado = patterned(marbleDado(), { roughness: 0.35 });
  hall.repeat(new T.PlaneGeometry(1.5, 1.07), dado, archesAt.flatMap((z) => [placed(4.62, 0.66, z + FRONT), placed(-4.62, 0.66, z + FRONT)]));
  onSideWalls(hall, new T.PlaneGeometry(0.68, 2.53), patterned(glazedTile(), { roughness: 0.22 }), [-3.2, 3.2], 3.1);
  onSideWalls(hall, new T.PlaneGeometry(0.9, 0.64), dado, [-3.14, 3.14], 0.5);
  const ledges = [[8.62, 0.16, 0.3], [8.8, 0.12, 0.44], [7.05, 0.08, 0.1]]; // y, height, depth
  hall.add(mergeGeometries([-1, 1].flatMap((side) => ledges.map(([y, h, d]) => new T.BoxGeometry(d, h, LENGTH).translate(side * (WIDTH / 2 - d / 2), y, MIDDLE)))), hall.materials.marble);
}
