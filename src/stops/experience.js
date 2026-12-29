// Experience: the portrait in a carved frame, with flowers at its feet.
import portrait from '../img/portrait.webp';
import { pictureFrame } from '../exhibits/picture-frame.js';
import { layFlowers, heap } from '../exhibits/flowers.js';

export default {
  name: 'Experience',
  ayah: { arabic: ['وَأَن لَّيْسَ لِلْإِنسَـٰنِ إِلَّا مَا سَعَىٰ'], english: 'That man can have nothing but what he strives for (53:39)', fadesAt: 12.6 },
  camera: {
    wide: { side: -0.3, lookAt: [0.2, 2.2] },
    upright: { side: 1.2, lookAt: [1, 2.5] },
  },
  stand: { x: 1.85, width: 2.9, depth: 1.2, turn: -0.26, scale: 0.9, pictureDepth: 0 },
  ready: 'after opening',
  photos: { portrait: { full: portrait } },
  build({ stand, photos }) {
    pictureFrame(stand, photos.portrait, 1.8, 2.4, 0.46);
    layFlowers(stand, [...heap(-1.12, 0.5, 22, 0.36, 0.5, 0.13), ...heap(1.12, 0.5, 22, 0.36, 0.5, 0.13)]);
  },
};
