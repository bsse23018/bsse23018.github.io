// The stage: the graphics card, the empty scene and the camera, kept in one object called "hall". Every part of the hall
// receives this object, takes from it what it needs and adds what it makes.
import * as T from 'three';
import { phone } from './device.js';
import { repeat } from './shapes.js';
import { createSharpness } from './sharpness.js';
import { createShaders } from './shaders.js';
import { VIEW } from '../settings.js';

// On phones fog and tone mapping happen inside each material, in the same order as the effects stage does them on computers.
function putFogBeforeToneMapping() {
  const c = T.ShaderChunk;
  c.tonemapping_fragment = c.fog_fragment.replace(/fogColor/g, 'vec3(.0033,.0137,.0222)') + '\n' + c.tonemapping_fragment;
  c.fog_fragment = '';
}

export function createStage() {
  if (phone) putFogBeforeToneMapping();
  const canvas = document.getElementById('gl');
  const renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance', antialias: phone });
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = VIEW.exposure;
  const scene = new T.Scene();
  scene.background = new T.Color(phone ? VIEW.fogColourPhone : VIEW.fogColour);
  scene.fog = new T.Fog(VIEW.fogColour, VIEW.fogFrom, VIEW.fogTo);
  const camera = new T.PerspectiveCamera(VIEW.angleWide, 1, 0.1, 220);

  const hall = {
    canvas, renderer, scene, camera,
    view: { width: 0, height: 0, shortest: 0, upright: false }, // the screen, in points
    sharpness: createSharpness(),
    effects: null,    // the glow, on computers
    materials: null,
    ayahPanels: [],
    stands: [],       // { stop, index, stand }
    exhibits: [],     // { index, stand, animate, isBusy }
    notInPictures: [], // moving parts that the flat pictures for the phone's reflection leave out
    // Puts one shape in the hall, or in a group.
    add(geometry, material, x = 0, y = 0, z = 0, parent = scene) {
      const mesh = new T.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    },
    // Draws one shape in many places in a single go.
    repeat: (geometry, material, places) => repeat(scene, geometry, material, places),
    measureScreen() {
      hall.view.width = innerWidth;
      hall.view.height = phone ? Math.max(innerHeight, canvas.clientHeight) : innerHeight;
    },
  };
  hall.sharpness.apply = () => {
    const { width, height } = hall.view, density = hall.sharpness.now;
    renderer.setDrawingBufferSize(width, height, density);
    hall.effects?.resize(width, height, density);
  };
  hall.shaders = createShaders(hall);

  // Changing the canvas size makes the page wait until the graphics card has finished all its work, and the first drawn
  // pattern does too. Both are therefore done now, while the card is still free, and only then does it get the shaders.
  hall.measureScreen();
  hall.sharpness.apply();
  renderer.capabilities.getMaxAnisotropy();
  document.createElement('canvas').getContext('2d').fillRect(0, 0, 1, 1);
  return hall;
}
