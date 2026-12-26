/* Keeps the guide quick on a crowded signal, and working with none.
   The app's own files are answered at once from the copy saved on the phone, and a newer copy is
   fetched behind the scenes for next time. When the page or its content (data.js) has changed, the
   open page is told, and offers the visitor the new one. Only a first visit waits for the network.
   Bump VERSION when files are added or renamed. */
const VERSION = 'rewild27-v2';
const SHELL = ['./', 'index.html', 'data.js', 'manifest.webmanifest',
  'img/emblem.png', 'img/flower-burst.png', 'img/flower-peony.png', 'img/flower-star.png',
  'img/rewild-logo-white.png', 'img/rewild-logo.png', 'img/icon-48.png', 'img/icon-180.png', 'img/app-192.png', 'img/app-512.png'];
const WATCHED = /(\/|\/index\.html|\/data\.js)$/;   // a change in these is worth telling the visitor about
let fresh = false;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const tell = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage('rewild-fresh')));
self.addEventListener('message', e => { if (e.data === 'rewild-ask' && fresh && e.source) e.source.postMessage('rewild-fresh'); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const own = url.origin === location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!own && !font) return;                      // the programme sheet and everything else go straight to the network
  const nav = req.mode === 'navigate';
  if (nav) fresh = false;
  const key = own ? url.origin + url.pathname : req;   // ?preview=1 and the like share one saved copy
  e.respondWith(caches.open(VERSION).then(async cache => {
    const had = await cache.match(key, { ignoreVary: true }) || (nav ? await cache.match('index.html', { ignoreVary: true }) : undefined);
    const before = had && own && WATCHED.test(url.pathname) ? had.clone() : null;
    const net = fetch(own && !nav ? new Request(req, { cache: 'no-cache' }) : req).then(async res => {
      if (!res || !(res.ok || res.type === 'opaque')) return res;
      const after = before ? res.clone() : null;
      await cache.put(key, res.clone());
      if (before && (await before.text()) !== (await after.text())) { fresh = true; tell(); }
      return res;
    });
    if (!had) return net.catch(() => Response.error());
    e.waitUntil(net.catch(() => {}));
    return had;
  }));
});
