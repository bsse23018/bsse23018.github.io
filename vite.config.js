import { defineConfig } from "vite";
import { readFileSync } from "node:fs";

// The version of the site is kept in one place: package.json.
const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

// Puts the small stylesheet inside the page and names the hall's file there,
// so a first visit needs fewer trips to the server.
const fewerTrips = {
  name: "fewer-trips",
  enforce: "post",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle }) {
      html = html.replace("%VERSION%", version);
      if (!bundle) return html;
      const files = Object.values(bundle);
      const hall = files.find((f) => f.type === "chunk" && f.name === "hall");
      html = html.replaceAll("%HALL%", "/" + hall.fileName);
      for (const [mark, name] of [["%WIDE%", "door-wide"], ["%TALL%", "door-tall"], ["%SHAPES%", "shapes-"], ["%LIGHT%", "light-"]]) {
        html = html.replaceAll(mark, "/" + files.find((f) => f.fileName.includes(name)).fileName);
      }
      return html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/g, (tag, name) => {
        const css = bundle[name];
        if (!css) return tag;
        delete bundle[name];
        return `<style>${css.source}</style>`;
      });
    },
  },
};

// Keeps the site's files on the visitor's device, so a return visit does not download them again.
// File names in /assets change whenever their content does, so a kept file is never out of date.
const keepFiles = {
  name: "keep-files",
  enforce: "post",
  generateBundle(_, bundle) {
    const files = Object.keys(bundle).filter((f) => f.startsWith("assets/") && !f.endsWith(".css"));
    this.emitFile({
      type: "asset",
      fileName: "sw.js",
      source: `const KEEP = new Set(${JSON.stringify(files.map((f) => "/" + f))});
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
`,
    });
  },
};

export default defineConfig({
  plugins: [fewerTrips, keepFiles],
  build: { target: "es2022", chunkSizeWarningLimit: 900 },
});
