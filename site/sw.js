importScripts('art/list.js'); // ART, ART_V: the pictures
// Offline play. The publish step replaces "dev" with the commit, so every release gets a fresh copy.
const V = 'chonkdoku-dev', FONTS = 'chonkdoku-fonts', MUSIC = 'chonkdoku-music-1'; // music is big: it keeps its own store between releases. New tracks? Raise the number.
const PICS = 'chonkdoku-art-' + ART_V; // pictures are only fetched again when one has changed
const FILES = ['./', 'style.css', 'engine.js', 'levels.js', 'cats.js', 'sound.js', 'room.js', 'scenes.js', 'closet.js', 'mycat.js', 'online.js', 'game.js', ...['tap.wav', 'undo.wav', 'hint.wav', 'switch.wav', 'boop.wav', 'drop.wav', 'mew-soft.mp3', 'mew-purr.mp3', 'mew-short.mp3', 'purr.mp3', 'win.mp3'].map(f => 'assets/audio/' + f), 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(async () => { if (!await caches.has(PICS)) { const c = await caches.open(PICS); try { await c.addAll(ART.map(f => `art/${f}?${ART_V}`)); } catch (x) { await caches.delete(PICS); throw x; } } })); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('chonkdoku-') && x !== V && x !== FONTS && x !== MUSIC && x !== PICS).map(x => caches.delete(x)))).then(() => self.clients.claim())));
let out = new AbortController(); // everything being fetched right now; the page says 'let go' when that is holding up a new version
self.addEventListener('message', e => { if (e.data === 'let go') { out.abort(); out = new AbortController(); } if (e.data === 'your turn') e.waitUntil(self.skipWaiting()); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return;
  const song = u.pathname.includes('/assets/audio/music-'), art = /\/art\/.*webp$/.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(font ? FONTS : song ? MUSIC : art ? PICS : V), hit = await c.match(e.request, { ignoreSearch: !font });
    if (hit) return hit;
    const r = await fetch(e.request, { signal: out.signal }); if ((font || song) && r.ok && r.status !== 206) c.put(e.request, r.clone()); return r;
  })());
});
