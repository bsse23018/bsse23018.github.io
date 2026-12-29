// Nure Asmir: the client's shop on a large framed screen, and on a phone that scrolls through the page by itself.
import * as T from 'three';
import desktop from '../img/nure-desktop.webp';
import desktopSmall from '../img/nure-far.webp';
import phonePage from '../img/nure-phone.webp';
import { roundedBox, phoneBody, roundedPlate, litPicture } from '../exhibits/parts.js';
import { layFlowers, heap } from '../exhibits/flowers.js';

// The phone's page is long, so only one screenful shows. It moves down in steps with a rest at each, then back to the top.
const STEPS = [0, 0.3, 0.62, 1, 1];
const SECONDS_PER_STEP = 3.6;
const smooth = (t) => t * t * (3 - 2 * t);

export default {
  name: 'Nure Asmir',
  ayah: { arabic: ['وَلِبَاسُ ٱلتَّقْوَىٰ ذَٰلِكَ خَيْرٌ'], english: 'The clothing of righteousness\u00a0– that is best (7:26)' },
  camera: {
    wide: { side: -0.3, lookAt: [0.5, 2.2] },
    upright: { side: 1.2, lookAt: [1, 2.55] },
  },
  stand: {
    x: 1.75, width: 4, depth: 1.7, turn: -0.24, pictureDepth: -0.1,
    wide: { x: 2.12, scale: 1.06 },
    upright: { x: 1.42, scale: 0.86 },
  },
  ready: 'before opening',
  photos: { desktop: { full: desktop, preview: desktopSmall }, phone: { full: phonePage } },
  build({ stand, photos, add, materials }) {
    const { gilt, dark, glass, marble } = materials;

    // The large screen, in a gilt frame on two feet.
    const width = 2.72, height = width * 842 / 1360, y = 0.5 + 0.17 + height / 2;
    const screen = new T.Group();
    screen.position.set(-0.42, 0, -0.22);
    stand.add(screen);
    add(roundedBox(width + 0.2, height + 0.2, 0.09, 0.03), gilt, 0, y, -0.02, screen);
    add(roundedBox(width + 0.1, height + 0.1, 0.05, 0.02), dark, 0, y, 0.012, screen);
    add(new T.PlaneGeometry(width, height), litPicture(photos.desktop), 0, y, 0.0385, screen);
    for (const x of [-0.85, 0.85]) {
      add(roundedBox(0.1, 0.2, 0.09, 0.02), gilt, x, 0.55, -0.02, screen);
      add(roundedBox(0.3, 0.04, 0.46, 0.015), gilt, x, 0.485, -0.02, screen);
    }

    // The phone on its holder.
    const w = 0.52, h = 1.08, border = 0.04;
    const phone = new T.Group();
    phone.position.set(1.33, 1.06, 0.42);
    phone.rotation.order = 'YXZ';
    phone.rotation.set(-0.12, -0.12, 0);
    stand.add(phone);
    const metal = new T.MeshStandardMaterial({ color: 0xb9ab98, metalness: 0.5, roughness: 0.35, emissive: 0x2a241c });
    add(phoneBody(w - 0.02, h - 0.02, 0.08), metal, 0, 0, -0.03, phone);
    add(roundedPlate(w - 0.014, h - 0.014, 0.08), glass, 0, 0, 0.0235, phone);
    add(roundedPlate(w - border, h - border, 0.066), litPicture(photos.phone), 0, 0, 0.0245, phone);
    add(roundedPlate(0.13, 0.034, 0.017), glass, 0, h / 2 - 0.05, 0.0255, phone);
    add(roundedBox(0.3, 0.024, 0.12, 0.011), gilt, 0, -h / 2 - 0.016, 0, phone);
    add(roundedBox(0.16, 0.5, 0.022, 0.01), gilt, 0, -h / 2 + 0.24, -0.056, phone);
    const foot = new T.Group();
    foot.position.set(1.33, 0.465, 0.42);
    stand.add(foot);
    add(new T.CylinderGeometry(0.21, 0.225, 0.04, 40), marble, 0, 0.02, 0, foot);
    add(new T.TorusGeometry(0.214, 0.009, 8, 48), gilt, 0, 0.04, 0, foot).rotation.x = Math.PI / 2;

    layFlowers(stand, [...heap(-1.86, 0.5, 16, 0.2, 0.3, 0.12), ...heap(1.88, 0.5, 12, 0.16, 0.24, 0.11)]);

    const shown = (h - border) / (w - border) * 512 / 3085; // how much of the long page fits on the screen
    photos.phone.repeat.y = shown;
    photos.phone.matrixAutoUpdate = true;
    return {
      animate({ time, metres }) {
        if (metres <= -8) return; // the visitor has walked past
        const step = time / SECONDS_PER_STEP % STEPS.length, i = Math.floor(step);
        const from = STEPS[i], to = STEPS[(i + 1) % STEPS.length];
        const moved = smooth(Math.min(1, Math.max(0, (step - i - 0.55) / 0.45)));
        photos.phone.offset.y = (1 - shown) * (1 - (from + (to - from) * moved));
      },
    };
  },
};
