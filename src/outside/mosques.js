// The mosques across the water. One is modelled, and it stands in four places.
import * as T from "three";
import { shape, from } from "../graphics/shapes.js";
import { drawnPicture } from "../graphics/drawn-picture.js";
import { dome, put, join, placeAll, whiteMarble, redStone } from "./outdoor-parts.js";

export function buildMosques(S) {
  // Mosque, modelled once and placed on both sides
  const mosque = () => {
    const W = [];
    const St = [];
    St.push(put(new T.BoxGeometry(38, 7.5, 8), 0, 3.75, 0), put(new T.BoxGeometry(11.5, 11.5, 9.4), 0, 5.75, 0), put(new T.BoxGeometry(50, 1.2, 20), 0, 0.2, 2));
    for (let i = -18; i <= 18; i += 1.5) St.push(put(new T.BoxGeometry(0.8, 0.9, 0.4), i, 7.9, 3.8));
    for (const [x, r, y] of [[0, 4.3, 13], [-11.5, 3.2, 8.9], [11.5, 3.2, 8.9]]) {
      W.push(put(new T.CylinderGeometry(r * 0.96, r, 1.8, 24), x, y - 0.7, -0.5), put(dome(r, 1.28, 0.015), x, y, -0.5), put(new T.CylinderGeometry(0.05, 0.14, r * 0.8, 6), x, y + r * 1.75, -0.5), put(new T.SphereGeometry(r * 0.07, 8, 6), x, y + r * 1.6, -0.5));
    }
    for (const x of [-21.5, 21.5]) {
      St.push(put(new T.CylinderGeometry(1.05, 1.45, 21, 8), x, 10.5, 2));
      for (const y of [7.2, 14, 20.6]) W.push(put(new T.CylinderGeometry(1.75, 1.2, 0.7, 8), x, y, 2));
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        St.push(put(new T.CylinderGeometry(0.11, 0.11, 2, 5), x + Math.cos(a) * 0.95, 22, 2 + Math.sin(a) * 0.95));
      }
      W.push(put(dome(1.3, 1.2, 0.015), x, 23, 2), put(new T.CylinderGeometry(0.03, 0.07, 1.4, 5), x, 25.6, 2));
    }
    return [join(W), join(St)];
  };
  const along = [-120, -80, -50, -25, 0, 25, 50, 80, 120];
  const eyes = along.flatMap((x) => [[x, 2.4, 45], [x, 2.4, 55], [x, -1.2, 45], [x, -1.2, 55]]);
  let both;
  const part = (k) => (both ??= mosque())[k];
  const open = from(eyes);

  // The undersides are in the ground or inside another part, but for the topmost balconies.
  const out = (n, p) => open(n, p) && !(n.y < -0.99 && Math.abs(p.y - 20.25) > 0.1);
  const wg = shape("mosque marble", () => part(0), out);
  const sg = shape("mosque stone", () => part(1), out);
  const face = (w, h, n) => drawnPicture(n * 150, Math.round(n * 150 * h / w), (g, X, Y) => {
    const c = X / n;
    g.fillStyle = "#a65a40";
    g.fillRect(0, 0, X, Y);
    for (let i = 0; i < n; i++) {
      const x = i * c;
      g.strokeStyle = "#ecd9c0";
      g.lineWidth = 5;
      g.strokeRect(x + 12, 14, c - 24, Y - 14);
      const L = g.createLinearGradient(0, Y * 0.2, 0, Y);
      L.addColorStop(0, "#5a2a1c");
      L.addColorStop(1, "#ffbd6a");
      g.fillStyle = L;
      g.beginPath();
      const a = x + c * 0.2;
      const b = x + c * 0.8;
      const m = x + c / 2;
      const t = Y * 0.24;
      g.moveTo(a, Y);
      g.lineTo(a, Y * 0.52);
      g.quadraticCurveTo(a, Y * 0.33, m, t);
      g.quadraticCurveTo(b, Y * 0.33, b, Y * 0.52);
      g.lineTo(b, Y);
      g.fill();
      g.lineWidth = 4;
      g.stroke();
    }
  });
  const fA = new T.MeshBasicMaterial({ map: face(36, 7, 9), fog: false });
  const fB = new T.MeshBasicMaterial({ map: face(10.5, 11, 1), fog: false });
  fA.color.setScalar(0.72);
  fB.color.setScalar(0.85);
  const mosques = [[1, -18], [-1, -34], [1, -78], [-1, -108]].map(([s, z]) => new T.Matrix4().makeRotationY(-s * Math.PI / 2).setPosition(s * 50, -0.6, z));
  placeAll(S, wg, whiteMarble, mosques);
  placeAll(S, sg, redStone, mosques);
  placeAll(S, put(new T.PlaneGeometry(37, 7), 0, 3.9, 4.03), fA, mosques);
  placeAll(S, put(new T.PlaneGeometry(10.8, 10.8), 0, 5.7, 4.75), fB, mosques);
}
