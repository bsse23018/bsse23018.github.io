// Birds going home across the evening sky.
import * as T from "three";
import { tinted } from "../exhibits/flowers.js";

export function createBirds(S) {
  const bg = new T.BufferGeometry();
  bg.setAttribute("position", new T.Float32BufferAttribute([0, 0, 0.22, 0, 0, -0.22, 1, 0, -0.1, 0, 0, -0.22, 0, 0, 0.22, -1, 0, -0.1], 3));
  const BN = 22;
  const birds = tinted(new T.InstancedMesh(bg, new T.MeshBasicMaterial({ vertexColors: true, color: 0x1a1420, side: T.DoubleSide, fog: false }), BN));
  const bo = new T.Object3D();
  birds.frustumCulled = false;
  birds.userData.far = true;
  S.add(birds);
  const bd = Array.from({ length: BN }, (_, i) => ({ s: i % 2 ? 1 : -1, o: Math.random() * 8, x: (Math.random() - 0.5) * 12, y: (Math.random() - 0.5) * 5, z: Math.random() * 16 }));
  return (t) => {
    bd.forEach((b, i) => {
      const z = 30 - (t * 2.2 + b.z + (b.s > 0 ? 50 : 0)) % 150;
      bo.position.set(b.s * (33 + b.x), 15 + b.y + Math.sin(t * 0.4 + b.o), z);
      bo.rotation.z = Math.sin(t * 0.5 + b.o) * 0.15;
      const f = 0.45 + 0.55 * Math.abs(Math.sin(t * 4 + b.o));
      bo.scale.set(0.55 * f, 0.55, 0.55);
      bo.updateMatrix();
      birds.setMatrixAt(i, bo.matrix);
    });
    birds.instanceMatrix.needsUpdate = true;
  };
}
