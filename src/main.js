// The 3D hall loads only where it can run. Anywhere else the page stays plain, readable HTML.
// plain() lives in index.html, so the way back to the plain page never depends on this file.
const root = document.documentElement;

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
