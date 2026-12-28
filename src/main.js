// The 3D hall loads only where it can run. Anywhere else the page stays plain, readable HTML.
// plain() lives in index.html, so the way back to the plain page never depends on this file.
const root = document.documentElement;
// index.html has already started the graphics card on this canvas.
if (window.hallCanvas) document.getElementById('gl').replaceWith(window.hallCanvas);

if (root.classList.contains('gl')) {
  import('./hall.js')
    .then(({ open }) => open())
    .catch((error) => {
      console.error(error);
      window.plain();
    });
  // If the graphics card drops the scene and does not bring it back, start again.
  const canvas = document.getElementById('gl');
  let lost;
  canvas.addEventListener('webglcontextlost', () => {
    lost = setTimeout(() => root.classList.contains('gl') && location.reload(), 4000);
  });
  canvas.addEventListener('webglcontextrestored', () => clearTimeout(lost));
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('/sw.js');
      const { active } = await navigator.serviceWorker.ready;
      // Once the visitor has settled in, keep what this visit already downloaded.
      setTimeout(() => active.postMessage(performance.getEntriesByType('resource').map((r) => new URL(r.name).pathname)), 8000);
    } catch {}
  });
}
