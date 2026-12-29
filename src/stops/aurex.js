// AUREX: the photograph of the award in a carved frame, hung with garlands of roses.
import photo from '../img/aurex.webp';
import photoSmall from '../img/aurex-far.webp';
import { pictureFrame } from '../exhibits/picture-frame.js';
import { layFlowers, garland, heap, rowOfFlowers } from '../exhibits/flowers.js';

export default {
  name: 'AUREX award',
  ayah: { arabic: ['وَمَا تَوْفِيقِىٓ إِلَّا بِٱللَّهِ'], english: 'And my success can only come from Allah (11:88)', fadesAt: 12.6 },
  camera: {
    wide: { side: 0.3, lookAt: [-0.5, 2.2] },
    upright: { side: -1.2, lookAt: [-1.15, 2.55] },
  },
  stand: {
    x: -1.75, width: 4.4, depth: 1.3, turn: 0.26, pictureDepth: 0,
    wide: { x: -2.6, scale: 0.8 },
    upright: { x: -1.8, scale: 0.76 },
  },
  ready: 'before opening',
  photos: { award: { full: photo, preview: photoSmall } },
  build({ stand, photos }) {
    const frame = pictureFrame(stand, photos.award, 3.1, 2.48, 0.46, '1st');
    layFlowers(stand, [
      ...garland(frame.outline, 2.3, 0.085, 0.125, 0.1),
      ...heap(-1.75, 0.5, 30, 0.5, 0.62, 0.15),
      ...heap(1.75, 0.5, 30, 0.5, 0.62, 0.15),
      ...rowOfFlowers(),
    ]);
  },
};
