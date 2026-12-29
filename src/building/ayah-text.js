// The words of the ayat. They are live text on a canvas of their own above the scene, so they are razor sharp whatever
// resolution the 3D scene has dropped to, and the floor never mirrors them.
import * as T from "three";
import { note } from "../graphics/shapes.js";

// Every ayah is set in a Quranic face and placed by its measured ink,
// so no letter or mark can touch the line above, the line below or the border.
const QURAN_FONT = '"Scheherazade New"';
const ink = (g, t) => {
  const m = g.measureText(t);
  return { w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent };
};

// The ayat are drawn as live vector text on their own canvas, always at the full pixel
// density of the screen, whatever resolution the 3D scene has dropped to. Each item sits on
// a wall at p; it is shown only while it is close enough to read and nothing is in front.
export const createAyahText = (el, items) => {
  const g = el.getContext("2d");
  const U = 200;
  const m = document.createElement("canvas").getContext("2d");
  let D = 1;
  let W = 0;
  let H = 0;
  let nav = [];
  let age = 0;

  // Lay each block out once, in units of 1/200 m, by measured ink. The first is needed at once; the others are
  // worked out after the hall opens, or on the spot if a visitor gets there sooner.
  const lay = (it) => {
    if (!it.lines) Object.assign(it, document.fonts.check("600 100px " + QURAN_FONT, "بِسْمِ ٱللَّهِ") ? note("ayah " + it.ar, () => measure(it)) : measure(it));
  };
  const measure = (it0) => {
    const it = { ...it0 };
    const was = Object.keys(it);
    m.direction = "rtl";
    m.textAlign = "center";
    const w = it.w * U;
    const h = it.h * U;

    // Letters scale evenly: measure once at a large size, jump close to the answer, then confirm it below.
    m.font = `600 300px ${QURAN_FONT}`;
    const big = it.ar.map((t) => ink(m, t));
    const need = Math.max(1, big.reduce((a, k) => a + k.a + k.d, 60 * (big.length - 1)) / h, ...big.map((k) => k.w / w));
    let s = Math.min(300, Math.floor(300 / need) + 2);
    let K;
    let gap;
    for (; ; s -= 1) {
      m.font = `600 ${s}px ${QURAN_FONT}`;
      K = it.ar.map((t) => ink(m, t));
      gap = s * 0.2;
      const tall2 = K.reduce((a, k) => a + k.a + k.d, gap * (K.length - 1));
      if (tall2 <= h && K.every((k) => k.w <= w)) break;
    }
    const tall = K.reduce((a, k) => a + k.a + k.d, gap * (K.length - 1));
    let y = -tall / 2;
    it.arFont = `600 ${s}px ${QURAN_FONT}`;
    it.arW = Math.max(...K.map((k) => k.w)) / U;
    it.lines = it.ar.map((t, i) => {
      const k = K[i];
      const o = [t, (k.l - k.r) / 2, y + k.a];
      y += k.a + k.d + gap;
      return o;
    });
    m.direction = "ltr";
    let e = it.es * U;
    let L;
    const words = it.en.split(" ");
    for (; ; e *= 0.97) {
      m.font = `600 ${e}px Geologica`;
      const wd = (t) => m.measureText(t).width;
      L = [it.en];
      if (wd(it.en) > it.ew * U) {
        let best = 1e9;
        for (let i = 1; i < words.length; i++) {
          const a = words.slice(0, i).join(" ");
          const b = words.slice(i).join(" ");
          const d = Math.max(wd(a), wd(b));
          if (d < best) {
            best = d;
            L = [a, b];
          }
        }
      }
      if (L.every((l) => wd(l) <= it.ew * U)) break;
    }
    it.enFont = `600 ${e}px Geologica`;
    it.enW = Math.max(...L.map((l) => m.measureText(l).width)) / U;
    it.enLines = L.map((l, i) => [l, 0, (i - (L.length - 1) / 2) * e * 1.2]);
    return Object.fromEntries(Object.entries(it).filter(([k]) => !was.includes(k)));
  };
  lay(items[0]);
  const v = new T.Vector3();
  const px = (cam, x, y, z) => {
    v.set(x, y, z).project(cam);
    return [(v.x + 1) / 2 * W * D, (1 - v.y) / 2 * H * D];
  };
  const block = (cam, x, y, z, font, col, lines, rtl) => {
    const c = px(cam, x, y, z);
    const a = px(cam, x + 0.5, y, z);
    const a2 = px(cam, x - 0.5, y, z);
    const b = px(cam, x, y - 0.25, z);
    const b2 = px(cam, x, y + 0.25, z);
    g.setTransform((a[0] - a2[0]) / U, (a[1] - a2[1]) / U, (b[0] - b2[0]) * 2 / U, (b[1] - b2[1]) * 2 / U, c[0], c[1]);
    g.font = font;
    g.fillStyle = col;
    g.direction = rtl ? "rtl" : "ltr";
    for (const [t, X, Y] of lines) g.fillText(t, X, Y);
  };
  const st = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  let dirty = true;
  const menu = [...document.querySelectorAll("header a")].filter((e) => e.offsetWidth);

  // 1 while a line is below the menu or fits between its words, 0 before it would touch them.
  const clear = (cam, it, top, wide, nav2) => {
    const l = px(cam, -wide / 2, top, it.z);
    const r = px(cam, wide / 2, top, it.z);
    const y = Math.min(l[1], r[1]) / D;
    let k = 1;
    for (const b of nav2) {
      const side = Math.max(b.left - r[0] / D, l[0] / D - b.right);
      k = Math.min(k, Math.max(st(b.bottom - 7, b.bottom + 4, y), st(2, 10, side)));
    }
    return k;
  };
  return {
    size(w, h) {
      D = Math.min(3, Math.max(1, devicePixelRatio || 1));
      W = w;
      H = h;
      age = 0;
      el.width = Math.round(w * D);
      el.height = Math.round(h * D);
    },

    // An ayah is gone before it can slide up behind the menu.
    items,
    async rest(wait) {
      for (const it of items) {
        lay(it);
        await wait();
      }
    },
    draw(cam) {
      if (!(age++ % 20)) nav = menu.map((e) => e.getBoundingClientRect());
      if (dirty) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, el.width, el.height);
        dirty = false;
      }
      cam.updateMatrixWorld();
      for (const it of items) {
        const d = cam.position.z - it.z;
        if (d <= 0 || d >= it.from || d <= it.till - 1.5) {
          it.a = 0;
          continue;
        }
        lay(it);
        const a = d > 0 ? (1 - st(it.from - 2.5, it.from, d)) * st(it.till - 1.5, it.till, d) * Math.min(clear(cam, it, it.y + it.h / 2, it.arW, nav), clear(cam, it, it.ey + it.es, it.enW, nav)) : 0;
        it.a = a;
        if (a < 0.01) continue;
        dirty = true;
        g.globalAlpha = a;
        g.textAlign = "center";
        g.textBaseline = "alphabetic";
        block(cam, 0, it.y, it.z, it.arFont, it.col, it.lines, true);
        g.textBaseline = "middle";
        block(cam, 0, it.ey, it.z, it.enFont, it.ecol, it.enLines, false);
      }
      g.globalAlpha = 1;
    }
  };
};
