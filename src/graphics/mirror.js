// The floor's reflection on phones. Drawing the drawAll hall a second time was the largest cost of walking there, so the floor
// mirrors flat pictures of it instead: each arch, wall, exhibit and lamp is photographed once by "npm run cook" and stands in
// its true place, so the reflection still moves correctly with the visitor. Only what really changes is mirrored live.
import * as T from "three";
import { unpack } from "./baked-light.js";
import { drawAll } from "./shapes.js";
import url from "../img/mirror.webp";
export const fetchMirror = () => unpack(url);
export const AW = 1024;
export const AH = 872;

// Where each picture sits in the file [x, y, width, height], in pixels.
const AT = { cross: [0, 0, 360, 300], end: [368, 0, 360, 300], roof: [736, 0, 280, 204], left: [0, 308, 264, 304], right: [272, 308, 264, 304], slab: [544, 308, 224, 60], lamp: [776, 308, 32, 130], exhibit1: [544, 446, 236, 200], exhibit2: [784, 446, 236, 200], exhibit3: [0, 660, 236, 200], exhibit4: [244, 660, 236, 200], exhibit5: [488, 660, 236, 200], exhibit6: [732, 660, 236, 200] };
const EX = [5.2, 4.4];

// The same tone and colour curve the screen uses (ACES), for the few colours painted here.
const shown = (c, e) => {
  const m = (M, v2) => M.map((r) => r[0] * v2[0] + r[1] * v2[1] + r[2] * v2[2]);
  let v = m([[0.59719, 0.35458, 0.04823], [0.076, 0.90834, 0.01566], [0.0284, 0.13383, 0.83777]], c.map((x) => x * e / 0.6)).map((x) => (x * (x + 0.0245786) - 90537e-9) / (x * (0.983729 * x + 0.432951) + 0.238081));
  return m([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -605e-5], [-327e-5, -0.07276, 1.07602]], v).map((x) => {
    x = Math.min(1, Math.max(0, x));
    return x <= 31308e-7 ? x * 12.92 : 1.055 * x ** 0.41666 - 0.055;
  });
};

export function mirrorHall({ picture, exposure, crossZ, bays, lampZ, slabZ, END, CW, CH, groups }) {
  const map = Object.assign(new T.Texture(), { colorSpace: T.NoColorSpace, anisotropy: 2, flipY: false });
  const ready = picture.then((i) => {
    Object.assign(map, i);
    map.needsUpdate = true;
  }).catch(() => {
  });
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { m: { value: map } },
    vertexShader: `attribute vec3 k;varying vec2 u;varying vec3 tint;varying float fog;
void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.),v=viewMatrix*w;gl_Position=projectionMatrix*v;fog=k.y*smoothstep(12.,74.,-v.z);
float s=k.z>0.?smoothstep(0.,1.,(k.z+.5-(cameraPosition.z-w.z))/2.5):1.;tint=k.x*mix(vec3(.33,.21,.18),vec3(1.),s);if(uv.x<-.5){tint=k;fog=0.;}}`,
    fragmentShader: `uniform sampler2D m;varying vec2 u;varying vec3 tint;varying float fog;
void main(){vec4 t=u.x<-.5?vec4(1.):texture2D(m,u);if(t.a<.5)discard;vec3 c=t.rgb*tint;gl_FragColor=vec4(sqrt(mix(c*c,vec3(.0006,.0061,.0112),fog)),1.);}`
  });

  // A card: four corners (bottom left, bottom right, top right, top left), its picture, brightness, fog, and for the ayah panels the distance at which they light up.
  const sheet = () => {
    const p = [];
    const uv = [];
    const k = [];
    const x = [];
    return {
      add(c, name, tint = 1, fog = 1, from = 0, [a, b, d, e] = [0, 0, 1, 1]) {
        const [X, Y, W, H] = AT[name];
        const n = p.length / 3;
        const U = (t) => (X + 0.5 + t * (W - 1)) / AW;
        const V = (t) => (Y + H - 0.5 - t * (H - 1)) / AH;
        p.push(...c.flat());
        uv.push(U(a), V(b), U(d), V(b), U(d), V(e), U(a), V(e));
        for (let i = 0; i < 4; i++) k.push(tint, fog, from);
        x.push(n, n + 1, n + 2, n, n + 2, n + 3);
      },
      mesh() {
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
        g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
        g.setAttribute("k", new T.Float32BufferAttribute(k, 3));
        g.setIndex(x);
        const o = new T.Mesh(g, mat);
        o.frustumCulled = false;
        return o;
      }
    };
  };
  const M = new T.Scene();
  M.background = new T.Color(0x06141b);
  const face = (x0, x1, y0, y1, z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  const h = sheet();
  const w = CW / 2;
  for (const z of crossZ) {
    h.add(face(-w, w, 0, CH, z + 0.4), "cross");
    h.add(face(-w, w, 0, CH, z - 0.1), "cross", 0.62);
    h.add(face(-w, w, 0, CH, z - 0.4), "cross", 0.5);
  }
  for (const z of slabZ) h.add(face(-3.5, 3.5, 4.61, 6.51, z + 0.16), "slab", 1, 1, z === -2 ? 40 : 17.5);
  for (const z of bays) {
    for (const [d, t] of [[0, 1], [0.35, 0.62], [0.7, 0.5]]) {
      h.add([[-w - d, 0, z + 4], [-w - d, 0, z - 4], [-w - d, CH, z - 4], [-w - d, CH, z + 4]], "left", t);
      h.add([[w + d, 0, z - 4], [w + d, 0, z + 4], [w + d, CH, z + 4], [w + d, CH, z - 4]], "right", t);
    }
    h.add([[-w, CH, z - 4], [w, CH, z - 4], [w, CH, z + 4], [-w, CH, z + 4]], "roof");
  }
  for (const z of lampZ) h.add(face(-0.3, 0.3, 6.7, 9.14, z), "lamp", 1, 0);
  h.add(face(-w, w, 0, CH, END - 0.4), "end", 1, 0);
  M.add(h.mesh());

  // Dusk outside the arches, without its clouds and stars.
  // Its colours are worked out here, once for each corner, so it needs no shader of its own.
  const sg = new T.SphereGeometry(150, 8, 40, 0, Math.PI * 2, 0, Math.PI / 2);
  const sp = sg.attributes.position;
  const sk = new Float32Array(sp.count * 3);
  const su = new Float32Array(sp.count * 2).fill(-1);
  for (let i = 0; i < sp.count; i++) {
    const y = sp.getY(i) / 150;
    const step = (a, b) => T.MathUtils.smoothstep(y, a, b);
    const c = [1.25, 0.5, 0.19];
    for (const [d, a, b] of [[[0.86, 0.34, 0.27], -0.02, 0.09], [[0.24, 0.21, 0.36], 0.07, 0.24], [[0.028, 0.085, 0.17], 0.2, 0.5]]) d.forEach((v, n) => c[n] += (v - c[n]) * step(a, b));
    shown(c, exposure).forEach((v, n) => sk[i * 3 + n] = v);
  }
  sg.setAttribute("k", new T.BufferAttribute(sk, 3));
  sg.setAttribute("uv", new T.BufferAttribute(su, 2));
  const sky = new T.Mesh(sg, mat);
  sky.renderOrder = 10;
  sky.frustumCulled = false;
  M.add(sky);

  // Exhibits: the stand's front and sides in their own planes, and everything on it as one picture.
  const twins = [];
  const follow = (o, from) => {
    o.matrixAutoUpdate = false;
    twins.push([o, from]);
    M.add(o);
    return o;
  };
  for (const [name, [g, W, D, back]] of Object.entries(groups)) {
    const s = sheet();
    const [a, b] = EX;
    const cut = 0.45 / b;
    const u = (x) => x / a + 0.5;
    const y = 0.45;
    s.add([[-W / 2, 0, D / 2], [W / 2, 0, D / 2], [W / 2, y, D / 2], [-W / 2, y, D / 2]], name, 1, 1, 0, [u(-W / 2 + 0.03), 0, u(W / 2 - 0.03), cut]);
    for (const q of [-1, 1]) s.add([[q * W / 2, 0, D / 2], [q * W / 2, 0, -D / 2], [q * W / 2, y, -D / 2], [q * W / 2, y, D / 2]], name, 0.8, 1, 0, [u(q * (W / 2 - 0.12)), 0, u(q * (W / 2 - 0.04)), cut]);
    s.add([[-a / 2, y, back], [a / 2, y, back], [a / 2, b, back], [-a / 2, b, back]], name, 1, 1, 0, [0, cut, 1, 1]);
    follow(s.mesh(), g);
  }
  return {
    scene: M,
    map,
    ready,
    live(o) {
      const t = o.isInstancedMesh ? new T.InstancedMesh(o.geometry, o.material, 0) : new T.Mesh(o.geometry, o.material);
      if (o.isInstancedMesh) {
        t.instanceMatrix = o.instanceMatrix;
        t.instanceColor = o.instanceColor;
        t.count = o.count;
      }
      t.onBeforeRender = o.onBeforeRender;
      t.frustumCulled = false;
      return follow(t, o);
    },
    place(cam) {
      sky.position.set(cam.position.x, 0, cam.position.z);
      for (const [o, from] of twins) {
        let v = true;
        for (let q = from; q; q = q.parent) v &&= q.visible;
        o.visible = v;
        if (v) {
          o.matrix.copy(from.matrixWorld);
          o.matrixWorldNeedsUpdate = true;
          if (o.isInstancedMesh) {
            o.count = from.count;
            o.instanceColor = from.instanceColor;
          }
        }
      }
    }
  };
}

// Takes the pictures. Used only by "npm run cook".
export function photograph({ R, S, shell, slabs, lampSet, ends, groups, END, CW, CH, hidden }) {
  const c = document.createElement("canvas");
  c.width = AW;
  c.height = AH;
  const g = c.getContext("2d");
  const all = S.children.map((o) => [o, o.visible]);
  const fog = [S.fog.near, S.fog.far];
  const bg = S.background;
  S.background = null;
  S.fog.near = 1e5;
  S.fog.far = 1e6;
  R.setClearColor(0, 0);
  const shot = (name, only, w, h, pos, look, up, depth) => {
    const [X, Y, W, H] = AT[name];
    const K = 3;
    const t = new T.WebGLRenderTarget(W * K, H * K, { samples: 4, colorSpace: T.SRGBColorSpace, internalFormat: "RGBA8" });
    t.isXRRenderTarget = true;
    for (const [o] of all) o.visible = only.includes(o);
    const q = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0, depth);
    q.up.set(...up);
    q.position.set(...pos);
    q.lookAt(...look);
    q.layers.enable(1);
    S.updateMatrixWorld(true);
    R.setRenderTarget(t);
    R.clear();
    R.render(S, q);
    const b = new Uint8Array(W * K * H * K * 4);
    R.readRenderTargetPixels(t, 0, 0, W * K, H * K, b);
    R.setRenderTarget(null);
    t.dispose();
    const i = new ImageData(W * K, H * K);
    for (let y = 0; y < H * K; y++) i.data.set(b.subarray((H * K - 1 - y) * W * K * 4, (H * K - y) * W * K * 4), y * W * K * 4);
    const e = document.createElement("canvas");
    e.width = W * K;
    e.height = H * K;
    e.getContext("2d").putImageData(i, 0, 0);
    g.imageSmoothingQuality = "high";
    g.drawImage(e, X, Y, W, H);
  };
  drawAll();
  const hall = [...shell];
  const Yc = CH / 2;
  for (const { panel, glow } of slabs) {
    panel.material.color.set(0xffffff);
    panel.material.emissiveIntensity = glow;
  }
  shot("cross", hall, CW, CH, [0, Yc, -9.45], [0, Yc, -20], [0, 1, 0], 1);
  shot("left", hall, 8, CH, [-4.9, Yc, -6], [-20, Yc, -6], [0, 1, 0], 0.68);
  shot("right", hall, 8, CH, [4.9, Yc, -6], [20, Yc, -6], [0, 1, 0], 0.68);
  shot("roof", hall, CW, 8, [0, 8.1, -6], [0, 20, -6], [0, 0, 1], 1.3);
  shot("slab", [slabs[0].panel], 7, 1.9, [0, 5.56, -1], [0, 5.56, -9], [0, 1, 0], 2);
  shot("lamp", lampSet, 0.6, 2.44, [0, 7.92, -5], [0, 7.92, -9], [0, 1, 0], 2);
  shot("end", ends, CW, CH, [0, Yc, END + 0.5], [0, Yc, -200], [0, 1, 0], 2.5);
  for (const [name, [x]] of Object.entries(groups)) {
    const old = [x.position.clone(), x.rotation.clone(), x.scale.clone()];
    x.scale.setScalar(1);
    x.rotation.set(0, 0, 0);
    x.position.set(0, 0, -6);
    x.traverse((o) => {
      if (hidden.includes(o)) o.visible = false;
    });
    shot(name, [x], EX[0], EX[1], [0, EX[1] / 2, 0], [0, EX[1] / 2, -9], [0, 1, 0], 12);
    hidden.forEach((o) => o.visible = true);
    x.position.copy(old[0]);
    x.rotation.copy(old[1]);
    x.scale.copy(old[2]);
  }
  for (const [o, v] of all) o.visible = v;
  [S.fog.near, S.fog.far] = fog;
  S.background = bg;
  return c.toDataURL("image/png").split(",")[1];
}
