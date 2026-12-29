// What happens in every frame: move the visitor, move the hall, draw.
import { phone, wanted } from '../graphics/device.js';
import { partingOf } from './walk.js';
import { lightPanels } from '../building/ayah-panels.js';
import { simplifyFarRoses } from '../exhibits/flowers.js';

export function createFrame(hall, walk, texts) {
  const { camera, scene, renderer } = hall;
  const isHere = (index) => Math.abs(walk.place - index) <= 0.3;

  function moveHall(seconds, time) {
    const { z } = camera.position;
    hall.name.place(partingOf(walk.place), hall.view);
    lightPanels(hall, z);
    for (const { stand } of hall.stands) stand.visible = stand.position.z < z + 2 && stand.position.z > z - 58;
    simplifyFarRoses(z);
    for (const { index, stand, animate } of hall.exhibits) animate?.({ time, seconds, metres: z - stand.position.z, isHere: isHere(index) });
    hall.moveGarden(time, camera);
    hall.lamps.swing(time);
    hall.moveDust(time);
    hall.petals(seconds, time, camera, walk.speed, 0.1 - 0.13 * walk.nearEnd());
  }

  // Each text shows only while the visitor is at its stop.
  const showTexts = () => texts.forEach((el, i) => {
    const visible = Math.max(0, 1 - Math.max(0, Math.abs(walk.place - i) - 0.12) / 0.2);
    el.style.opacity = visible;
    el.style.pointerEvents = visible > 0.5 ? 'auto' : 'none';
  });

  return function drawFrame(seconds, time) {
    walk.advance(seconds);
    walk.moveCamera(seconds);
    moveHall(seconds, time);
    showTexts();
    if (hall.effects) hall.effects.render();
    else renderer.render(scene, camera);
    hall.ayahText.draw(camera);
  };
}

export function startLoop(hall, walk, controls, drawFrame) {
  let last = 0, skipThis = false, pointerMovedAt = 0;
  addEventListener('pointermove', () => { pointerMovedAt = performance.now(); }, { passive: true });
  const isBusy = () => hall.exhibits.some((e) => e.isBusy?.({ isHere: Math.abs(walk.place - e.index) <= 0.3 }));

  function loop(now) {
    if (!wanted()) return;
    requestAnimationFrame(loop);
    const isStill = walk.isStill() && !hall.petals.stats.air;
    // When the visitor stands still, only lamps, dust and sky move. Every second frame is enough, and saves battery.
    // A phone aims for 30 frames a second then, and never skips one when it is already slower than that.
    const isCalm = isStill && !isBusy() && now - pointerMovedAt > 1500 && now > 4000;
    if (isCalm) {
      if (phone) skipThis = now - last < 28;
      else skipThis = !skipThis;
      if (skipThis) return;
    }
    hall.reflection.framesAtRest = isCalm ? hall.reflection.framesAtRest + 1 : 0;
    const ms = now - last;
    hall.sharpness.watch(ms, isStill, now, last > 0);
    last = now;
    walk.settle(performance.now());
    drawFrame(Math.min(0.05, ms / 1000), now / 1000);
    controls.updateLabels();
  }
  requestAnimationFrame(loop);
}
