// The table of contents of the 3D hall. open() builds everything in order; each step has its own file.
//
//   stops/      one file for each stop of the walk: its ayah, stand, exhibit and camera
//   building/   arches, walls, floor, lamps, end window, the name, the ayat
//   exhibits/   parts the exhibits share: stands, phones, frames, flowers, photos
//   outside/    garden, mosques, sky, petals, dust
//   walk/       moving through the hall, buttons, fitting the screen, what happens in every frame
//   graphics/   the graphics card: light, reflection, sharpness, shaders
//   settings.js numbers you may want to change
import { wanted, breathe, pause, phone } from './graphics/device.js';
import { createStage } from './graphics/stage.js';
import { early, ready as lightReady } from './graphics/baked-light.js';
import { ready as shapesReady } from './graphics/shapes.js';
import { rememberBuilding, giveBakedLight, leaveSmallThingsOutOfMirror, joinStillParts } from './graphics/finishing.js';
import { addLampHalos, createGlowEffect } from './graphics/glow.js';
import { mirrorHall, fetchMirror, photograph } from './graphics/mirror.js';
import * as measurements from './building/measurements.js';
import { createMaterials } from './building/materials.js';
import { buildArches } from './building/arches.js';
import { buildLattice, buildBands, buildTiles } from './building/wall-patterns.js';
import { buildAyahPanels, buildAyahText } from './building/ayah-panels.js';
import { buildEndWindow } from './building/end-window.js';
import { buildFloor } from './building/floor.js';
import { buildLamps } from './building/lamps.js';
import { buildName } from './building/name.js';
import { buildGarden } from './outside/garden.js';
import { createPetals } from './outside/petals.js';
import { createDust } from './outside/dust.js';
import { createPhotos } from './exhibits/photos.js';
import { buildStand } from './exhibits/stand.js';
import { stops } from './stops/index.js';
import { createScreenFit } from './walk/screen-fit.js';
import { createWalk } from './walk/walk.js';
import { createControls } from './walk/controls.js';
import { createFrame, startLoop } from './walk/frame.js';
import { AMOUNTS } from './settings.js';

const mark = (name) => performance.mark('hall-' + name); // read by tools/phone-test.mjs
const CHOSE_PLAIN_PAGE = Symbol('the visitor chose the plain page');

const fontsReady = () => Promise.race([
  new Promise((done) => setTimeout(done, 8000)),
  Promise.all([
    document.fonts.load('600 200px Geologica', 'Tayyab Nasir'),
    document.fonts.load('500 40px Geologica', 'a'),
    document.fonts.load('600 100px "Scheherazade New"', 'بِسْمِ ٱللَّهِ'),
  ]).catch(() => {}),
]);

export async function open() {
  try {
    await buildAndOpen();
  } catch (reason) {
    if (reason !== CHOSE_PLAIN_PAGE) throw reason;
  }
}

// Between two steps the browser may answer the visitor, who may also have chosen the plain page.
async function inTurn(hall, steps) {
  for (const step of steps) {
    step(hall);
    await breathe();
    if (!wanted()) throw CHOSE_PLAIN_PAGE;
  }
}

async function buildAndOpen() {
  mark('start');
  const texts = [...document.querySelectorAll('.t')], sections = [...document.querySelectorAll('section')];

  // 1. Start everything that takes long: downloads, and the shaders on the graphics card.
  const photos = createPhotos();
  const hall = createStage();
  const mirrorPicture = phone ? fetchMirror() : null;
  hall.shaders.begin([early(phone)]);
  await fontsReady();
  await Promise.all([lightReady, shapesReady]);

  // 2. The building and the garden.
  hall.materials = createMaterials();
  await inTurn(hall, [buildArches, buildLattice, buildAyahPanels, (h) => { buildAyahText(h); buildBands(h); }, buildTiles]);
  rememberBuilding(hall);
  await inTurn(hall, [startWithBuilding, buildEndWindow, (h) => { buildFloor(h); buildLamps(h); }, buildName]);

  // 3. The exhibits. Those seen from the entrance are built now, the others once the hall is open.
  const exhibits = stops.flatMap((stop, index) => (stop.stand ? [{ stop, index, stand: buildStand(hall, stop, index) }] : []));
  hall.stands = exhibits;
  const now = exhibits.filter(({ stop }) => stop.ready === 'before opening'), later = exhibits.filter((e) => !now.includes(e));
  await inTurn(hall, now.map((exhibit) => () => { hall.scene.add(exhibit.stand); fillStand(hall, photos, exhibit); }));

  // 4. Petals, dust, the reflection on phones, and the glow.
  hall.petals = createPetals(hall.scene, AMOUNTS.petals);
  if (phone) prepareMirror(hall, mirrorPicture);
  hall.moveDust = createDust(hall.scene);
  await inTurn(hall, [addGlow, () => giveBakedLight(hall, hall.scene), () => now.forEach(({ stand }) => joinStillParts(stand))]);

  // 5. The graphics card gets ready while the camera, the pictures and the text do too.
  const { shaders, reflection } = hall;
  const shadersReady = shaders.prepare(hall.scene, ...(hall.effects ? [hall.effects.samples] : []), ...(reflection.pictures ? [reflection.pictures.scene] : []));
  shadersReady.catch(() => {});
  const screenFit = createScreenFit(hall, texts);
  screenFit.fitAll();
  const walk = createWalk(hall, sections);
  const controls = createControls(hall, walk, screenFit, texts);
  const drawFrame = createFrame(hall, walk, texts);
  mark('built');
  await Promise.all([photos.previews, reflection.pictures?.ready]);
  await shaders.sendPictures(hall.scene, breathe);
  if (reflection.pictures?.map.image) hall.renderer.initTexture(reflection.pictures.map);
  mark('textures');
  await shadersReady;
  await shaders.link(breathe);
  mark('shaders');
  if (!wanted()) return;

  // 6. Open.
  drawFrame(0, 0);
  document.documentElement.classList.add('on');
  mark('open');
  startLoop(hall, walk, controls, drawFrame);
  photos.loadAll(hall);
  if (import.meta.env.DEV) helpDevelopers(hall, walk, texts);

  // 7. The rest, in small pieces between frames, nearest stop first. Each stop joins the hall only when it is complete.
  await screenFit.fitTextsFirst(pause);
  for (const exhibit of later) {
    const { stand } = exhibit;
    await pause();
    await fillStand(hall, photos, exhibit);
    await pause();
    leaveSmallThingsOutOfMirror(stand);
    giveBakedLight(hall, stand);
    joinStillParts(stand);
    await pause();
    await shaders.prepare(stand);
    await shaders.link(pause);
    await shaders.sendPictures(stand, pause);
    if (!wanted()) return;
    hall.scene.add(stand);
    reflection.changed = true;
  }
  await hall.ayahText.rest(pause);
  mark('complete');
}

// The building is complete, so the graphics card can begin with it while the rest is being built.
function startWithBuilding(hall) {
  hall.moveGarden = buildGarden(hall.scene);
  const parts = [...hall.scene.children];
  parts.forEach((part) => giveBakedLight(hall, part));
  hall.shaders.begin(parts);
}

// Builds a stop's exhibit on its stand.
async function fillStand(hall, photos, { stop, index, stand }) {
  const moving = await stop.build({
    stand,
    photos: photos.of(stop),
    add: hall.add,
    materials: hall.materials,
    // For parts that change, such as a screen: the floor on phones then mirrors them live. Their flat picture leaves them
    // out, unless they lie flat in front of it (staysInPicture).
    reflectLive(mesh, staysInPicture = false) {
      if (!staysInPicture) hall.notInPictures.push(mesh);
      hall.reflection.pictures?.live(mesh);
    },
  });
  hall.exhibits.push({ index, stand, ...moving });
  hall.exhibits.sort((a, b) => a.index - b.index);
}

// What the floor shows on a phone: pictures of the hall and its exhibits, and live petals, name, queue and chat screens.
function prepareMirror(hall, picture) {
  const { archesAt, baysAt, lampsAt, END, WIDTH, HEIGHT } = measurements;
  const pictures = hall.reflection.pictures = mirrorHall({
    picture,
    exposure: hall.renderer.toneMappingExposure,
    crossZ: archesAt,
    bays: baysAt,
    lampZ: lampsAt,
    slabZ: hall.ayahPanels.filter(({ z }) => z !== END).map(({ z }) => z),
    END,
    CW: WIDTH,
    CH: HEIGHT,
    groups: standsForMirror(hall),
  });
  pictures.scene.fog = hall.scene.fog;
  pictures.live(hall.petals.mesh);
  for (const face of hall.name.faces) pictures.live(face);
  hall.shaders.begin([pictures.scene]);
}
const standsForMirror = (hall) => Object.fromEntries(hall.stands.map(({ index, stand, stop }) => ['exhibit' + index, [stand, stop.stand.width, stop.stand.depth, stop.stand.pictureDepth]]));

function addGlow(hall) {
  if (phone) addLampHalos(hall);
  leaveSmallThingsOutOfMirror(hall.scene);
  if (!phone) hall.effects = createGlowEffect(hall);
}

// Only with "npm run dev". Type "hall" in the browser's console to look inside.
function helpDevelopers(hall, walk, texts) {
  Object.assign(window, { hall, walk });
  // Used by "npm run cook" to photograph the hall for the phone's reflection.
  window.__photograph = () => photograph({
    R: hall.renderer, S: hall.scene, shell: hall.building, slabs: hall.ayahPanels, lampSet: hall.lamps.parts, ends: hall.endWindow.parts,
    groups: standsForMirror(hall), hidden: hall.notInPictures, END: measurements.END, CW: measurements.WIDTH, CH: measurements.HEIGHT,
  });
  // The words in index.html and in stops/ must match.
  if (texts.length !== stops.length) console.error(`index.html has ${texts.length} texts, but stops/index.js has ${stops.length} stops.`);
  const plain = (words) => words.replace(/\s+/g, ' ').trim();
  const onPage = [...document.querySelectorAll('.ayah')].map((el) => [...el.querySelectorAll('span')].map((s) => plain(s.textContent)));
  stops.forEach(({ name, ayah }, i) => {
    if (onPage[i]?.[0] !== plain(ayah.arabic.join(' '))) console.error(`The ayah of "${name}" differs between index.html and its file in stops/.`);
    if (onPage[i]?.[1] !== plain(ayah.english)) console.error(`The translation at "${name}" differs between index.html and its file in stops/.`);
  });
}
