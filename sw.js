const KEEP = new Set(["/assets/scheherazade-new-latin-Bpgk7fz_.woff2","/assets/geologica-latin-BBL8hQxZ.woff2","/assets/scheherazade-new-arabic-UkKrbG-T.woff2","/assets/nure-desktop-720--6VbIvHR.webp","/assets/aurex-720-CZMgjNP_.webp","/assets/aurex-BZkyVCul.webp","/assets/nure-desktop-DxYvqenO.webp","/assets/edustream-app-720-voaum57x.webp","/assets/portrait-XARtQxqf.webp","/assets/portrait-720-BGBFyK-h.webp","/assets/edustream-app-fcrzBIV0.webp","/assets/door-tall-csMRMVyX.webp","/assets/door-wide-ChiZKaKb.webp","/assets/aurex-far-0AxIG7Er.webp","/assets/nure-far-ChWRGKT3.webp","/assets/nure-phone-5Mlf1POi.webp","/assets/light-Tqvo7ZP8.webp","/assets/mirror-4Yar8Y1W.webp","/assets/shapes-DmxoHz7u.bin","/assets/index-C86ukBBf.js","/assets/hall-A9FKmFmn.js"]);
const NAME = "site";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  const cache = await caches.open(NAME);
  for (const r of await cache.keys()) if (new URL(r.url).pathname !== "/" && !KEEP.has(new URL(r.url).pathname)) await cache.delete(r);
  await clients.claim();
})()));
self.addEventListener("message", (e) => e.waitUntil((async () => {
  const cache = await caches.open(NAME);
  for (const path of new Set(e.data)) {
    if (!KEEP.has(path) || (await cache.match(path))) continue;
    const r = await fetch(path, { cache: "force-cache" }).catch(() => null);
    if (r?.status === 200) await cache.put(path, r);
  }
})()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Files: from the device when kept, otherwise from the network once.
  if (KEEP.has(url.pathname)) e.respondWith((async () => {
    const cache = await caches.open(NAME), kept = await cache.match(url.pathname);
    if (kept) return kept;
    const fresh = await fetch(e.request);
    if (fresh.status === 200) e.waitUntil(cache.put(url.pathname, fresh.clone()));
    return fresh;
  })());
  // The page itself: always the newest one, and the kept copy only when offline.
  else if (e.request.mode === "navigate" && url.pathname === "/") e.respondWith((async () => {
    const cache = await caches.open(NAME);
    try {
      const fresh = await fetch(e.request);
      if (fresh.status === 200) e.waitUntil(cache.put("/", fresh.clone()));
      return fresh;
    } catch (error) {
      const kept = await cache.match("/");
      if (kept) return kept;
      throw error;
    }
  })());
});
