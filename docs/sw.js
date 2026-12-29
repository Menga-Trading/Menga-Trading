// Prima la rete, poi la copia salvata: così gli aggiornamenti arrivano subito.
const CACHE = 'menga-trading-v4';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'css/app.css', 'js/app.js', 'js/engine.js', 'js/guide.js', 'js/guide-extra.js', 'js/guide-invest.js', 'js/compare.js', 'manifest.webmanifest', 'icons/icon-192.png'])));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => (await caches.match(e.request)) ?? Response.error()));
});
