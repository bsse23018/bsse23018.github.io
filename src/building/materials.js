// The materials shared by the building and the exhibits. finish() in graphics/finishing.js gives each one the baked light.
import * as T from 'three';
import { sandstone } from './patterns.js';

export function createMaterials() {
  const stone = sandstone();
  stone.wrapS = stone.wrapT = T.RepeatWrapping;
  stone.repeat.set(0.25, 0.25);
  const standard = (settings) => new T.MeshStandardMaterial(settings);
  return {
    wall: standard({ map: stone, roughness: 0.82 }),
    marble: standard({ color: 0xe9dcc8, roughness: 0.45 }),
    brass: standard({ color: 0x6b4a22, metalness: 0.7, roughness: 0.4 }),
    dark: standard({ color: 0x14252c, roughness: 0.35, metalness: 0.5 }),
    gilt: standard({ color: 0xd09a45, metalness: 0.55, roughness: 0.32, emissive: 0x3a2208 }),
    glass: new T.MeshBasicMaterial({ color: 0x040607 }), // the black glass of a phone
  };
}
