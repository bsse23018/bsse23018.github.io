// The marble stand of a stop. Its measurements are in the stop's own file.
import * as T from 'three';
import { roundedBox } from './parts.js';
import { standAt } from '../building/measurements.js';

export function buildStand(hall, { stand: s }, index) {
  const stand = new T.Group();
  stand.position.set(s.x, 0, standAt(index));
  stand.rotation.y = s.turn;
  hall.add(roundedBox(s.width, 0.42, s.depth, 0.04), hall.materials.marble, 0, 0.21, 0, stand);
  hall.add(new T.BoxGeometry(s.width - 0.24, 0.05, s.depth - 0.24), new T.MeshStandardMaterial({ color: 0x5b2b22, roughness: 0.7 }), 0, 0.44, 0, stand);
  if (s.scale) stand.scale.setScalar(s.scale);
  return stand;
}

// Moves a stand to its place on this kind of screen.
export function placeStand(stand, { stand: s }, upright) {
  const own = upright ? s.upright : s.wide;
  if (!own) return;
  stand.position.x = own.x;
  stand.scale.setScalar(own.scale);
}
