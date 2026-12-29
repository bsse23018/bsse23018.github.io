// How sharp the hall is drawn. It walks at the sharpest level this machine can keep smooth, and is fully sharp at rest.
import { phone } from './device.js';
import { SHARPNESS } from '../settings.js';

const own = phone ? SHARPNESS.phone : SHARPNESS.computer;
const screen = devicePixelRatio || 1;
const best = Math.min(screen, 2); // at rest
const levels = own.levels
  .filter((v) => v < best)
  .concat(phone ? best : Math.min(best, 1.5))
  .filter((v, i, all) => all.indexOf(v) === i);

// A device that had to walk at a lower level starts there next time, and may still climb.
const remembered = (level) => {
  try {
    return level ? localStorage.setItem(own.memory, level) : +localStorage.getItem(own.memory);
  } catch {
    return 0;
  }
};

export function createSharpness() {
  let level = phone ? levels.length - 1 : levels.findLastIndex((v) => v <= 1.25);
  if (remembered()) level = Math.min(level, Math.max(0, levels.findLastIndex((v) => v <= remembered() + 0.001)));
  let highest = levels.length - 1; // a level that proved too heavy is not tried again
  let atRest = false, quiet = 0, counted = 0, late = 0, total = 0, goodRounds = 0, since = performance.now();
  const startCounting = () => { counted = late = total = 0; };

  const sharpness = {
    now: levels[level], // pixels drawn for each point of the screen
    apply() {},         // set by stage.js: changes the size of the drawing
    isLowest: () => level === 0,
    // Called for every frame. ms: how long it took. settled: nothing is moving. clock: time since the page opened.
    watch(ms, settled, clock, hasLast) {
      quiet = settled ? quiet + ms : 0;
      const wantRest = settled && quiet > 500 && clock > 4000;
      if (wantRest !== atRest) {
        atRest = wantRest;
        startCounting();
        const next = atRest ? best : levels[level];
        if (next !== sharpness.now) { sharpness.now = next; sharpness.apply(); }
        return;
      }
      const counts = hasLast && !atRest && document.visibilityState === 'visible' && clock > 2500 && clock - since > 2500;
      if (!counts || ms >= own.ignoreAbove || ++counted <= 8) return;
      total += ms;
      if (ms > own.lateAbove) late++;
      if (counted < own.round) return;
      if (late > own.tooMany && level > 0) {
        highest = level = phone && total > 1200 ? 0 : level - 1;
        goodRounds = 0;
        change();
      } else if (late < 3 && level < highest && ++goodRounds >= 2) {
        level++;
        goodRounds = 0;
        change();
      } else if (late >= 3) goodRounds = 0;
      startCounting();
    },
  };
  const change = () => {
    sharpness.now = levels[level];
    remembered(sharpness.now);
    sharpness.apply();
  };
  return sharpness;
}
