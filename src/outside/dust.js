// Dust in the lamplight.
import * as T from 'three';
import { drawnPicture } from '../graphics/drawn-picture.js';
import { AMOUNTS } from '../settings.js';

export function createDust(scene) {
  const at = new Float32Array(AMOUNTS.dust * 3);
  for (let i = 0; i < AMOUNTS.dust; i++) {
    at[i * 3] = (Math.random() - 0.5) * 10;
    at[i * 3 + 1] = Math.random() * 7;
    at[i * 3 + 2] = 10 - Math.random() * 100;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(at, 3));
  const dot = drawnPicture(32, 32, (pen) => {
    const s = pen.createRadialGradient(16, 16, 0, 16, 16, 16);
    s.addColorStop(0, '#fff');
    s.addColorStop(1, 'transparent');
    pen.fillStyle = s;
    pen.fillRect(0, 0, 32, 32);
  });
  const dust = new T.Points(g, new T.PointsMaterial({ map: dot, color: 0xffc98a, size: 0.045, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  scene.add(dust);
  return (time) => {
    dust.position.y = Math.sin(time * 0.14) * 0.35;
    dust.position.x = Math.sin(time * 0.1) * 0.4;
  };
}
