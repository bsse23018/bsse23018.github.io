// The walk: where the visitor is, and how they glide from stop to stop. A place is a number: 0 is the entrance, 1 the first
// stop, 1.5 half way to the second. The page itself scrolls, and the walk follows the scroll bar.
import { viewsOf } from './screen-fit.js';
import { drawOnlyAhead } from '../graphics/shapes.js';
import { WALK } from '../settings.js';

const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
// The visitor lingers a little at each stop.
const linger = (part) => clamp((part - 0.04) / 0.92);
export const partingOf = (place) => smooth(Math.min(1, place < 1 ? linger(place) * 1.9 : 1));

export function createWalk(hall, sections) {
  const LAST = sections.length - 1;
  const mouse = { x: 0, y: 0, slowX: 0, slowY: 0 };
  let straight = 0;                             // 1 during a glide that does not linger at the stops on its way
  let home = 0, isTouching = false, movedAt = 0; // for coming to rest at a stop
  let direction = 0, before = 0;
  const walk = { place: 0, speed: 0, glide: null };

  const pageEnd = () => document.documentElement.scrollHeight - innerHeight;
  const scrollOfStop = (i) => (i >= LAST ? pageEnd() : sections[i].offsetTop);
  const scrollOf = (place) => {
    const i = Math.min(LAST - 1, Math.floor(place));
    return scrollOfStop(i) + (place - i) * (scrollOfStop(i + 1) - scrollOfStop(i));
  };
  // The place the scroll bar points at.
  const target = () => {
    let i = 0;
    while (i < sections.length - 2 && scrollY >= sections[i + 1].offsetTop) i++;
    const from = scrollOfStop(i);
    return Math.min(LAST, i + Math.max(0, scrollY - from) / Math.max(1, scrollOfStop(i + 1) - from));
  };
  const stopHere = () => (walk.glide ? walk.glide.to : Math.round(target()));
  const isStill = () => !walk.glide && Math.abs(walk.speed) < 0.002 && Math.abs(target() - walk.place) < 0.002;

  // Glides to a stop. Scrolling takes over at any moment.
  function goTo(stop, least = WALK.secondsLeast) {
    const to = clamp(stop, 0, LAST), distance = Math.abs(to - walk.place);
    if (distance < 0.002) return;
    // Arriving fast, the glide is shorter instead of running past the stop and coming back.
    const isOnTheWay = walk.speed * (to - walk.place) > 0, fast = Math.abs(walk.speed);
    const usual = Math.min(WALK.secondsMost, least + distance * WALK.secondsPerStop);
    const seconds = isOnTheWay ? Math.max(0.7, Math.min(usual, 2.4 * distance / fast)) : usual;
    const speed = isOnTheWay ? Math.sign(walk.speed) * Math.min(fast, 2.4 * distance / seconds) : walk.speed;
    walk.glide = { to, from: walk.place, passed: 0, speed, seconds };
  }

  // One continuous curve from the present place and speed to rest at the next stop.
  function followGlide(seconds) {
    const glide = walk.glide;
    glide.passed += seconds;
    const k = Math.min(1, glide.passed / glide.seconds), D = glide.to - glide.from, V = glide.speed * glide.seconds;
    const a = 10 * D - 6 * V, b = 8 * V - 15 * D, c = 6 * D - 3 * V;
    walk.place = clamp(glide.from + V * k + k * k * k * (a + k * (b + k * c)), 0, LAST);
    walk.speed = (V + k * k * (3 * a + k * (4 * b + k * 5 * c))) / glide.seconds;
    straight = Math.min(1, straight + seconds * 1.5);
    scrollTo(0, scrollOf(walk.place));
    if (k === 1) {
      walk.place = glide.to;
      walk.speed = 0;
      scrollTo(0, scrollOfStop(glide.to));
      walk.glide = null;
    }
  }

  // Critically damped spring: wheel notches blend into one glide with no overshoot.
  function followScroll(seconds) {
    const to = target(), stiffness = 4.2, off = walk.place - to, fade = Math.exp(-stiffness * seconds), j = (walk.speed + stiffness * off) * seconds;
    walk.place = to + (off + j) * fade;
    walk.speed = (walk.speed - stiffness * j) * fade;
    if (Math.abs(walk.place - to) < 1e-5 && Math.abs(walk.speed) < 1e-5) {
      walk.place = to;
      walk.speed = 0;
    }
  }

  function moveCamera(seconds) {
    const { camera } = hall, views = viewsOf(hall), i = Math.min(LAST - 1, Math.floor(walk.place)), part = walk.place - i, slow = linger(part);
    const e = mix(slow * 0.3 + smooth(slow) * 0.7, part, smooth(straight)), from = views[i], to = views[i + 1], arc = Math.sin(e * Math.PI);
    mouse.slowX += (mouse.x - mouse.slowX) * Math.min(1, seconds * 3);
    mouse.slowY += (mouse.y - mouse.slowY) * Math.min(1, seconds * 3);
    const z = mix(from.z, to.z, e), step = Math.sin(e * Math.PI * 6) * 0.025 * arc;
    camera.position.set(mix(from.side, to.side, e) * (1 - arc * 0.8) + mouse.slowX * 0.9, WALK.eyeHeight + step - mouse.slowY * 0.35, z);
    camera.lookAt(mix(from.lookX, to.lookX, e) + mouse.slowX * 0.5, mix(from.lookY, to.lookY, e) + arc * (hall.view.upright ? 0.2 : 0.75), z - 7);
    camera.updateMatrixWorld();
    drawOnlyAhead(camera);
  }

  // The hall never comes to rest between two stops. When a scroll, a swipe or an interrupted glide ends part of the way, it
  // carries on to the next stop in that direction. A very small movement goes back to where it began.
  function settle(now) {
    const place = target();
    if (Math.abs(place - before) > 1e-4) {
      direction = Math.sign(place - before);
      before = place;
    }
    if (walk.glide) return;
    const nearest = Math.round(place);
    if (Math.abs(place - nearest) < 0.004) { home = nearest; return; }
    if (isTouching || now - movedAt < WALK.settleAfter) return;
    goTo(Math.abs(place - home) < 0.06 ? home : direction < 0 ? Math.floor(place) : Math.ceil(place), WALK.settleSeconds);
  }

  // Returns whether something in the hall may be moving because of the visitor.
  function listen() {
    const quietly = { passive: true }, moved = () => { movedAt = performance.now(); };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX / hall.view.width - 0.5;
      mouse.y = e.clientY / hall.view.height - 0.5;
    });
    for (const event of ['wheel', 'touchstart']) addEventListener(event, () => { walk.glide = null; }, quietly);
    addEventListener('touchstart', () => { isTouching = true; }, quietly);
    for (const event of ['touchend', 'touchcancel']) addEventListener(event, (e) => {
      isTouching = e.touches.length > 0;
      moved();
    }, quietly);
    for (const event of ['scroll', 'wheel']) addEventListener(event, moved, quietly);
  }
  listen();

  return Object.assign(walk, {
    goTo, stopHere, isStill, settle, moveCamera,
    // seconds: since the last frame, 0 for the very first one.
    advance(seconds) {
      if (walk.glide && seconds) followGlide(seconds);
      else straight = Math.max(0, straight - seconds * 1.5);
      if (!seconds) {
        walk.place = target();
        walk.speed = 0;
      } else if (!walk.glide) followScroll(seconds);
    },
    // How far the visitor has gone into the last part of the hall, 0 to 1.
    nearEnd: () => clamp(walk.place - LAST + 1),
    // Keeps the visitor at the same place when the page changes its size.
    keepPlace() {
      scrollTo(0, scrollOf(walk.glide ? walk.glide.to : walk.place));
      if (!walk.glide) return;
      walk.place = walk.glide.to;
      walk.speed = 0;
      walk.glide = null;
    },
  });
}
