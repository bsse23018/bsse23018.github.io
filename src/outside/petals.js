import * as T from "three";

// Petals and wind. Scrolling raises a gust that crosses the hall from left to right. It picks up
// some of the createPetals lying on the floor and carries them out through the arches, and brings new
// ones in behind it, which flutter down and stay. They are held below the line of sight to the ayat.
const PETAL_COLOURS = [["#7b4bb0", "#c9a8ec"], ["#8a3fa0", "#e58fd0"], ["#d02f8c", "#7a2f9e"], ["#f08ab8", "#fff0f4"], ["#b01e5c", "#f5a3c4"], ["#5b2a86", "#f3e6ff"], ["#c3132b", "#e8495a"], ["#a879d6", "#f6d2e6"]];
function petalGeo() {
  const g0 = new T.PlaneGeometry(1, 1, 4, 5);
  const p = g0.attributes.position;
  for (let k = 0; k < p.count; k++) {
    const u = p.getX(k) * 2;
    const v = p.getY(k) + 0.5;
    const w = Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.8)), 0.75) * 0.42;
    p.setXYZ(k, u * w, v - 0.5 - (v > 0.95 ? (1 - Math.abs(u)) * 0.1 : 0), u * u * 0.13 + (v - 0.5) * (v - 0.5) * 0.5);
  }
  return g0;
}

export function createPetals(parent, n) {
  const L = 26;
  const g0 = petalGeo();
  const g = new T.InstancedBufferGeometry();
  const R = Math.random;
  g.index = g0.index;
  g.setAttribute("position", g0.attributes.position);
  g.instanceCount = n;
  const A = new Float32Array(n * 3);
  const B = new Float32Array(n * 3);
  const Z = new Float32Array(n);
  const X = new Float32Array(n * 3);
  const Q = new Float32Array(n * 3);
  const c = new T.Color();
  const P = [];
  for (let i = 0; i < n; i++) {
    const q = PETAL_COLOURS[R() * PETAL_COLOURS.length | 0];
    c.set(q[0]).toArray(A, i * 3);
    c.set(q[1]).toArray(B, i * 3);
    Z[i] = 0.1 + R() * 0.075;
    P.push({ x: (R() - 0.5) * 8.4, y: 0.03, z: 13 - R() * L, vx: 0, vy: 0, vz: 0, a: -1.45, b: R() * 6.3, wa: 0, wb: 0, air: 0, seen: 0, r: R(), ph: R() * 6.3 });
  }
  const at = (k, a, s) => {
    const b = new T.InstancedBufferAttribute(a, s);
    g.setAttribute(k, b);
    return b;
  };
  at("ca", A, 3);
  at("cb", B, 3);
  at("sz", Z, 1);
  const px = at("p", X, 3);
  const pq = at("q", Q, 3);
  px.setUsage(T.DynamicDrawUsage);
  pq.setUsage(T.DynamicDrawUsage);
  const o = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: `attribute vec3 p,q,ca,cb;attribute float sz;varying vec3 c;varying float f;
  mat3 rx(float a){float k=sin(a),q=cos(a);return mat3(1.,0.,0.,0.,q,k,0.,-k,q);}mat3 ry(float a){float k=sin(a),q=cos(a);return mat3(q,0.,-k,0.,1.,0.,k,0.,q);}
  void main(){mat3 M=ry(q.y)*rx(q.x);vec3 nn=M*vec3(0.,0.,1.);float l=.42+.5*abs(nn.y)+.15*nn.x;c=mix(ca,cb,smoothstep(-.35,.45,position.y))*l*(.75+position.z*1.6);
  vec4 v=viewMatrix*vec4(p+M*position*sz*q.z,1.);f=smoothstep(12.,26.,-v.z);gl_Position=projectionMatrix*v;}`, fragmentShader: `varying vec3 c;varying float f;void main(){gl_FragColor=vec4(mix(c,vec3(.02,.025,.03),f*.8),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
  o.frustumCulled = false;
  parent.add(o);
  let clock = 9;
  let id = 0;
  const stats = { gusts: 0, lifted: 0, left: 0, landed: 0 };
  const enter = (p, ez) => {
    p.x = -5.6 - R() * 2.6;
    p.y = 0.4 + R() * 2.1;
    p.z = ez - 3 - Math.pow(R(), 1.3) * 13;
    p.vx = 3 + R() * 3.5;
    p.vy = 0.3 + R() * 1.1;
    p.vz = (R() - 0.5) * 1.2;
    p.air = 1;
    p.seen = id;
    p.wa = 3 + R() * 6;
    p.wb = (R() - 0.5) * 8;
  };
  const step = (dt, t, cam, speed, cap) => {
    const e = cam.position;
    const v = Math.abs(speed);
    clock += dt;

    // A gust starts as soon as the visitor moves, and again now and then on a long scroll.
    if (v > 0.035 && clock > 4.6) {
      clock = 0;
      id++;
      stats.gusts++;

      // Petals too far off or already passed ride in on the front of the wind.
      for (const p of P) {
        const d = e.z - p.z;
        if (!p.air && (d > 15 || d < 1.2) && R() < 0.8) {
          enter(p, e.z);
          p.x -= R() * 7;
        }
      }
    }
    const blow = clock < 3.1 ? Math.sin(Math.min(1, clock / 0.4) * Math.PI / 2) * (clock < 1.7 ? 1 : Math.max(0, 1 - (clock - 1.7) / 1.4)) : 0;
    const front = -6 + clock * 6.5;
    let air = 0;
    for (let i = 0; i < n; i++) {
      const p = P[i];
      if (!p.air) {
        let d = e.z + 1 - p.z;
        if (d < 0) p.z -= L * Math.ceil(-d / L);
        else if (d > L) p.z += L * Math.floor(d / L);
        if (blow > 0.2 && p.seen !== id && front > p.x) {
          p.seen = id;
          if (R() < 0.55) {
            p.air = 1;
            p.vx = 1 + R() * 2;
            p.vy = 2.3 + R() * 2.6;
            p.vz = (R() - 0.5) * 1.3;
            p.wa = 4 + R() * 7;
            p.wb = (R() - 0.5) * 9;
            stats.lifted++;
          }
        }
      }
      if (p.air) {
        const near2 = e.z - p.z;
        const hi = Math.max(0.05, e.y - 0.21 + Math.max(0, near2) * cap);
        const fl = t * 2.6 + p.ph;
        p.vx += (blow * (2.9 + p.r * 2.6) + Math.sin(fl) * 0.35 - p.vx) * Math.min(1, dt * (blow > 0.05 ? 2.6 : 0.95));
        p.vz += (Math.cos(fl * 0.8) * 0.4 - p.vz) * Math.min(1, dt * 1.4);
        p.vy += (blow * (0.45 + 0.9 * Math.sin(fl * 1.1 + p.x * 0.8)) - 0.55 - p.r * 0.25 - p.vy) * Math.min(1, dt * 1.7);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        if (p.y > hi) {
          p.y += (hi - p.y) * Math.min(1, dt * 9);
          if (p.y > hi + 0.02) p.y = hi + 0.02;
          p.vy = Math.min(0, p.vy);
        }
        p.a += p.wa * dt;
        p.b += p.wb * dt;
        const slow = Math.min(1, dt * 0.8);
        p.wa -= p.wa * slow * 0.6;
        p.wb -= p.wb * slow;
        if (p.y < 0.4 && p.vy < 0) {
          const flat = -1.45 + Math.round((p.a + 1.45) / 6.2832) * 6.2832;
          p.a += (flat - p.a) * Math.min(1, dt * 6);
          p.wa *= 1 - Math.min(1, dt * 5);
        }
        if (p.x > 5.8) {
          stats.left++;
          if (clock < 2.3) enter(p, e.z);
          else {
            p.air = 0;
            p.x = (R() - 0.5) * 8.4;
            p.y = 0.03;
            p.z = e.z + 0.9;
            p.a = -1.45;
          }
        } else if (p.y <= 0.03) {
          p.y = 0.03;
          p.air = 0;
          p.vx = p.vy = p.vz = 0;
          p.a = -1.45;
          stats.landed++;
          if (Math.abs(p.x) > 4.4) p.x = Math.sign(p.x) * (4.4 - R() * 0.8);
        }
      }
      if (p.air) air++;
      const near = e.z - p.z;
      X[i * 3] = p.x;
      X[i * 3 + 1] = p.y;
      X[i * 3 + 2] = p.z;
      Q[i * 3] = p.a;
      Q[i * 3 + 1] = p.b;
      const k = Math.min(1, Math.max(0, (near - 0.9) / 2.3));
      Q[i * 3 + 2] = k * k * (3 - 2 * k);
    }
    stats.air = air;
    px.needsUpdate = pq.needsUpdate = true;
  };
  step.stats = stats;
  step.all = P;
  step.mesh = o;
  return step;
}
