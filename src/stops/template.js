// A starting point for a new project: one screenshot on a framed screen. This file is not part of the site.
// Copy it to a new name, fill in every place marked CHANGE, and add the new file to index.js in this folder.
// The full steps are under "Adding a project" in HANDOVER.md. Every field is explained in README.md in this folder.
import * as T from 'three';
import screenshot from '../img/edustream-app.webp'; // CHANGE: your picture in src/img/, as WebP
import { roundedBox, litPicture } from '../exhibits/parts.js';

const PICTURE = { width: 1109, height: 726 }; // CHANGE: the size of your picture in pixels
const SCREEN = 2.7;                           // width of the screen in the hall, in metres

export default {
  name: 'Project name', // CHANGE: shown on the "Next" button
  // CHANGE: copy the exact wording from Tanzil or Quran.com, never from memory. index.html must hold the same words.
  ayah: { arabic: [''], english: '' },
  // For a stand on the right. For one on the left, turn the signs of side, the first number of lookAt, x and turn around.
  // Neighbours stand on opposite sides.
  camera: {
    wide: { side: -0.3, lookAt: [0.5, 2.2] },
    upright: { side: 1.2, lookAt: [1, 2.55] },
  },
  stand: { x: 1.75, width: 3.7, depth: 1.5, turn: -0.26, pictureDepth: -0.2 },
  ready: 'after opening',
  photos: { screenshot: { full: screenshot } },

  build({ stand, photos, add, materials }) {
    const height = SCREEN * PICTURE.height / PICTURE.width, middle = 0.6 + height / 2;
    add(roundedBox(SCREEN + 0.2, height + 0.2, 0.09, 0.03), materials.gilt, 0, middle, -0.2, stand);
    add(new T.PlaneGeometry(SCREEN, height), litPicture(photos.screenshot), 0, middle, -0.15, stand);
  },
};
