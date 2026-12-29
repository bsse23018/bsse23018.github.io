// Every pattern in the hall. Each one is drawn once with code on a small canvas, so none of them has to be downloaded.
// In the drawing functions g is the canvas pen, w and h its size, x and y a place on it, r a radius.
import * as T from "three";
import { drawnPicture } from "../graphics/drawn-picture.js";
const COLOURS = { ivory: "#efe3cd", ink: "#1a1512", red: "#a3271f", gold: "#c8963e", lapis: "#1d4a78", turq: "#2a8f8d", green: "#2f6b45", ochre: "#d79a2f", rose: "#c8566b" };

// Eight-point star, the motif shared by the stone, the floor and the end window.
export const star = (g, x, y, r) => {
  g.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    const q = i % 2 ? r * 0.765 : r;
    g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
};

const flower = (g, x, y, r, c, mid = COLOURS.ochre, n = 6) => {
  g.fillStyle = c;
  for (let i = 0; i < n; i++) {
    const a = i * Math.PI * 2 / n;
    g.beginPath();
    g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.3, a, 0, 7);
    g.fill();
  }
  g.fillStyle = mid;
  g.beginPath();
  g.arc(x, y, r * 0.24, 0, 7);
  g.fill();
};

const leaf = (g, x, y, a, l, c) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(l * 0.5, -l * 0.32, l, 0);
  g.quadraticCurveTo(l * 0.5, l * 0.32, 0, 0);
  g.fill();
  g.restore();
};

// A curling vine that ends in a flower: the base unit of the arabesque.
function vine(g, x, y, a, r, dir, cols) {
  g.strokeStyle = cols.stem;
  g.lineWidth = cols.w;
  g.beginPath();
  let X = x;
  let Y = y;
  let h = a;
  g.moveTo(X, Y);
  const n = 54;
  for (let i = 0; i < n; i++) {
    const k = i / n;
    h += dir * (0.045 + 0.22 * k * k);
    const s = r * 0.075 * (1 - k * 0.62);
    X += Math.cos(h) * s;
    Y += Math.sin(h) * s;
    g.lineTo(X, Y);
    if (i % 9 === 5) {
      g.stroke();
      leaf(g, X, Y, h - dir * 1.1, r * 0.26 * (1 - k * 0.4), cols.leaf);
      g.strokeStyle = cols.stem;
      g.beginPath();
      g.moveTo(X, Y);
    }
  }
  g.stroke();
  flower(g, X, Y, r * 0.24, cols.flower, cols.mid);
}

export const arabesque = (bg, cols) => {
  const t = drawnPicture(1024, 1024, (g, w) => {
    if (bg) bg(g, w);
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      g.save();
      g.translate(w / 2, w / 2);
      g.scale(sx, sy);
      vine(g, 0, 60, 0.25, 190, 1, cols);
      vine(g, 60, 420, -1, 180, -1, cols);
      vine(g, 330, 60, 1.1, 170, -1, cols);
      vine(g, 440, 430, -2.4, 150, 1, cols);
      g.restore();
    }
    flower(g, w / 2, w / 2, 64, cols.flower, cols.mid, 8);
    for (const [x, y] of [[0, 0], [w, 0], [0, w], [w, w], [w / 2, 0], [w / 2, w], [0, w / 2], [w, w / 2]]) flower(g, x, y, 48, cols.flower, cols.mid, 8);
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
};

export const PAINTED = { stem: COLOURS.green, leaf: COLOURS.green, flower: COLOURS.red, mid: COLOURS.gold, w: 6 };
const borderedMarble = (g, W, H) => {
  g.fillStyle = COLOURS.ivory;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = COLOURS.red;
  g.lineWidth = 6;
  g.strokeRect(9, 9, W - 18, H - 18);
  g.strokeStyle = COLOURS.gold;
  g.lineWidth = 3;
  g.strokeRect(20, 20, W - 40, H - 40);
};

// Blank marble for the walls. The words themselves are drawn by ayah-text.js.
export const ayahMarble = (w, h) => drawnPicture(Math.round(w * 150), Math.round(h * 150), borderedMarble);

// Plain geometric sideStrip for the sides of the arch.
export const sideStrip = () => drawnPicture(143, 1460, (g, W, H) => {
  borderedMarble(g, W, H);
  const n = 13;
  const c = (H - 60) / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = [COLOURS.lapis, COLOURS.red, COLOURS.turq][i % 3];
    const y = 30 + (i + 0.5) * c;
    star(g, W / 2, y, c * 0.38);
    g.fill();
    doubleStar(g, W / 2, y, c * 0.27, COLOURS.ivory, COLOURS.ochre);
  }
});

// Gold goldRoundel for the end window, without its words.
export const goldRoundel = () => drawnPicture(1024, 1024, (g, w) => {
  const c = w / 2;
  g.fillStyle = "#0b2a35";
  g.fillRect(0, 0, w, w);
  const G = g.createLinearGradient(0, 0, w, w);
  G.addColorStop(0, "#ffe3a0");
  G.addColorStop(0.5, "#e0b050");
  G.addColorStop(1, "#ffe9b8");
  g.strokeStyle = G;
  for (const [r, k] of [[498, 16], [406, 5], [394, 2]]) {
    g.lineWidth = k;
    g.beginPath();
    g.arc(c, c, r, 0, 7);
    g.stroke();
  }
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12;
    doubleStar(g, c + Math.cos(a) * 451, c + Math.sin(a) * 451, i % 2 ? 16 : 32, i % 2 ? "#2a8f8d" : "#f0cf83", "#a3271f");
  }
});

// Star and cross redLattice (starLattice): the geometric pattern for the walls. c = cell size.
const doubleStar = (g, x, y, r, a, b) => {
  g.fillStyle = a;
  star(g, x, y, r);
  g.fill();
  g.fillStyle = b;
  star(g, x, y, r * 0.45);
  g.fill();
};

const starLattice = (g, x0, y0, nx, ny, c, k) => {
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (i + 0.5) * c;
    const y = y0 + (j + 0.5) * c;
    g.lineJoin = "miter";
    g.fillStyle = k.star[(i + j) % k.star.length];
    star(g, x, y, c * 0.5);
    g.fill();
    g.strokeStyle = k.line;
    g.lineWidth = c * 0.045;
    g.stroke();
    star(g, x, y, c * 0.3);
    g.fillStyle = k.in;
    g.fill();
    g.lineWidth = c * 0.025;
    g.stroke();
    g.fillStyle = k.line;
    star(g, x, y, c * 0.1);
    g.fill();
  }
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x = x0 + i * c;
    const y = y0 + j * c;
    const q = c * 0.13;
    if ((i === 0 || i === nx || j === 0 || j === ny) && k.clip) continue;
    g.fillStyle = k.gem;
    g.beginPath();
    g.moveTo(x, y - q);
    g.lineTo(x + q, y);
    g.lineTo(x, y + q);
    g.lineTo(x - q, y);
    g.fill();
  }
};

export const redLattice = () => {
  const t = drawnPicture(1024, 1024, (g, w) => {
    g.fillStyle = "#6f2c1e";
    g.fillRect(0, 0, w, w);
    starLattice(g, 0, 0, 4, 4, w / 4, { star: ["#7d3524"], in: "#8d4029", line: "#dcc19a", gem: "#dcc19a" });
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
};

// Glazed glazedTile panel (kashi-kari) in the colours of the Wazir Khan Mosque, geometric only.
export const glazedTile = () => drawnPicture(420, 1560, (g, W, H) => {
  g.fillStyle = COLOURS.lapis;
  g.fillRect(0, 0, W, H);
  const d = (x, y, a) => {
    g.fillStyle = a;
    g.beginPath();
    g.moveTo(x, y - 15);
    g.lineTo(x + 15, y);
    g.lineTo(x, y + 15);
    g.lineTo(x - 15, y);
    g.fill();
  };
  for (let y = 30, i = 0; y < H; y += 60, i++) for (const x of [22, W - 22]) d(x, y, i % 2 ? COLOURS.ivory : COLOURS.ochre);
  for (let x = 90, i = 0; x < W - 60; x += 60, i++) for (const y of [22, H - 22]) d(x, y, i % 2 ? COLOURS.ivory : COLOURS.ochre);
  g.fillStyle = COLOURS.ivory;
  g.fillRect(44, 44, W - 88, H - 88);
  g.fillStyle = "#143a5e";
  g.fillRect(54, 54, W - 108, H - 108);
  g.save();
  g.beginPath();
  g.rect(54, 54, W - 108, H - 108);
  g.clip();
  starLattice(g, 54, 54 - 22, 3, 15, 104, { star: [COLOURS.turq, COLOURS.ochre], in: COLOURS.ivory, line: "#f4ead6", gem: COLOURS.red });
  g.restore();
});

// White marble marbleDado inlaid with one great star.
export const marbleDado = () => drawnPicture(900, 640, (g, W, H) => {
  g.fillStyle = "#e9dfcf";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "#8d5a34";
  g.lineWidth = 8;
  g.strokeRect(22, 22, W - 44, H - 44);
  g.lineWidth = 3;
  g.strokeRect(40, 40, W - 80, H - 80);
  const c = W / 2;
  const y = H / 2;
  for (const [q, a] of [[235, COLOURS.lapis], [212, "#e9dfcf"], [196, COLOURS.red], [150, "#e9dfcf"], [136, COLOURS.green], [84, COLOURS.ochre], [40, "#e9dfcf"]]) {
    g.fillStyle = a;
    star(g, c, y, q);
    g.fill();
  }
  for (const x of [130, W - 130]) for (const [Y, q] of [[y, 62], [y - 165, 40], [y + 165, 40]]) {
    g.fillStyle = COLOURS.lapis;
    star(g, x, Y, q);
    g.fill();
    doubleStar(g, x, Y, q * 0.72, "#e9dfcf", COLOURS.red);
  }
});

// Mirror mosaic for the ceiling (ayina kari), after the Sheesh Mahal in Lahore Fort.
export const mirrorMosaic = () => {
  const t = drawnPicture(1024, 1024, (g, w) => {
    g.fillStyle = "#120b08";
    g.fillRect(0, 0, w, w);
    const n = 4;
    const c = w / n;
    const chip = (f) => {
      const v = Math.random();
      g.fillStyle = v > 0.94 ? "#ffe9bd" : v > 0.7 ? "#8a6338" : v > 0.4 ? "#4c3a2c" : "#2b3b40";
      f();
      g.fill();
    };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = (i + 0.5) * c;
      const y = (j + 0.5) * c;
      for (let ring = 0; ring < 4; ring++) {
        const N = [8, 16, 16, 16][ring];
        const r0 = c * [0.03, 0.13, 0.24, 0.36][ring];
        const r1 = c * [0.12, 0.225, 0.345, 0.47][ring];
        for (let k = 0; k < N; k++) {
          const a = k * 2 * Math.PI / N + 0.02;
          const b = (k + 1) * 2 * Math.PI / N - 0.02;
          const s = k % 2 ? 1 : 0.86;
          chip(() => {
            g.beginPath();
            g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
            g.lineTo(x + Math.cos(a) * r1 * s, y + Math.sin(a) * r1 * s);
            g.lineTo(x + Math.cos(b) * r1, y + Math.sin(b) * r1);
            g.lineTo(x + Math.cos(b) * r0, y + Math.sin(b) * r0);
            g.closePath();
          });
        }
      }
      for (const [a, b] of [[0, 0]]) for (let k = 0; k < 8; k++) {
        const q = k * Math.PI / 4;
        chip(() => star(g, x - c / 2 + Math.cos(q) * c * 0.09, y - c / 2 + Math.sin(q) * c * 0.09, c * 0.05));
      }
    }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
};

// Sandstone blocks of the walls.
export const sandstone = () => {
  const stone = drawnPicture(512, 512, (g, w, h) => {
    g.fillStyle = "#96705f";
    g.fillRect(0, 0, w, h);
    for (const c of ["rgba(255,200,160,.05)", "rgba(40,5,0,.06)"]) {
      g.fillStyle = c;
      for (let i = 0; i < 4500; i++) {
        const s = 1 + Math.random() * 3;
        g.fillRect(Math.random() * w, Math.random() * h, s * 2, s);
      }
    }
    g.strokeStyle = "rgba(50,10,5,.5)";
    g.lineWidth = 2;
    for (let r = 0; r < 4; r++) {
      g.strokeRect(-4, r * 128, w + 8, 128);
      for (let c = 0; c < 2; c++) {
        g.beginPath();
        g.moveTo(c * 256 + r % 2 * 128, r * 128);
        g.lineTo(c * 256 + r % 2 * 128, r * 128 + 128);
        g.stroke();
      }
    }
  });
  stone.wrapS = stone.wrapT = T.RepeatWrapping;
  stone.repeat.set(0.25, 0.25);
  return stone;
};
