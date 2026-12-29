// Building parts that every exhibit can use. Each shape is made once and shared (see graphics/shapes.js).
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { shape, front } from '../graphics/shapes.js';

// A box with soft edges: flat faces and one bevel along each edge, 108 triangles instead of 588 and the same look at this size.
export const roundedBox = (width, height, depth, radius) =>
  shape('box' + [width, height, depth, radius], () => new RoundedBoxGeometry(width, height, depth, 1, radius), front);

const roundedRectangle = (w, h, r) => {
  const s = new T.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
};

// The metal body of a phone.
export const phoneBody = (w, h, r) =>
  shape('body' + [w, h, r], () => new T.ExtrudeGeometry(roundedRectangle(w, h, r), { depth: 0.04, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 6 }), front);

// A flat plate with round corners that can carry a picture, such as a phone's screen.
export const roundedPlate = (w, h, r) => {
  const g = new T.ShapeGeometry(roundedRectangle(w, h, r), 10), at = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / w + 0.5, at.getY(i) / h + 0.5);
  return g;
};

// A picture that shines like a screen, whatever light falls on it.
export const litPicture = (map) => new T.MeshBasicMaterial({ map, color: new T.Color().setScalar(0.8) });
