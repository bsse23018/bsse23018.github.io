// The buttons, menu links and keys that move the visitor from stop to stop.
import { wanted, phone } from '../graphics/device.js';
import { stops } from '../stops/index.js';

const LAST = stops.length - 1;

export function createControls(hall, walk, screenFit, texts) {
  const next = document.getElementById('next'), back = document.getElementById('back');
  const go = (by) => walk.goTo(walk.stopHere() + by);
  next.onclick = () => go(1);
  back.onclick = () => go(-1);

  const steps = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 };
  addEventListener('keydown', (e) => {
    if (!wanted() || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (steps[e.key]) {
      e.preventDefault();
      go(steps[e.key]);
    } else if (['ArrowUp', 'ArrowDown', 'Home', 'End', ' '].includes(e.key)) walk.glide = null;
  });

  const linksTo = { '#top': 0, '#work': 1, '#contact': LAST };
  document.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener('click', (e) => {
    if (!wanted()) return;
    e.preventDefault();
    walk.goTo(linksTo[link.getAttribute('href')]);
  }));

  // Every section stays readable to screen readers. Tabbing to a link in another section walks there.
  texts.forEach((el, i) => el.addEventListener('focusin', () => {
    if (wanted() && i !== walk.stopHere()) walk.goTo(i);
  }));

  // Turning a phone or resizing the window keeps the visitor at the same place in the hall.
  let width = innerWidth;
  addEventListener('resize', () => {
    if (!wanted()) return;
    if (phone && innerWidth === width && hall.canvas.clientHeight === hall.view.height) {
      screenFit.barMoved();
      return;
    }
    screenFit.forgetShortest();
    screenFit.fitAll();
    if (innerWidth === width) return;
    width = innerWidth;
    walk.keepPlace();
  });

  let shown = -1;
  return {
    // Writes the name of the next stop on the button.
    updateLabels() {
      const i = walk.stopHere();
      if (i === shown) return;
      shown = i;
      const focused = document.activeElement;
      next.hidden = i === LAST;
      back.hidden = i === 0;
      next.textContent = i === 0 ? 'Walk in' : 'Next: ' + stops[i + 1]?.name;
      back.setAttribute('aria-label', i ? 'Back to ' + stops[i - 1].name : 'Back');
      if (focused === next && next.hidden) back.focus();
      if (focused === back && back.hidden) next.focus();
    },
  };
}
