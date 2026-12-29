// Shaders are the small programs of the graphics card. Getting them ready is the longest work of a first visit, so it starts
// as early as possible and runs beside everything else.
import * as T from 'three';
import { phone } from './device.js';

export function createShaders(hall) {
  const { renderer, scene, camera } = hall;
  const likeEffects = phone ? null : new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType });
  const linked = new Set(), sent = new Set();
  const compile = (roots, target) => {
    renderer.setRenderTarget(target);
    const work = roots.map((root) => renderer.compileAsync(root, camera, scene));
    renderer.setRenderTarget(null);
    renderer.getContext().flush();
    return work;
  };
  return {
    // Starts the work and does not wait for it.
    begin(roots) {
      for (const work of compile(roots, likeEffects)) work.catch(() => {});
    },
    // Done when everything in these groups can be drawn without a stutter.
    prepare: (...roots) => Promise.all(compile(roots, hall.effects?.target ?? null)),
    async link(wait) {
      for (const program of [...renderer.info.programs]) {
        if (linked.has(program)) continue;
        linked.add(program);
        program.getUniforms();
        program.getAttributes();
        await wait();
      }
    },
    // Sends the pictures and patterns to the graphics card one at a time.
    async sendPictures(root, wait) {
      const pictures = new Set();
      root.traverse((o) => {
        for (const material of [o.material].flat()) for (const use of ['map', 'emissiveMap', 'alphaMap']) {
          if (material?.[use]?.image && !sent.has(material[use])) pictures.add(material[use]);
        }
      });
      for (const picture of pictures) {
        sent.add(picture);
        if (phone) picture.anisotropy = 4;
        renderer.initTexture(picture);
        await wait();
      }
    },
  };
}
