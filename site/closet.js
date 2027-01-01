// The player's own cat: what it can look like, what it can wear, and how the picture is put together.
// A pet is plain data, so it can sit in a save, a backup code or (one day) an online scoreboard:
// { name, fur, pat, dk, eye, wear: { hat, face, neck, top, back, paw }, bits: [snack, talent, fear], day, home }
const FURS = { ginger: '#f5a24b', cream: '#fdeccb', white: '#fffaf2', grey: '#a9b0bd', night: '#4a4660', cocoa: '#6b4a45', toffee: '#c98d5a', lemon: '#f8db7a', coral: '#f58f7c', pink: '#ffb6d0', lilac: '#c9a6e8', sky: '#8fc4ea', mint: '#8ed3c0', leaf: '#a4cf86' };
const DYES = { rust: '#c8682a', choc: '#5e3f38', ink: '#43405a', slate: '#76809a', snow: '#fffaf2', gold: '#ffcf4a', rose: '#ee7ba6', plum: '#8a63bd', sea: '#3f9fae', moss: '#6da35a' };
const PATS = { plain: 'Plain', stripes: 'Stripes', spots: 'Spots', patches: 'Patches', points: 'Mask', tux: 'Tuxedo', swirl: 'Swirls', hearts: 'Hearts', moon: 'Night sky' };
// each kind of eye: its name, and the cat whose eyes they are (dark fur gets a light set of its own)
const EYES = { dot: ['Bright', 'biscuit'], big: ['Big', 'mochi'], sleepy: ['Sleepy', 'dumpling'], happy: ['Happy', 'giggles'], wink: ['Winking', 'flop'], lash: ['Fancy', 'butterball'], star: ['Starry', 'disco'], blue: ['Blue', 'noodle', 1], grump: ['Grumpy', 'meatball', 1] };
const BITS = [
  ['Favourite snack', ['Cheese puffs', 'Warm buns', 'Tuna toast', 'Slurpy noodles', 'Ice cream', 'One single pea', 'Pancakes', 'Pizza crusts', 'Popcorn', 'Pickles']],
  ['Special talent', ['Napping anywhere', 'Opening cupboards', 'Staring contests', 'Fitting in boxes', 'Moonwalking', 'Burping the ABC', 'Finding warm spots', 'Looking innocent', 'Catching socks', 'Singing at 4 am']],
  ['Scared of', ['Cucumbers', 'The vacuum', 'Mondays', 'An empty bowl', 'Bath time', 'Balloons', 'Its own tail', 'Closed doors', 'Sneezes', 'Nothing. Ever.']],
];
const PETNAMES = ['Tofu', 'Muffin', 'Nacho', 'Gumdrop', 'Pom Pom', 'Fudge', 'Peaches', 'Ziggy', 'Bubbles', 'Churro', 'Toast', 'Button', 'Pudding', 'Clementine', 'Moose', 'Jellybean', 'Tater Tot', 'Socks', 'Marshy', 'Bagel'];
const SLOTS = [['hat', 'Hats'], ['face', 'Faces'], ['neck', 'Necks'], ['top', 'Tops'], ['back', 'Backs'], ['paw', 'Paws']];
// cost = treats. box = where the thing is in its picture (x, y, width, height), for its card in the closet.
const WEAR = [
  ['flower', 'hat', 'Daisy clip', 15, [63, 17, 28, 24]], ['hairbow', 'hat', 'Hair bow', 15, [63, 16, 30, 19]], ['party', 'hat', 'Party hat', 20, [39, 0, 35, 32]], ['beanie', 'hat', 'Bobble hat', 20, [25, 9, 62, 33]], ['sprout', 'hat', 'Head sprout', 20, [36, 2, 42, 29]], ['beret', 'hat', 'Beret', 25, [26, 2, 59, 31]], ['straw', 'hat', 'Sun hat', 25, [16, 7, 79, 30]], ['bunny', 'hat', 'Bunny ears', 30, [32, 0, 48, 34]], ['chef', 'hat', 'Chef hat', 30, [33, 6, 46, 30]], ['captain', 'hat', 'Captain hat', 30, [34, 15, 45, 21]], ['frog', 'hat', 'Frog hat', 35, [30, 3, 53, 32]], ['nightcap', 'hat', 'Nightcap', 35, [27, 8, 74, 48]], ['cowboy', 'hat', 'Cowboy hat', 40, [13, 5, 86, 32]], ['witch', 'hat', 'Witch hat', 45, [18, 1, 77, 36]], ['tophat', 'hat', 'Top hat', 45, [32, 3, 49, 30]], ['phones', 'hat', 'Headphones', 50, [20, 16, 73, 43]], ['horn', 'hat', 'Unicorn horn', 60, [35, 0, 42, 36]], ['halo', 'hat', 'Halo', 70, [34, 0, 44, 18]], ['crown', 'hat', 'Royal crown', 90, [36, 10, 40, 23]],
  ['cheeks', 'face', 'Star cheeks', 15, [22, 51, 67, 13]], ['glasses', 'face', 'Clever glasses', 20, [32, 38, 48, 22]], ['moustache', 'face', 'Moustache', 25, [30, 57, 53, 16]], ['monocle', 'face', 'Monocle', 30, [58, 37, 27, 41]], ['shades', 'face', 'Cool shades', 35, [26, 41, 60, 19], 1], ['hearts', 'face', 'Heart shades', 40, [26, 39, 60, 20], 1], ['mask', 'face', 'Hero mask', 45, [25, 38, 62, 22]],
  ['collar', 'neck', 'Bell collar', 10, [28, 60, 59, 24]], ['bow', 'neck', 'Bow tie', 20, [40, 62, 32, 16]], ['bandana', 'neck', 'Bandana', 20, [30, 62, 52, 27]], ['scarf', 'neck', 'Woolly scarf', 25, [27, 62, 59, 34]], ['tie', 'neck', 'Smart tie', 30, [31, 61, 52, 42]], ['lei', 'neck', 'Flower chain', 35, [21, 56, 70, 29]], ['pearls', 'neck', 'Pearls', 40, [27, 60, 59, 24]], ['medal', 'neck', 'Gold medal', 60, [33, 61, 47, 38]],
  ['hood1', 'top', 'Delta-purr hoodie', 150, [10, 53, 94, 56]], ['hood2', 'top', 'Mystical Meow-gical hoodie', 150, [10, 53, 94, 56]],
  ['cape', 'back', 'Hero cape', 50, [0, 48, 112, 61]], ['butterfly', 'back', 'Butterfly wings', 65, [0, 24, 113, 65]], ['dragon', 'back', 'Leafy wings', 70, [0, 21, 113, 50]], ['angel', 'back', 'Cloud wings', 80, [0, 29, 112, 40]],
  ['yarnball', 'paw', 'Ball of yarn', 20, [5, 83, 47, 27]], ['posy', 'paw', 'Flowers', 25, [37, 68, 38, 39]], ['plush', 'paw', 'Fish toy', 30, [37, 79, 49, 26]], ['balloon', 'paw', 'Balloon', 35, [88, 2, 28, 94]], ['duck', 'paw', 'Tiny duck', 45, [3, 79, 34, 28]], ['wand', 'paw', 'Star wand', 55, [0, 38, 28, 61]],
].map(([id, slot, name, cost, box, hides]) => ({ id, slot, name, cost, box, hides }));
const WEARS = Object.fromEntries(WEAR.map(w => [w.id, w])), BEHIND = ['cape', 'butterfly', 'dragon', 'angel'], INFRONT = w => w === 'cape' || !BEHIND.includes(w);
const wearSVG = w => { const [x, y, a, b] = w.box, im = n => `<image href="art/wear-${n}.webp" width="118" height="110"/>`; return `<svg viewBox="${x - 2} ${y - 2} ${a + 4} ${b + 4}" aria-hidden="true">${BEHIND.includes(w.id) ? im(w.id + '-b') : ''}${INFRONT(w.id) ? im(w.id) : ''}</svg>`; };

const petName = s => String(s || '').replace(/[<>&"`]/g, '').replace(/'/g, '’').replace(/\s+/g, ' ').trim().slice(0, 12).trim(); // safe to put on a page as it is
const isDark = p => { const h = FURS[p.fur]; return .3 * parseInt(h.slice(1, 3), 16) + .59 * parseInt(h.slice(3, 5), 16) + .11 * parseInt(h.slice(5), 16) < 115; };
const anyOf = o => { const k = Array.isArray(o) ? o : Object.keys(o); return k[Math.random() * k.length | 0]; };
const newPet = () => { const fur = anyOf(FURS); let dk = anyOf(DYES); if (fur === 'white' && dk === 'snow') dk = 'rust'; return { name: '', fur, pat: anyOf(Object.keys(PATS).slice(1)), dk, eye: anyOf(['dot', 'big', 'happy', 'lash', 'star', 'wink']), wear: {}, bits: BITS.map(b => Math.random() * b[1].length | 0), day: '', home: 'den' }; };
// Anything that comes from outside this device goes through here: only known values get out.
function cleanPet(o, closet, rooms) {
  if (!o || typeof o !== 'object') return null; const has = (t, k) => typeof k === 'string' && Object.hasOwn(t, k), name = petName(o.name); if (!name || !has(FURS, o.fur) || !has(PATS, o.pat) || !has(DYES, o.dk) || !has(EYES, o.eye)) return null;
  const wear = {}; for (const [s] of SLOTS) { const w = o.wear && o.wear[s]; if (has(WEARS, w) && WEARS[w].slot === s && closet.includes(w)) wear[s] = w; }
  return { name, fur: o.fur, pat: o.pat, dk: o.dk, eye: o.eye, wear, bits: BITS.map((b, i) => Number.isInteger(o.bits?.[i]) && b[1][o.bits[i]] ? o.bits[i] : 0), day: /^\d{4}-\d\d-\d\d$/.test(o.day) ? o.day : '', home: rooms.includes(o.home) ? o.home : 'den' };
}

// ---------- the picture: white knitted layers, dyed and stacked on a canvas, kept for next time ----------
const blend = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const LAYER = {}, PETPIC = {}, BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const layer = n => LAYER[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete LAYER[n]; no(n); }; i.src = `art/${n}.webp`; });
function layersOf(p) { // [picture, dye]
  const fur = FURS[p.fur], dk = p.pat === 'plain' ? blend(fur, '#000000', .16) : DYES[p.dk], pale = blend(fur, '#ffffff', p.pat === 'tux' ? .88 : .72), worn = SLOTS.map(s => p.wear[s[0]]).filter(Boolean), under = ['patches', 'points'].includes(p.pat), o = [];
  for (const w of worn) if (BEHIND.includes(w)) o.push([`wear-${w}-b`]);
  o.push(['pet-tail', dk], ['pet-fur', fur]); if (under) o.push(['pet-' + p.pat, dk]);
  o.push([p.pat === 'tux' ? 'pet-tux' : 'pet-belly', pale]); if (!under && !['plain', 'tux'].includes(p.pat)) o.push(['pet-' + p.pat, dk]);
  if (p.wear.top) o.push(['wear-' + p.wear.top]); // under the chin and the paws
  o.push(['pet-paws', p.pat === 'points' ? dk : pale], ['pet-face-' + (isDark(p) ? 'l' : 'd')]);
  for (const s of ['neck', 'paw', 'face', 'hat', 'back']) if (p.wear[s] && INFRONT(p.wear[s])) o.push(['wear-' + p.wear[s]]);
  return o;
}
const petKey = p => [p.fur, p.pat, p.dk, ...SLOTS.map(s => p.wear[s[0]] || '')].join('.');
async function knit(p, k) {
  try {
    const L = layersOf(p), im = await Promise.all(L.map(l => layer(l[0]))), W = Math.max(...im.map(i => i.width)), H = Math.max(...im.map(i => i.height)), mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, out = mk(), x = out.getContext('2d'), tmp = mk(), t = tmp.getContext('2d');
    L.forEach(([, dye], i) => {
      if (!dye) return x.drawImage(im[i], 0, 0, W, H); t.globalCompositeOperation = 'copy'; t.drawImage(im[i], 0, 0, W, H);
      const bright = [1, 3, 5].map(j => Math.min(255, Math.round(parseInt(dye.slice(j, j + 2), 16) / .86))); // the wool was drawn a little grey, to keep its light and shade
      t.globalCompositeOperation = 'multiply'; t.fillStyle = `rgb(${bright})`; t.fillRect(0, 0, W, H); t.globalCompositeOperation = 'destination-in'; t.drawImage(im[i], 0, 0, W, H); x.drawImage(tmp, 0, 0);
    });
    const blob = await new Promise(ok => out.toBlob(ok)); PETPIC[k] = URL.createObjectURL(blob); document.querySelectorAll(`image[data-pk="${k}"]`).forEach(e => e.setAttribute('href', PETPIC[k]));
  } catch { delete PETPIC[k]; }
}
function petSVG(p, o = {}) {
  const k = petKey(p); if (!(k in PETPIC)) { PETPIC[k] = ''; knit(p, k); }
  const d = isDark(p), hide = Object.values(p.wear).some(w => WEARS[w]?.hides), e = o.sleep ? d ? 'shut-l' : 'shut' : d && !EYES[p.eye][2] ? 'l-' + p.eye : EYES[p.eye][1];
  return `<svg class="cat" viewBox="0 0 106 108" aria-hidden="true"><image data-pk="${k}" href="${PETPIC[k] || BLANK}" x="-4" y="-2" width="118" height="110"/>${hide ? '' : `<g class="eyes"><image href="art/eye-${e}.webp" x="21" y="31" width="62" height="34"/></g>`}</svg>`;
}
