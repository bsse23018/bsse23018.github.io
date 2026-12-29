// The marble panels over the arches, and the ayat that stand on them. The wording is in the stops' own files.
import * as T from 'three';
import { stops } from '../stops/index.js';
import { ayahMarble } from './patterns.js';
import { createAyahText } from './ayah-text.js';
import { placed } from './arch-shapes.js';
import { END, PANEL, panelAt } from './measurements.js';

const READABLE_FROM = 17.5; // metres
const onPanels = stops.slice(0, -1); // the last ayah is in the end window

export function buildAyahPanels(hall) {
  const { width, height, y } = PANEL, marble = ayahMarble(width, height);
  const places = onPanels.map((_, i) => panelAt(i));
  onPanels.forEach((stop, i) => {
    const material = new T.MeshStandardMaterial({ map: marble, roughness: 0.5, emissive: 0xffffff, emissiveMap: marble, emissiveIntensity: 0.34 });
    const panel = hall.add(new T.PlaneGeometry(width, height), material, 0, y, places[i] + 0.16);
    hall.ayahPanels.push({ panel, z: places[i], lightsUpAt: stop.ayah.readableFrom ?? READABLE_FROM, glow: 0.34 });
  });
  hall.repeat(new T.BoxGeometry(width + 0.1, height, 0.3), hall.materials.marble, places.map((z) => placed(0, y, z)));
  hall.repeat(new T.BoxGeometry(width, 0.09, 0.42), new T.MeshStandardMaterial({ color: 0x7d3524, roughness: 0.7 }), places.flatMap((z) => [placed(0, y - height / 2, z), placed(0, y + height / 2, z)]));
}

// w, h: the space for the Arabic. ew, es: width and letter size of the English. ey: its height on the wall.
export function buildAyahText(hall) {
  hall.ayahText = createAyahText(document.getElementById('ayat'), stops.map(({ ayah }, i) => i < onPanels.length
    ? {
      ar: ayah.arabic, en: ayah.english, z: panelAt(i) + 0.17,
      y: PANEL.y + 0.3, w: 4.1, h: 0.92, col: '#120d0a',
      ey: PANEL.y - 0.53, ew: ayah.englishWidth ?? 4.9, es: ayah.englishSize ?? 0.25, ecol: '#5a1510',
      from: ayah.readableFrom ?? READABLE_FROM, till: ayah.fadesAt ?? 11,
    }
    : {
      ar: ayah.arabic, en: ayah.english, z: END - 0.36,
      y: 4.5, w: 1.78, h: 1.6, col: '#ffdc92',
      ey: 2.12, ew: 3.7, es: 0.25, ecol: '#4a120d',
      from: 24, till: 2,
    }));
}

// A panel lights up as the visitor comes near it.
const shaded = new T.Color(0x5d3a2b), lit = new T.Color(1, 1, 1);
const smooth = (t) => t * t * (3 - 2 * t);
export function lightPanels(hall, z) {
  for (const { panel, z: at, lightsUpAt, glow } of hall.ayahPanels) {
    const k = smooth(Math.min(1, Math.max(0, (lightsUpAt + 0.5 - (z - at)) / 2.5)));
    panel.material.color.lerpColors(shaded, lit, k);
    panel.material.emissiveIntensity = glow * (0.12 + 0.88 * k);
  }
}
