// SIREN Photobooth offline cache. Scope is /siren/photobooth/ only and it uses its own cache,
// so it never touches the SIREN QR viewer. Network first, cached copy if the Wi-Fi drops.
const CACHE = 'siren-photobooth-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(['./', './index.html', './frame.png', './manifest.webmanifest', './icon-180.png'].map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true}).then(r => r || c.match('./index.html'))))
  );
});
