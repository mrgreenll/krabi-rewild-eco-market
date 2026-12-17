/* Keeps the guide working when the signal drops on site.
   The app's own files are answered from the network when there is one (so updates arrive at once)
   and from the last saved copy when there is not. Bump VERSION when files are added or renamed. */
const VERSION = 'rewild27-v1';
const SHELL = ['./', 'index.html', 'data.js', 'manifest.webmanifest',
  'img/emblem.png', 'img/flower-burst.png', 'img/flower-peony.png', 'img/flower-star.png',
  'img/rewild-logo-white.png', 'img/rewild-logo.png', 'img/icon-48.png', 'img/icon-180.png', 'img/app-192.png', 'img/app-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const own = url.origin === location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!own && !font) return;                      // the programme sheet and everything else go straight to the network
  e.respondWith(
    fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: own }).then(hit => hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
