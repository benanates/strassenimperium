/* Straßenimperium – Service Worker für Offline-Betrieb */
const CACHE = "strassenimperium-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=4",
  "./app.js?v=4",
  "./three.module.min.js?v=4",
  "./addons/GLTFLoader.js?v=4",
  "./addons/SkeletonUtils.js?v=4",
  "./addons/BufferGeometryUtils.js?v=4",
  "./addons/meshopt_decoder.module.js?v=4",
  "./models/player.glb?v=4",
  "./models/npc-m1.glb?v=4",
  "./models/npc-m2.glb?v=4",
  "./models/npc-m3.glb?v=4",
  "./models/npc-m4.glb?v=4",
  "./models/npc-f1.glb?v=4",
  "./models/npc-f2.glb?v=4",
  "./models/anims-male.glb?v=4",
  "./models/anims-female.glb?v=4",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const isCode = event.request.mode === "navigate" || /\.(html|css|js|webmanifest|glb)$/.test(url.pathname);
  if (isCode) {
    // Network-first: neue Versionen kommen sofort an, Cache nur als Offline-Fallback
    event.respondWith(
      fetch(event.request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => caches.match(event.request, { ignoreSearch: true }))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(cached => cached || fetch(event.request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
      }
      return response;
    }))
  );
});
