// The end window: a pierced stone screen (jaali) with the sun behind it, and the gold roundel for the last ayah.
import * as T from 'three';
import { shape, seenOnWalk } from '../graphics/shapes.js';
import { drawnPicture } from '../graphics/drawn-picture.js';
import { star, goldRoundel, ayahMarble } from './patterns.js';
import { WIDTH, HEIGHT, END } from './measurements.js';

export function buildEndWindow(hall) {
  const before = hall.scene.children.length;
  const holes = drawnPicture(1024, 1024, (g, w) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, w);
    const n = 8, c = w / n;
    g.fillStyle = '#000';
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      star(g, i * c, j * c, c * 0.44);
      g.fill();
      star(g, (i + 0.5) * c, (j + 0.5) * c, c * 0.2);
      g.fill();
    }
  }, false);
  holes.wrapS = holes.wrapT = T.RepeatWrapping;
  holes.repeat.set(1.3, 1.09);

  const sunlight = drawnPicture(512, 512, (g, w) => {
    const s = g.createRadialGradient(w / 2, w * 0.55, 10, w / 2, w * 0.55, w * 0.6);
    s.addColorStop(0, '#fff3d6');
    s.addColorStop(0.25, '#ffc777');
    s.addColorStop(0.65, '#e8743c');
    s.addColorStop(1, '#6a2a20');
    g.fillStyle = s;
    g.fillRect(0, 0, w, w);
  });
  const sun = new T.MeshBasicMaterial({ map: sunlight, fog: false });
  sun.color.setScalar(1.7);
  hall.add(new T.PlaneGeometry(WIDTH, HEIGHT), sun, 0, HEIGHT / 2, END - 1.2);
  const screen = new T.MeshStandardMaterial({ color: 0x4a2015, roughness: 0.9, fog: false, alphaTest: 0.5, alphaMap: holes });
  hall.add(new T.PlaneGeometry(WIDTH, HEIGHT), screen, 0, HEIGHT / 2, END - 0.5);

  const roundel = goldRoundel(), plate = ayahMarble(4.3, 1);
  const glowing = (map, more) => new T.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.42, fog: false, ...more });
  hall.ayahPanels.push({ panel: hall.add(new T.PlaneGeometry(4.3, 1), glowing(plate), 0, 2.12, END - 0.38), z: END, lightsUpAt: 24, glow: 0.42 });
  hall.add(new T.CircleGeometry(1.55, 32), glowing(roundel, { roughness: 0.4 }), 0, 4.5, END - 0.4);
  const ring = shape('end ring', () => new T.TorusGeometry(1.58, 0.07, 10, 48).translate(0, 4.5, 0), seenOnWalk);
  hall.add(ring, new T.MeshStandardMaterial({ color: 0xd09a45, metalness: 0.5, roughness: 0.35, emissive: 0x4a2a08, fog: false }), 0, 0, END - 0.4);

  hall.endWindow = { screen, parts: hall.scene.children.slice(before) };
}
