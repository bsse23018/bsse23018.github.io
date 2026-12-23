const KEEP = new Set(["/assets/geologica-latin-BBL8hQxZ.woff2","/assets/aurex-BZkyVCul.webp","/assets/scheherazade-new-arabic-UkKrbG-T.woff2","/assets/portrait-XARtQxqf.webp","/assets/scheherazade-new-latin-Bpgk7fz_.woff2","/assets/door-tall-ClPi-Sfg.webp","/assets/door-wide-B7L5PPqZ.webp","/assets/aurex-far-0AxIG7Er.webp","/assets/index-DGNDp3uK.js","/assets/hall-CHKbk93-.js"]);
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
