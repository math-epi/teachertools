/* 羅東高中教師工具箱：讓工具箱可以安裝。本站頁面先連網，連不上才用快取。 */
'use strict';
const CACHE = 'ldsh-toolbox:' + self.registration.scope + ':1';
const CORE = ['./', 'manifest.webmanifest', 'icon-192.png?v=1', 'icon-512.png?v=1'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('ldsh-toolbox:') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const u = new URL(req.url);
    const key = u.origin + u.pathname.replace(/\/index\.html$/, '/') + (u.pathname.endsWith('.png') ? u.search : '');
    try {
      const r = await fetch(req);
      if (r.ok) await c.put(key, r.clone());
      return r;
    } catch (err) {
      const hit = await c.match(key, {ignoreSearch: false});
      if (hit) return hit;
      throw err;
    }
  })());
});
