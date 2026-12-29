// What kind of device this is, and how to give the browser room between two pieces of work.

// Phones and small tablets draw straight to the screen: no effects stage, so the same graphics chip can fill every pixel.
// Add ?lite to the address to see this version on a computer.
export const phone = /[?&]lite\b/.test(location.search)
  || (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 900);

// False once the visitor chooses the plain page. Everything then stops quietly.
export const wanted = () => document.documentElement.classList.contains('gl');

// Lets the browser answer the visitor between two pieces of building work.
export const breathe = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((done) => setTimeout(done)));

// Waits until the next picture has been drawn, so building never holds up two frames in a row.
export const pause = () => new Promise((done) => {
  const timer = setTimeout(done, 200);
  requestAnimationFrame(() => {
    clearTimeout(timer);
    setTimeout(done);
  });
});
