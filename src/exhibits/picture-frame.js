// Carved marble and gilt picture pictureFrame with a cusped crest, used for the AUREX photograph and the portrait.
import * as T from "three";
import { shape, seenOnWalk } from "../graphics/shapes.js";
import { drawnPicture } from "../graphics/drawn-picture.js";
import { arabesque, PAINTED, star } from "../building/patterns.js";
import { archPoints } from "../building/arch-shapes.js";
import { roundedBox } from "./parts.js";
const toVectors = (p) => p.map(([x, y]) => new T.Vector2(x, y));

export function pictureFrame(parent, map, pw, ph, y0, badge) {
  const gold = new T.MeshStandardMaterial({ color: 0xd09a45, metalness: 0.55, roughness: 0.32, emissive: 0x3a2208 });
  const W = pw + 0.62;
  const sp = y0 + ph + 0.42;
  const turn = parent.rotation.y;
  const up = new T.Vector3(0, 1, 0);
  const X = parent.position;
  const seen = (dz) => (n, p) => seenOnWalk(n.clone().applyAxisAngle(up, turn), p.clone().setZ(p.z + dz).applyAxisAngle(up, turn).setY(p.y * 0.8).add(X), 3);
  const out = (w) => {
    const a = archPoints(w, 0, 0.4);
    return a.map(([x, y], i2) => i2 === 0 || i2 === a.length - 1 ? [x, y0] : [x, sp + y * 0.4]);
  };
  const body = new T.Mesh(shape("frame" + [pw, ph, y0], () => new T.ExtrudeGeometry(new T.Shape(toVectors(out(W))), { depth: 0.14, bevelEnabled: false }), seen(-0.14)), [new T.MeshStandardMaterial({ map: (() => {
    const t = arabesque((g, w) => {
      g.fillStyle = "#ede2cf";
      g.fillRect(0, 0, w, w);
    }, PAINTED);
    t.repeat.set(0.72, 0.72);
    return t;
  })(), roughness: 0.5 }), gold]);
  body.position.z = -0.14;
  parent.add(body);
  const o = out(W + 0.2);
  const i = out(W - 0.02);
  const rim = new T.Shape(toVectors([...o, ...i.slice().reverse()]));
  const r = new T.Mesh(shape("rim" + [pw, ph, y0], () => new T.ExtrudeGeometry(rim, { depth: 0.2, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 1 }), seen(-0.15)), gold);
  r.position.z = -0.15;
  parent.add(r);
  const cy = y0 + 0.2 + ph / 2;
  for (const [e, d, m] of [[0.2, 0.07, gold], [0.1, 0.1, new T.MeshStandardMaterial({ color: 0x5c1d18, roughness: 0.6 })], [0.05, 0.12, gold]]) {
    const b = new T.Mesh(roundedBox(pw + e, ph + e, d, 0.02), m);
    b.position.set(0, cy, 0.02);
    parent.add(b);
  }
  const pm = new T.MeshBasicMaterial({ map });
  const ph0 = new T.Mesh(new T.PlaneGeometry(pw, ph), pm);
  ph0.position.set(0, cy, 0.085);
  parent.add(ph0);
  if (badge) {
    const b = new T.Mesh(new T.CircleGeometry(0.3, 48), new T.MeshStandardMaterial({ map: drawnPicture(512, 512, (g, w) => {
      g.fillStyle = "#7c1a1c";
      g.fillRect(0, 0, w, w);
      g.strokeStyle = "#f0cf83";
      g.lineWidth = 16;
      g.beginPath();
      g.arc(256, 256, 238, 0, 7);
      g.stroke();
      g.fillStyle = "#f0cf83";
      star(g, 256, 256, 205);
      g.lineWidth = 6;
      g.stroke();
      g.font = "700 200px Geologica";
      g.textAlign = "center";
      g.fillText(badge, 256, 326);
    }), roughness: 0.4, emissive: 0x2a1005 }));
    b.position.set(0, sp + 0.2, 0.03);
    parent.add(b);
  }
  return { W, sp, outline: out(W + 0.25) };
}
