/* Service worker for DECODE Attendance: keeps the page working without internet.
   Put this file in the SAME folder as the HTML page, then press "Enable offline mode" in the app. */
const CACHE = 'decode-attendance-offline-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // online: always take the newest version, and keep a copy for later
      const res = await fetch(r);
      if (res && (res.ok || res.type === 'opaque')) cache.put(r, res.clone());
      return res;
    } catch (err) {
      // offline: serve the saved copy
      const hit = await cache.match(r, { ignoreSearch: true });
      if (hit) return hit;
      if (r.mode === 'navigate') {
        for (const k of await cache.keys()) {
          const p = new URL(k.url).pathname;
          if (/\.html?$/.test(p) || p.endsWith('/')) return cache.match(k);
        }
      }
      return Response.error();
    }
  })());
});
