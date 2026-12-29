// The photographs and screenshots of the exhibits. From the doorway a small copy is sharp enough; the full ones arrive after
// the hall is open, nearest stop first. They are unpacked away from the main thread, so the walk does not wait for them.
import * as T from 'three';
import { stops } from '../stops/index.js';
import { unpack } from '../graphics/baked-light.js';
import { phone } from '../graphics/device.js';

export function createPhotos() {
  const waiting = [], of = new Map();
  for (const stop of stops) {
    const own = {};
    for (const [name, { preview }] of Object.entries(stop.photos ?? {})) {
      const picture = own[name] = new T.Texture();
      picture.colorSpace = T.SRGBColorSpace;
      picture.anisotropy = phone ? 4 : 16;
      if (preview) waiting.push(unpack(preview, true).then((image) => {
        Object.assign(picture, image);
        picture.needsUpdate = true;
      }).catch(() => {}));
    }
    of.set(stop, own);
  }
  const loadFull = async (picture, address, renderer) => {
    try {
      const file = await (await fetch(address)).blob();
      const image = await createImageBitmap(file, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
      picture.dispose();
      picture.flipY = false;
      picture.image = image;
      picture.needsUpdate = true;
      renderer.initTexture(picture);
    } catch { /* the small copy stays */ }
  };
  return {
    of: (stop) => of.get(stop),
    previews: Promise.all(waiting),
    async loadAll({ renderer, reflection }) {
      for (const stop of stops) await Promise.all(Object.entries(stop.photos ?? {}).map(async ([name, { full }]) => {
        await loadFull(of.get(stop)[name], full, renderer);
        reflection.changed = true;
      }));
    },
  };
}
