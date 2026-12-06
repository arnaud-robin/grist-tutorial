// Offline reading (PRD §11): once the site is loaded, a chapter already
// opened works without network. Everything fetched from this site is kept
// in a cache: the page, the course bundle and Grist's files are served from
// the network when it answers, from the cache otherwise.
const CACHE = 'formation-grist-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Grist's files never change for a given version: cache first.
    if (new URL(req.url).pathname.includes('/grist/')) {
      const hit = await cache.match(req);
      if (hit) return hit;
    }
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
