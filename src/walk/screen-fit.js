// Fits the hall and its texts to the screen, whatever its shape.
import * as T from 'three';
import { phone } from '../graphics/device.js';
import { stops } from '../stops/index.js';
import { placeStand } from '../exhibits/stand.js';
import { END, PANEL, panelAt, viewFrom } from '../building/measurements.js';
import { WALK, VIEW } from '../settings.js';

const LAST = stops.length - 1;

// Where the visitor stands at each stop.
const viewsFor = (kind) => stops.map(({ camera }, i) => {
  const { z, fromEnd, side, lookAt } = camera[kind];
  return { z: z ?? (fromEnd ? END + fromEnd : viewFrom(i)), side, lookX: lookAt[0], lookY: lookAt[1] };
});
const views = { wide: viewsFor('wide'), upright: viewsFor('upright') };
export const viewsOf = (hall) => (hall.view.upright ? views.upright : views.wide);

export function createScreenFit(hall, texts) {
  const { view, camera } = hall, probe = new T.PerspectiveCamera(), point = new T.Vector3();
  let isReady = false; // the texts are fitted for the first time after the hall is open
  // How far down the screen a point of the hall is.
  const down = (x, y, z) => {
    point.set(x, y, z).project(probe);
    return (1 - point.y) / 2 * view.height;
  };

  // Each description sits below the ayah of its stop. The lower edge of the ayah's panel is worked out for this screen, and
  // the text (with its dark backing) shrinks until it stays clear of it.
  function fitText(i) {
    if (!i) return;
    const el = texts[i], isLast = i === LAST, { upright, height, shortest } = view, from = viewsOf(hall)[i];
    probe.copy(camera);
    probe.position.set(from.side, WALK.eyeHeight, from.z);
    probe.lookAt(from.lookX, from.lookY, from.z - 7);
    probe.updateMatrixWorld();
    const z = isLast ? END - 0.36 : panelAt(i) + 0.2, y = isLast ? 1.6 : PANEL.y - PANEL.height / 2 - 0.05, half = isLast ? 2.2 : PANEL.width / 2;
    const ayahEnds = isLast && !upright ? height * 0.12 : Math.max(down(-half, y, z), down(half, y, z));
    const bottom = parseFloat(getComputedStyle(el).bottom) || 0, room = shortest - bottom - ayahEnds - 18;
    // Upright phones: the text also gives way a little to keep the exhibit's stand in view.
    let belowStand = 0;
    if (upright && !isLast) {
      const { stand } = hall.stands.find(({ index }) => index === i);
      belowStand = height - bottom - down(stand.position.x, 0.3, stand.position.z + 0.6) - (height - shortest);
    }
    let size = 1;
    el.style.setProperty('--k', size);
    while ((size > 0.66 && el.offsetHeight > room) || (belowStand && size > 0.89 && el.offsetHeight > belowStand)) {
      size = +(size - 0.03).toFixed(2);
      el.style.setProperty('--k', size);
    }
    const lift = Math.min(upright ? 0 : height * 0.2, shortest - bottom - el.offsetHeight - ayahEnds - 4);
    el.style.setProperty('--up', Math.round(Math.max(0, lift)) + 'px');
  }
  const fitTexts = () => texts.forEach((_, i) => fitText(i));

  // Phones: the picture is as tall as the screen without the address bar, so the bar sliding away changes nothing.
  // "shortest" is the shortest view so far; text is fitted to that, so it never meets an ayah.
  function fitAll() {
    hall.measureScreen();
    const { width, height } = view;
    view.shortest = phone ? Math.min(view.shortest || 1e5, innerHeight) : height;
    view.upright = width / height < 0.8;
    for (const { stand, stop } of hall.stands) placeStand(stand, stop, view.upright);
    hall.sharpness.apply();
    hall.reflection.changed = true;
    camera.aspect = width / height;
    camera.fov = view.upright ? VIEW.angleUpright : VIEW.angleWide;
    if (view.upright) camera.setViewOffset(width, height, 0, height * 0.2, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    hall.ayahText.size(width, height);
    if (isReady) fitTexts();
  }
  return {
    fitAll,
    // For the first time, one text at a time.
    async fitTextsFirst(wait) {
      isReady = true;
      for (let i = 1; i < texts.length; i++) {
        await wait();
        fitText(i);
      }
    },
    // The address bar of a phone came or went.
    barMoved() {
      if (innerHeight >= view.shortest) return;
      view.shortest = innerHeight;
      fitTexts();
    },
    forgetShortest() { view.shortest = 0; },
  };
}
