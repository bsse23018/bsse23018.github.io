// The name, standing on the floor at the entrance. The two words part as the visitor walks in.
import * as T from 'three';
import { drawnPicture } from '../graphics/drawn-picture.js';
import { baked } from '../graphics/baked-light.js';
import { phone } from '../graphics/device.js';
import { AMOUNTS } from '../settings.js';
import { placed } from './arch-shapes.js';

const WORDS = ['TAYYAB', 'NASIR'];
const PIXELS = 200;  // for each metre
const DEPTH = 0.288; // metres
const GAP = 0.5;     // between the words, metres
const LAYERS = phone ? AMOUNTS.nameLayersPhone : AMOUNTS.nameLayers;
const COLOUR = 0xfff0dc;

function buildWord(hall, text) {
  const word = new T.Group();
  let width = 0;
  const letters = drawnPicture(1400, 460, (g) => {
    g.font = '600 330px Geologica,sans-serif';
    g.letterSpacing = '-10px';
    width = g.measureText(text).width;
    g.fillStyle = '#fff';
    g.textBaseline = 'alphabetic';
    g.fillText(text, 20, 330);
  });
  const g = new T.PlaneGeometry(1400 / PIXELS, 460 / PIXELS);
  g.translate(700 / PIXELS, (330 - 230) / PIXELS, 0);
  const sides = new T.MeshStandardMaterial({ color: 0x7d3524, roughness: 0.6, alphaMap: letters, alphaTest: 0.73, userData: { byAlpha: true } });
  const front = new T.MeshBasicMaterial({ color: new T.Color(COLOUR).multiplyScalar(1.05), map: letters, alphaTest: 0.45, alphaToCoverage: phone, fog: false });
  baked(front);

  // The depth is made of layers, one behind the other.
  const layers = new T.InstancedMesh(g, sides, LAYERS);
  for (let i = 0; i < LAYERS; i++) layers.setMatrixAt(i, placed(0, 0, -(i + 1) * DEPTH / LAYERS));
  layers.frustumCulled = false;
  word.add(layers);
  const face = hall.add(g, front, 0, 0, 0, word);
  // Darker in the floor than in the hall.
  face.onBeforeRender = (renderer, scene, camera) => front.color.set(COLOUR).multiplyScalar(camera === hall.camera ? 1.05 : 0.3);
  hall.scene.add(word);
  return { word, face, width: (width + 20) / PIXELS };
}

export function buildName(hall) {
  const [first, last] = WORDS.map((text) => buildWord(hall, text));
  hall.name = {
    faces: [first.face, last.face],
    // open: 0 while standing at the entrance, 1 when both words have gone.
    place(open, { width, height, upright }) {
      const scale = upright ? 0.72 : Math.min(0.92, width / height * 0.56), total = first.width + GAP + last.width;
      const x = upright ? [-first.width / 2 * scale, -last.width / 2 * scale] : [-total / 2 * scale, (-total / 2 + first.width + GAP) * scale];
      first.word.scale.setScalar(scale);
      last.word.scale.setScalar(scale);
      first.word.position.set(x[0] - open * 7, upright ? 1.38 : 0.02, 1);
      last.word.position.set(x[1] + open * 7, 0.02, 1.001);
      first.word.rotation.y = open * 0.7;
      last.word.rotation.y = -open * 0.7;
      first.word.visible = last.word.visible = open < 0.995;
    },
  };
}
