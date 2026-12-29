// The glow around the lamps and the end window. Computers get it as an effect over the whole picture; phones get a soft
// picture of light at each lamp, which costs almost nothing.
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { drawnPicture } from './drawn-picture.js';
import { HEIGHT, lampsAt } from '../building/measurements.js';

export function addLampHalos(hall) {
  hall.endWindow.screen.alphaToCoverage = true;
  const halo = drawnPicture(128, 128, (g) => {
    const s = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, strength] of [[0, 1], [0.12, 0.55], [0.3, 0.2], [0.6, 0.05], [1, 0]]) s.addColorStop(at, `rgba(255,255,255,${strength})`);
    g.fillStyle = s;
    g.fillRect(0, 0, 128, 128);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(lampsAt.flatMap((z) => [0, HEIGHT - 2.3, z + 0.25]), 3));
  const halos = new T.Points(g, new T.PointsMaterial({ map: halo, color: new T.Color(0xffa452).multiplyScalar(0.42), size: 2.6, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  halos.frustumCulled = false;
  halos.layers.set(1);
  hall.scene.add(halos);
  hall.camera.layers.enable(1);
}

export function createGlowEffect({ renderer, scene, camera }) {
  const composer = new EffectComposer(renderer, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 2 }));
  const bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.42, 0.6, 0.95);
  // The glow is soft, so it is worked out at a little over half size.
  const setSize = bloom.setSize.bind(bloom);
  bloom.setSize = (w, h) => setSize(w * 0.55, h * 0.55);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // Its shaders on small shapes, so they can be prepared together with those of the hall.
  const samples = new T.Scene();
  for (const m of [bloom.materialHighPassFilter, ...bloom.separableBlurMaterials, bloom.compositeMaterial, bloom.blendMaterial, bloom.basic]) samples.add(new T.Mesh(new T.PlaneGeometry(), m));
  return {
    samples,
    get target() { return composer.readBuffer; },
    render: () => composer.render(),
    resize(width, height, density) {
      composer._pixelRatio = density;
      composer.setSize(width, height);
    },
  };
}
