// Offline play. The publish step replaces "dev" with the commit, so every release gets a fresh copy.
const V = 'chonkdoku-dev', FONTS = 'chonkdoku-fonts';
const FILES = ['./', 'style.css', 'engine.js', 'levels.js', 'cats.js', 'sound.js', 'room.js', 'game.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('chonkdoku-') && x !== V && x !== FONTS).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(font ? FONTS : V), hit = await c.match(e.request, { ignoreSearch: !font });
    if (hit) return hit;
    const r = await fetch(e.request); if (font && r.ok) c.put(e.request, r.clone()); return r;
  })());
});
