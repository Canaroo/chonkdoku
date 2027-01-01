'use strict';
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const app = $('#app'), over = $('#over'), nav = $('#nav'), fx = $('#fx');
const later = (f, t) => setTimeout(f, t), pick = a => a[Math.random() * a.length | 0];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- saved progress ----------
const KEY = 'chonkdoku1', WHO = 'chonkdoku-players';
const VERSION = '3.5'; // shown on the home screen
const fresh = () => ({ stars: {}, treats: 0, items: [], seen: { pats: 1 }, daily: {}, room: ['biscuit', 'dumpling', 'mochi'], met: [], cur: {}, nap: 0, napw: 0, shown: 0, homes: {}, doors: [], spot: {}, run: 0, last: '', pet: null, closet: [], v: 2, set: { snd: true, mus: true, auto: false, pat: true, buzz: true } });
const S = fresh();
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
function load(o) {
  Object.assign(S, fresh()); if (!o) return;
  for (const k in S) if (o[k] != null) S[k] = k === 'set' ? { ...S.set, ...o.set } : o[k];
  // version 2 changed every board: stars, cats and furniture stay, half-played boards don't
  if (o.v !== 2) { S.v = 2; S.cur = {}; S.set.auto = false; }
  // the faint patterns arrived later: switch them on once, then it's the player's choice
  if (!o.seen?.pats) { S.seen.pats = 1; S.set.pat = true; }
}
// The first player keeps the original save key, so nobody who played before names existed loses anything.
let P = read(WHO); if (!P || !Array.isArray(P.list) || !P.list.length) P = { now: 0, list: [{ id: '', name: '', cat: 'biscuit' }] };
const me = () => P.list[P.now] || P.list[0], slot = p => KEY + (p.id && '-' + p.id);
load(read(slot(me())));
// kept = what this page last put in (or took out of) the browser's storage, to notice when the game is also open somewhere else.
const raw = () => { try { return localStorage.getItem(slot(me())); } catch { return null; } };
let saveOk = true, kept = raw();
const save = () => { saveOk = write(slot(me()), S); if (saveOk) kept = raw(); else noSave(); }, saveWho = () => write(WHO, P);
function become(i) { save(); P.now = i; saveWho(); kept = raw(); load(read(slot(me()))); save(); }
// Score: every star is 100 points, every Nap Club puzzle is 50.
const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0), points = o => o ? (sum(o.stars) + sum(o.daily)) * 100 + (o.napw || 0) * 50 : 0;
// Everyone on the scoreboard as last seen, plus the players on this device.
function ranking(mine = points(S)) {
  return [...Online.others(), ...P.list.map((p, i) => ({ name: p.name || 'You', ...(o => ({ cat: o?.pet ? { id: 'pet', name: o.pet.name, pet: o.pet } : p.cat, pts: i === P.now ? mine : points(o) }))(i === P.now ? S : read(slot(p))), me: i === P.now, player: p }))].sort((a, b) => b.pts - a.pts || (b.me ? 1 : 0) - (a.me ? 1 : 0));
}
const rankOf = mine => ranking(mine).findIndex(x => x.me) + 1, ahead = mine => { const a = ranking(mine), i = a.findIndex(x => x.me); return a[i - 1]; };
const posn = n => n > Online.TOP ? Online.TOP + '+' : n; // only the top scores are fetched, so further down is a guess
// A level's number in LEVELS (and in saves) never changes. ORDER is where it comes in the game: twenty per place, with
// boards 50 to 99, which arrived later, woven between the first fifty. POS is the way back.
const STAGE = 20, ORDER = [0, 1, 2, 3, 4].flatMap(ch => [0, 1, 50, 2, 51, 3, 52, 4, 53, 5, 54, 55, 6, 56, 7, 57, 8, 58, 59, 9].map(j => ch * 10 + j)), ALL = ORDER.length;
const POS = []; ORDER.forEach((id, i) => { POS[id] = i; });
// How far along: one past the furthest level finished. Someone who played before the extra levels came can have gaps behind them.
const front = () => { for (let i = ALL; i; i--) if (S.stars[ORDER[i - 1]]) return i; return 0; };
const gapFrom = (i = 0) => { const f = front(); for (; i < f; i++) if (!S.stars[ORDER[i]]) return i; return -1; };
const gaps = () => ORDER.slice(0, front()).filter(id => !S.stars[id]).length;
// The player's own cat goes by the id 'me', wherever a cat can go: boards, rooms, the home screen.
CAT.me = { id: 'me', enter: 'bounce', get pet() { return S.pet; }, get name() { return S.pet?.name || 'Your cat'; }, get say() { return [`Hi, ${esc(me().name || 'you')}!`, 'I live here!', `Got any ${BITS[0][1][S.pet?.bits[0] || 0].toLowerCase()}?`, 'You are my favourite.', 'Do I look good? I look good.']; } };
const myCat = () => S.pet ? 'me' : me().cat, petOf = i => { const o = i === P.now ? S : read(slot(P.list[i])); return o?.pet ? { id: 'pet', pet: o.pet } : P.list[i].cat; };
// What everything pays, in treats. Prices are in room.js and closet.js; tools/economy-check.js adds it all up.
const PAY = { level: st => 10 + st * 5, jar: 15, place: 50, daily: 20, week: 30, nap: { 8: 10, 9: 12, 10: 15 } };
const owned = () => CATS.filter(c => c.at === 0 || S.met.includes(c.id));
// ---------- secret cats ----------
// S.room is who lives in the Den; S.homes has the other rooms. S.spot = { item: [room number, x, y] }, room -1 is put away. S.run = perfect wins in a row.
const FULL = 5, PRESENT = 25, isOpen = k => k === 'den' || S.doors.includes(k), livers = k => k === 'den' ? S.room : S.homes[k] || [];
const setLivers = (k, a) => { if (k === 'den') S.room = a; else S.homes[k] = a; };
const homeOf = id => ROOMS.find(m => livers(m.id).includes(id));
const moveCat = (id, k) => { const h = homeOf(id); if (h) setLivers(h.id, livers(h.id).filter(x => x !== id)); if (k) setLivers(k, [...livers(k), id].slice(-FULL)); };
const spotOf = t => S.spot[t.id] || [t.r || 0, t.x, t.y];
const progress = c => ({ marble: () => Object.values(S.stars).filter(x => x === 3).length, pepper: () => S.seen.fpepper ? 3 : S.run, sunny: () => Object.keys(S.daily).length, snooze: () => S.napw, zippy: () => S.seen.fzippy ? 1 : 0 })[c.id]();
// Everyone who has earned their way in but hasn't been let in yet.
const waiting = () => CATS.filter(c => c.how && !S.met.includes(c.id) && (c.how === 'feat' ? progress(c) >= (c.of || 1) : c.how === 'item' ? S.items.includes(c.item) : c.how === 'find' && S.seen['f' + c.id]));
function admit(c) {
  S.met.push(c.id); if (c.how && c.how !== 'box') S.treats += PRESENT;
  const own = c.item && spotOf(ITEM[c.item])[0], k = [ROOMS[own], ...ROOMS].find(m => m && isOpen(m.id) && livers(m.id).length < FULL); if (k) moveCat(c.id, k.id); save();
}
const buzz = p => { if (S.set.buzz && navigator.vibrate) try { navigator.vibrate(p); } catch {} };

// ---------- little pictures ----------
const svg = (b, v = '0 0 32 32') => `<svg viewBox="${v}" aria-hidden="true">${b}</svg>`;
// everything is a stitched picture in art/ (made by tools/art)
const pic = (n, v = 32) => svg(`<image href="art/${n}.webp" width="${v}" height="${v}"/>`, `0 0 ${v} ${v}`);
// yarn X's: three versions; the rug decides between light and dark yarn (--x)
const X = i => `<em class="xm" style="background-position:${i * 50}% 0" aria-hidden="true"></em>`, paws = [0, 1, 2].map(X), paw = c => paws[(c * 7 + (c >> 2)) % 3], pawC = paws[0];
const heart = pic('heart'), star = on => pic(on ? 'star' : 'star0'), fish = pic('fish');
const stars = n => `<div class="stars">${[1, 2, 3].map(i => star(i <= n)).join('')}</div>`;
const treats = n => `<span class="treat">${fish}${n}</span>`;
// icons are bits of twisted yarn
const stroke = d => svg(`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="currentColor" stroke-width="4"/><path d="${d}" stroke="#000" stroke-opacity=".26" stroke-width="3.4" stroke-linecap="butt" stroke-dasharray=".9 2.3"/></g>`);
const ICO = { back: stroke('M20 6L10 16L20 26'), redo: stroke('M25 9A11 11 0 1 0 27 17M26 3V10H19'), undo: stroke('M11 7L5 13L11 19M6 13H20A6 6 0 0 1 20 25H14'), save: stroke('M6 5H20L27 12V27H5V5ZM11 5V12H19V5M10 27V18H22V27'), gear: stroke('M24 16A8 8 0 1 1 8 16A8 8 0 1 1 24 16M24.0 16.0L28.5 16.0M21.7 21.7L24.8 24.8M16.0 24.0L16.0 28.5M10.3 21.7L7.2 24.8M8.0 16.0L3.5 16.0M10.3 10.3L7.2 7.2M16.0 8.0L16.0 3.5M21.7 10.3L24.8 7.2M18.5 16A2.5 2.5 0 1 1 13.5 16A2.5 2.5 0 1 1 18.5 16'), bulb: pic('bulb'),
  home: stroke('M4 15L16 5L28 15M8 13V27H24V13'), map: stroke('M7 26C2 16 20 20 16 12C14 7 22 4 26 7'), cat: stroke('M7 27C4 18 5 10 6 5L12 10H20L26 5C27 10 28 18 25 27ZM12 17V18M20 17V18'), room: stroke('M5 27V16A3 3 0 0 1 11 16V20H21V16A3 3 0 0 1 27 16V27ZM9 13V8A3 3 0 0 1 12 5H20A3 3 0 0 1 23 8V13'), book: stroke('M16 8C12 5 7 5 4 6V25C8 24 12 24 16 27C20 24 24 24 28 25V6C25 5 20 5 16 8ZM16 8V26') };
const HOT = svg('<image href="art/oven.webp" width="32" height="32"/><rect class="fire" x="7" y="15" width="18" height="11" rx="3" fill="#ffe27a"/><g class="steam" fill="none" stroke="#fff6e6" stroke-width="2" stroke-linecap="round"><path d="M10 5Q8 3 10 1T10 -3"/><path d="M16 4Q14 2 16 0T16 -4"/><path d="M22 5Q20 3 22 1T22 -3"/></g>');
const CRATE = pic('crate'), FOG = pic('fog');

// ---------- rugs ----------
// name, colour, stitch, yarn of an X on it. Each stitch picture averages out to exactly its rug's colour. Chosen so every pair also stays apart in colour-blind sight (tools/colour-check.js).
const DARK = '#4a2538', CHALKY = '#fff3dc';
const HUES = ['#e09bc1', '#ffe15a', '#4fb6fb', '#8ecc79', '#8c71cc', '#f28a12', '#ccd9e6', '#d7504f', '#834e2b', '#329182'];
const RUGS = ['pink', 'yellow', 'blue', 'green', 'purple', 'orange', 'grey', 'red', 'brown', 'teal'].map((n, i) => [n, HUES[i], `url(art/tile-${i}.webp)`, i === 4 || i > 6 ? CHALKY : DARK]);
const yarn = r => `url(art/x-${RUGS[r][3] === DARK ? 'd' : 'l'}.webp)`;
const shade = (h, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// Quilt patches: which sides of a tile carry on into the same rug
const seams = (look, c, n) => { const k = c % n, v = look(c); return `${k && look(c - 1) === v ? ' sl' : ''}${k < n - 1 && look(c + 1) === v ? ' sr' : ''}${c >= n && look(c - n) === v ? ' st' : ''}${c < n * n - n && look(c + n) === v ? ' sb' : ''}`; };

// ---------- story ----------
const CH = [
  { name: 'Blanket Fort', key: 'fort', bg: '#a04651', twist: 'One cat per row, column and rug. And nobody likes being squashed.', by: 'pudge',
    a: [['biscuit', 'Emergency! Look up! Somebody took a bite out of the moon!'], ['pudge', 'A large bite. Suspiciously large. We need detectives.'], ['dumpling', 'We need a nap.'], ['pudge', 'We need detectives who sit in exactly the right places. To the blanket fort!']],
    b: [['mochi', 'Look what I found under the blankets! Silver fluff!'], ['pudge', 'None of us is silver. And it is outlined a little.'], ['biscuit', 'It smells like fresh buns. To the bakery!']] },
  { name: 'Midnight Bakery', key: 'bakery', bg: '#7c4434', twist: 'Some cats are already asleep. And nobody sits on a hot oven.', by: 'crumpet', teaser: 'Something smells of butter.',
    a: [['crumpet', 'Shh! Half my bakers are asleep where they stood. Mind the ovens!'], ['biscuit', 'Has anyone odd been in? Eaten a moon, perhaps?']],
    b: [['crumpet', 'Every night I leave one round bun on the windowsill. Every morning it is gone.'], ['meatball', 'It was not me. I would have taken two.'], ['crumpet', 'And there is always a humming sound. From above.']] },
  { name: 'Fish Market', key: 'market', bg: '#1a6c7f', twist: 'A crate\'s number tells you how many cats touch it.', by: 'flop', teaser: 'You can hear gulls.',
    a: [['flop', 'Ahoy! Each crate counts the cats around it. Corners too.'], ['pudge', 'Numbers that count their neighbours. How delicious.']],
    b: [['flop', 'Funny thing. The tide has been purring.'], ['noodle', 'The tide? PURRING? I must sit down.'], ['olive', 'The moon pulls the tide. So who is purring?'], ['pudge', 'To the rooftops. We need to get closer.']] },
  { name: 'Foggy Rooftops', key: 'roofs', bg: '#4c5f86', twist: 'Fog hides the rug colours. Seat a cat nearby and it clears.', by: 'nimbus', teaser: 'You can\'t see a thing up there.',
    a: [['nimbus', 'Careful. The fog is thick tonight. A big warm cat will puff it away.'], ['biscuit', 'I am a big warm cat!']],
    b: [['truffle', 'The fog is warm. Like... breath?'], ['olive', 'Silver fluff. Round buns. Purring. Warm breath.'], ['bean', 'Um. I think the moon has ears.'], ['pudge', 'To the tower. Quietly.']] },
  { name: 'Moon Tower', key: 'tower', bg: '#25457c', twist: 'Ovens, crates, sleepers and fog, all at once.', by: 'olive', teaser: 'The top is lost in the clouds.',
    a: [['pudge', 'This is the last climb, detective. Everything you have learned, all together.'], ['meatball', 'I am not scared. You are scared.']],
    b: [['mochi', 'The bite! It is not a bite at all! She was curled up with her back to us!'], ['luna', '...oh. You can see me.'], ['luna', 'I watch you all pile up together every night. It looked so warm. I got a little lonely.'], ['biscuit', 'You ate the buns?'], ['luna', 'I ate the buns.'], ['pudge', 'Then the case is closed. Nobody ate the moon. The moon is simply a very large cat.'], ['dumpling', 'Scoot over, everyone. Make room.']] },
];

// ---------- cat school ----------
const T = [
  { at: 1, name: 'The Squeeze', sud: 'Sudoku players call this a pointing pair.', text: 'The whole pink rug is in one row. We don\'t know which tile gets the cat yet, but pink will use up that row. So X the outlined tiles.', m: { n: 5, reg: '1112210002133224433244444', hi: [5, 9] } },
  { at: 3, name: 'The Big Bottom', sud: 'In Sudoku: cross out any spot that would leave a group with nowhere to go.', text: 'If a cat sat on any outlined tile, its big bottom would block every spot on the pink rug. Pink still needs a cat, so X those tiles.', m: { n: 5, reg: '1111210222300223334434444', hi: [7, 10, 16] } },
  { at: 6, name: 'The Twin Nap', sud: 'Sudoku players call this a naked pair.', text: 'Pink and yellow only have tiles in the same two rows. Two rugs, two rows: they fill both. So X the other rugs\' tiles in those rows.', m: { n: 5, reg: '0011200122332223444233444', hi: [4, 8, 9] } },
  { at: 14, name: 'The Triple Snooze', sud: 'Sudoku players call this a naked triple.', text: 'The Twin Nap with three. If three rugs only have free tiles in the same three rows, those rows belong to them. X the other rugs\' tiles in those rows.', m: { n: 6, reg: '001123001223011233444553445533445553', hi: [5, 11, 16, 17] } },
];
function mini(m) {
  const n = m.n;
  return `<div class="mini" style="--n:${n}"><div class="grid">${[...m.reg].map((r, c) => `<div class="c ${m.hi.includes(c) ? 'tgt' : ''}${seams(c => m.reg[c], c, n)}" style="${pos(c, n)}${rug(+r)}"><u></u><i></i>${m.hi.includes(c) ? `<div class="mk">${paw(c)}</div>` : ''}</div>`).join('')}</div></div>`;
}
const pos = (c, n) => `left:${c % n * 100 / n}%;top:${(c / n | 0) * 100 / n}%;width:${100 / n}%;height:${100 / n}%;`;
const rug = r => `--c:${RUGS[r][1]};--d:${shade(RUGS[r][1], .8)};--x:${yarn(r)};--p:${RUGS[r][2]};`;

// ---------- the moon fills in as the story goes on ----------
function moon(p) {
  const id = 'm' + (Math.random() * 1e6 | 0), im = n => `<image href="art/${n}.webp" x="-20" y="-20" width="160" height="160"/>`, bite = `cx="${102 + p * 34}" cy="${46 - p * 8}" r="${46 - p * 12}"`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><mask id="${id}"><rect x="-20" y="-20" width="160" height="160" fill="#fff"/>${p < 1 ? `<circle ${bite} fill="#000"/>` : ''}</mask><clipPath id="${id}c"><circle cx="60" cy="60" r="43"/></clipPath></defs>
  <circle cx="60" cy="60" r="43" fill="#ffe9a8" opacity=".12"/><g mask="url(#${id})">${p >= .6 ? `<g opacity="${p >= 1 ? 1 : .6}">${im('moon-ears')}</g>` : ''}${im('moon')}${p < 1 ? `<g clip-path="url(#${id}c)" fill="none"><circle ${bite} stroke="#a86a10" stroke-opacity=".38" stroke-width="9"/><circle ${bite} stroke="#fff3dc" stroke-width="7" stroke-dasharray="1.800 4.200"/></g>` : ''}${p >= 1 ? '<g fill="none" stroke="#6b3f24" stroke-width="3.600" stroke-linecap="round"><path d="M38 56Q44 62 50 56M70 56Q76 62 82 56M54 66Q57 70 60 66Q63 70 66 66"/></g>' : ''}</g></svg>`;
}

// ---------- particles ----------
function burst(x, y, kind, n = 10) {
  const art = { flour: 'puff', fur: 'puff', star: 'star', heart: 'heart', fish: 'fish' }[kind];
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'), a = Math.random() * 6.28, d = 40 + Math.random() * (kind === 'conf' ? 230 : 70), z = kind === 'fur' ? 12 : 22;
    e.style.cssText = `left:${x - z / 2}px;top:${y - z / 2}px;width:${z}px;height:${z}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - (kind === 'heart' ? 60 : 10)}px;--r:${Math.random() * 400 - 200}deg;--z:${kind === 'conf' ? .9 : kind === 'flour' ? 1.7 : .4};--d:${kind === 'conf' ? 1.5 : .7}s`;
    if (art) e.innerHTML = pic(art); else { e.className = i % 3 ? 'btn' : 'bit'; e.style.backgroundColor = pick(RUGS)[1]; } fx.append(e); later(() => e.remove(), 1600);
  }
}
// a cheerful word that pops up and floats away
function shout(text, x, y, size = 24, ribbon) {
  const e = document.createElement('b'); e.className = 'shout' + (ribbon ? ' ribbon' : ''); e.textContent = text; e.style.fontSize = size + 'px'; fx.append(e);
  const w = e.offsetWidth / 2 + 8; e.style.left = Math.max(w, Math.min(innerWidth - w, x)) + 'px'; e.style.top = Math.max(60, y) + 'px'; later(() => e.remove(), ribbon ? 1900 : 1250);
}
// a lost heart splits down the middle and falls
function crack(x, y) { for (const h of ['l', 'r']) { const e = document.createElement('em'); e.className = 'half ' + h; e.style.left = x + 'px'; e.style.top = y + 'px'; e.innerHTML = heart; fx.append(e); later(() => e.remove(), 1100); } }
function rain(n = 70) { for (let i = 0; i < n; i++) { const e = document.createElement('u'); e.className = i % 3 ? 'btn' : 'bit'; e.style.cssText = `left:${Math.random() * 100}%;--w:${Math.random() * 120 - 60}px;--r:${Math.random() * 1400 - 700}deg;animation-duration:${1.6 + Math.random() * 1.4}s;animation-delay:${Math.random() * .7}s;background-color:${pick(RUGS)[1]}`; fx.append(e); later(() => e.remove(), 3900); } } // buttons and snips of yarn
const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

// ---------- screens ----------
let screen = 'home', stop = () => {}, freshen = () => {};
const TABS = [['home', 'Home', ICO.home], ['levels', 'Levels', ICO.map], ['cats', 'Cats', ICO.cat], ['room', 'Room', ICO.room], ['tricks', 'Tricks', ICO.book]];
function go(to, ...a) {
  document.body.classList.toggle('pats', S.set.pat);
  stop(); stop = () => {}; Sound.purr(false); over.innerHTML = ''; if (to !== screen) $$('.shout').forEach(e => e.remove()); screen = to; if (to !== 'me') draft = null; $('.toast')?.remove(); Sound.mood(to === 'room' ? 'room' : 'home');
  nav.hidden = to === 'play';
  nav.innerHTML = TABS.map(([k, t, i]) => `<button data-go="${k}" class="${k === to || to === 'me' && k === 'cats' ? 'on' : ''}"${k === to ? ' aria-current="page"' : ''}>${i}${t}${k === 'cats' && waiting().length || k === 'levels' && !S.seen.more && gaps() ? '<i class="dot"></i>' : ''}</button>`).join('');
  VIEW[to](...a); freshen(); Online.nudge();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { Sound.tap(); go(b.dataset.go); } });
document.addEventListener('pointerdown', () => Sound.wake(), true);
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

function modal(html, acts = {}) {
  over.innerHTML = `<div class="veil"><div class="card" role="dialog" aria-modal="true">${html}</div></div>`;
  over.onclick = e => { const b = e.target.closest('[data-a]'); if (b && acts[b.dataset.a]) acts[b.dataset.a](b); };
  $('button', over)?.focus({ preventScroll: true });
}
const shut = () => { over.innerHTML = ''; over.onclick = null; };
function story(list, bg, p, then) {
  let i = 0;
  const show = () => {
    if (i >= list.length) { shut(); return then(); }
    const [id, text] = list[i], c = CAT[id];
    over.innerHTML = `<button class="skip" data-a="skip">Skip</button><button class="story" style="background:${bg}"><span class="sm">${moon(p)}</span><span class="bigcat">${catSVG(id)}</span><span class="bub"><b>${c.name}</b>${text}</span><span class="tip">Tap to go on</span></button>`;
    Sound.meow(.7 + (CATS.indexOf(c) * 37 % 10) / 12);
  };
  over.onclick = e => { if (e.target.closest('[data-a=skip]')) i = list.length; else i++; show(); };
  show();
}
function settings() {
  const R = [['mus', 'Music'], ['snd', 'Squishes and meows'], ['auto', 'Auto X: cross out blocked tiles for me'], ['pat', 'Rug patterns: easier to tell colours apart'], ['buzz', 'Buzz on touch (Android)']];
  modal(`<h2>Settings</h2>${R.map(([k, t]) => `<button class="row ${S.set[k] ? 'on' : ''}" data-a="t" data-k="${k}" role="switch" aria-checked="${S.set[k]}"><span>${t}</span><span class="tog"></span></button>`).join('')}<button class="big quiet" data-a="b">Back up my game</button><p style="font-size:15px">Your game saves by itself on this device, even in the middle of a puzzle. A backup lets you move it or get it back.</p><button class="big moon" data-a="x">Done</button><button data-a="r" style="min-height:44px;font-weight:600;color:#a33">Start the whole game again</button>`, {
    x: shut, b: backup, t: b => { const k = b.dataset.k; S.set[k] = !S.set[k]; save(); b.classList.toggle('on'); b.setAttribute('aria-checked', S.set[k]); document.body.classList.toggle('pats', S.set.pat); Sound.tap(); },
    r: () => modal(`<div class="face">${catSVG('bean')}</div><h2>Start over?</h2><p>This clears every star, cat and piece of furniture for ${esc(me().name || 'you')}. Other players keep theirs.</p><button class="big moon" data-a="n">Keep my cats</button><button class="big quiet" data-a="y">Start over</button>`, { n: shut, y: () => { load(null); save(); go('home'); } }) });
}
const face = (c, o) => catSVG(c, o);

// ---------- backup codes: one player's whole game as plain letters and digits, so any app can carry it ----------
const DAY = 864e5, SETS = ['snd', 'mus', 'auto', 'pat', 'buzz'], check = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 2176782336; return h.toString(36).padStart(6, '0'); };
function makeCode() {
  const days = Object.keys(S.daily).sort(), t0 = Date.parse(days[0]), d = []; days.forEach(k => { d[Math.round((Date.parse(k) - t0) / DAY)] = S.daily[k]; });
  const cur = {}; for (const k in S.cur) if (k[0] === 'l') { const c = S.cur[k]; cur[k.slice(1)] = [c.cats, c.marks, c.hearts, +!!c.asked]; }
  const o = { n: me().name, c: me().cat, s: [...Array(ALL)].map((_, i) => S.stars[i] || 0).join(''), t: S.treats, i: S.items, e: Object.keys(S.seen), d: days.length ? [days[0], Array.from(d, x => x || 0).join('')] : 0, r: S.room, m: S.met, x: cur, p: S.nap, w: S.napw, k: S.pet || 0, l: S.closet, h: S.homes, g: S.doors, f: S.spot, u: S.run, o: SETS.map(k => +!!S.set[k]).join('') };
  let hex = '1'; for (const b of new TextEncoder().encode(JSON.stringify(o))) hex += b.toString(16).padStart(2, '0');
  const body = BigInt('0x' + hex).toString(36); return ('chonk1' + body + check(body)).toUpperCase();
}
// Returns { name, cat, save }, or null. A code can come from anywhere, so every value is checked and nothing unknown gets through.
function readCode(text) {
  for (const t of [text, text.replace(/\s+/g, '')]) for (const m of t.toLowerCase().matchAll(/chonk1([0-9a-z]{7,60000})/g)) try {
    const body = m[1].slice(0, -6); if (check(body) !== m[1].slice(-6)) continue;
    let n = 0n; for (let i = 0; i < body.length; i += 10) { const q = body.slice(i, i + 10); n = n * 36n ** BigInt(q.length) + BigInt(parseInt(q, 36)); }
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(n.toString(16).slice(1).match(/../g), h => parseInt(h, 16))));
    const num = (v, max) => Number.isInteger(v) && v >= 0 ? Math.min(v, max) : 0, only = (a, ok) => [...new Set(Array.isArray(a) ? a : [])].filter(x => typeof x === 'string' && ok(x)), cat = x => x !== 'me' && Object.hasOwn(CAT, x), z = fresh();
    if (/^[0-3]{50}([0-3]{50})?$/.test(o.s)) [...o.s].forEach((c, i) => { if (/[1-3]/.test(c)) z.stars[i] = +c; });
    if (Array.isArray(o.d) && /^\d{4}-\d\d-\d\d$/.test(o.d[0]) && /^[0-3]{1,9999}$/.test(o.d[1])) [...o.d[1]].forEach((c, i) => { if (/[1-3]/.test(c)) z.daily[new Date(Date.parse(o.d[0]) + i * DAY).toISOString().slice(0, 10)] = +c; });
    z.treats = num(o.t, 1e6); z.nap = num(o.p, 1e6); z.napw = num(o.w, 1e6);
    z.items = only(o.i, x => Object.hasOwn(ITEM, x)); z.met = only(o.m, cat); z.room = only(o.r, cat).slice(0, FULL); z.run = num(o.u, 1e6);
    const door = x => ROOMS.some(m => m.cost && m.id === x), used = new Set(z.room); z.doors = only(o.g, door);
    for (const m of ROOMS) if (z.doors.includes(m.id) && Object.hasOwn(o.h || {}, m.id)) { z.homes[m.id] = only(o.h[m.id], x => cat(x) && !used.has(x)).slice(0, FULL); z.homes[m.id].forEach(x => used.add(x)); }
    for (const [k, v] of Object.entries(o.f || {})) if (z.items.includes(k) && Array.isArray(v) && v.length === 3 && v.every(Number.isInteger) && v[0] >= -1 && v[0] < ROOMS.length && (v[0] < 1 || z.doors.includes(ROOMS[v[0]].id)) && v[1] >= 0 && v[1] <= 100 && v[2] >= 0 && v[2] <= 100) z.spot[k] = v;
    z.closet = only(o.l, x => Object.hasOwn(WEARS, x)); z.pet = cleanPet(o.k, z.closet, ['den', ...z.doors]);
    only(o.e, x => /^([ab]\d|T\d{1,2}|pats|mv|more|eco3|invite|adopted|f(pepper|zippy|giggles|purrl|peek))$/.test(x)).forEach(k => { z.seen[k] = 1; });
    SETS.forEach((k, i) => { z.set[k] = String(o.o)[i] === '1'; });
    if (!only(o.e, x => x === 'pats').length) z.set.pat = true; // a code from before the faint patterns
    for (const [k, v] of Object.entries(o.x || {})) if (/^\d{1,2}$/.test(k) && k < ALL && Array.isArray(v)) {
      const p = Engine.open(LEVELS[k]), sol = p.sol.map((c, r) => r * p.n + c), cells = (a, ok) => [...new Set(a)].filter(c => Number.isInteger(c) && c >= 0 && c < p.n * p.n && ok(c)), cats = cells([...p.giv, ...v[0]], c => sol.includes(c));
      if (cats.length < p.n && v[2] > 0) z.cur['l' + k] = { cats, marks: cells(v[1], c => !cats.includes(c)), hearts: num(v[2], 3), asked: !!v[3] };
    }
    z.shown = points(z); const name = String(o.n || '').trim().slice(0, 12); if (!name) continue;
    return { name, cat: cat(o.c) ? o.c : 'biscuit', save: z };
  } catch {}
  return null;
}
function backup() {
  if (!me().name) return naming(P.now, true);
  const code = makeCode(), nm = esc(me().name);
  modal(`<div class="face" style="width:92px;height:92px">${face(myCat())}</div><h2>${nm}'s backup</h2><p>This code holds ${nm}'s whole game. Keep it in Notes, or send it to your other device.</p><textarea class="code" id="cd" readonly rows="3" aria-label="Backup code">${code}</textarea><button class="big" data-a="c">Copy code</button>${navigator.share ? '<button class="big moon" data-a="s">Send it</button>' : ''}<p style="font-size:15px">It's a snapshot of right now, so make a new one after you play more.</p><button class="plain" data-a="r">I have a code to use</button><button class="plain" data-a="x">Done</button>`, {
    x: shut, r: () => restore(backup),
    s: () => navigator.share({ text: `Chonkdoku backup for ${me().name}:\n${code}` }).catch(() => {}),
    c: async b => {
      const e = $('#cd'); let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch { e.focus(); e.setSelectionRange(0, code.length); try { ok = document.execCommand('copy'); } catch {} }
      if (!b.isConnected) return; b.textContent = ok ? 'Copied!' : 'Hold the code to copy it'; if (ok) { Sound.yay(3); burst(...mid(b), 'star', 8); } later(() => { b.textContent = 'Copy code'; }, 2200);
    } });
}
function restore(back) {
  modal(`<h2>Use a backup code</h2><p>Paste the whole code here. It starts with CHONK1.</p><textarea class="code" id="cd" rows="5" placeholder="CHONK1..." autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Backup code"></textarea><p id="ne" role="alert"></p><button class="big" data-a="ok">Find my game</button><button class="plain" data-a="x">Go back</button>`, {
    x: back, ok: () => {
      const err = t => { $('#ne').textContent = t; Sound.unpaw(); }, text = $('#cd').value; if (!text.trim()) return err('Paste your code first.');
      const g = readCode(text); if (!g) return err("That code doesn't look right. Copy the whole thing and try again.");
      let i = P.list.findIndex(p => p.name.toLowerCase() === g.name.toLowerCase()); const same = i >= 0, nm = esc(g.name), pts = points(g.save).toLocaleString();
      if (!same) i = !me().name && !points(S) && !Object.keys(S.cur).length ? P.now : P.list.length;
      if (i > 7) return err('This device already has 8 players. Remove one first.');
      const here = same ? points(i === P.now ? S : read(slot(P.list[i]))).toLocaleString() : 0;
      modal(`<div class="face poke">${g.save.pet ? petSVG(g.save.pet) : face(g.cat)}</div><h2>${same ? `Replace ${nm}'s game?` : `Found ${nm}!`}</h2>${same ? `<p><b>Backup:</b> ${pts} points<br><b>On this device:</b> ${here} points</p><p>The backup takes the place of the game here.</p>` : `<p>${pts} points and ${g.save.met.length + CATS.filter(c => !c.at).length} cats.</p>`}<button class="big" data-a="y">${same ? 'Use the backup' : 'Bring it in'}</button><button class="big quiet" data-a="n">${same ? "Keep what's here" : 'Not now'}</button>`, {
        n: back, y: () => {
          save(); if (!P.list[i]) P.list.push({ id: Date.now().toString(36) });
          Object.assign(P.list[i], { name: g.name, cat: g.cat }); P.now = i; saveWho(); load(g.save); save();
          document.body.classList.toggle('pats', S.set.pat); Sound.yay(5); Sound.meow(voice(myCat()), .2); go('home'); shout('Welcome back!', innerWidth / 2, innerHeight * .4, 36); rain(40);
        } });
    } });
}
function players() {
  modal(`<h2>Who's playing?</h2><div class="who2">${P.list.map((p, i) => `<button data-a="p" data-i="${i}" class="${i === P.now ? 'on' : ''}"><span>${face(petOf(i))}</span><b>${esc(p.name || 'You')}</b><small>${points(i === P.now ? S : read(slot(p))).toLocaleString()} points</small></button>`).join('')}${P.list.length < 8 ? `<button data-a="new" class="add"><span>${stroke('M16 6V26M6 16H26')}</span><b>New player</b><small>Own save spot</small></button>` : ''}</div><button data-a="edit" class="plain">Change my name</button>`, {
    p: b => { const i = +b.dataset.i; if (i !== P.now) become(i); Sound.meow(voice(myCat())); if (!me().name) return naming(i, true); go('home'); const e = $('#me'); if (e) { const [x, y] = mid(e); shout(`Hi, ${me().name}!`, x + 40, y + 60, 28); burst(x, y, 'star', 8); } later(() => { if (screen === 'home' && !over.innerHTML) invite(welcomeBack); }, 900); },
    new: () => naming(P.list.length), edit: () => naming(P.now) });
}
function naming(i, first) {
  const old = P.list[i], isNew = !old || !old.name, cats = CATS.filter(c => !c.at).map(c => c.id); const cat = old ? old.cat : cats[P.list.length % cats.length];
  modal(`<h2>${isNew ? 'What should we call you?' : 'Change your name'}</h2><div class="face" id="nf">${face(old ? petOf(i) : cat)}</div><input id="nm" maxlength="12" placeholder="Your nickname" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Your nickname" value="${esc(old ? old.name : '')}"><p id="ne" role="alert"></p><button class="big" data-a="ok">${isNew ? 'Let\'s play!' : 'Save'}</button>${first ? '' : '<button data-a="x" class="plain">Never mind</button>'}${!isNew && P.list.length > 1 ? '<button data-a="rm" class="plain" style="color:#a33">Remove this player</button>' : ''}${isNew ? '<button data-a="bk" class="plain">I have a backup code</button>' : ''}<p style="font-size:14px">${old?.pub ? 'Everyone on the scoreboard sees this name.' : 'Names stay on this device, unless you join the scoreboard.'}</p>`, {
    bk: () => restore(() => naming(i, first)),
    x: () => shut(),
    rm: () => modal(`<div class="face">${face(petOf(i))}</div><h2>Remove ${esc(old.name)}?</h2><p>All their stars and cats go too.</p><button class="big moon" data-a="n">Keep ${esc(old.name)}</button><button class="big quiet" data-a="y">Remove</button>`, { n: shut, y: () => { Online.leave(old); const k = slot(old); P.list.splice(i, 1); P.now = 0; saveWho(); load(read(slot(me()))); if (k !== KEY) write(k, null); else write(KEY, null); go('home'); players(); } }),
    ok: () => {
      const n = $('#nm').value.trim().replace(/\s+/g, ' ').slice(0, 12), bad = !n ? 'Type a nickname first.' : P.list.filter((_, j) => j !== i).some(x => x.name.toLowerCase() === n.toLowerCase()) ? 'Somebody already has that name.' : '';
      if (bad) { $('#ne').textContent = bad; $('#nm').focus(); return Sound.unpaw(); }
      if (old) { old.name = n; old.cat = cat; saveWho(); } else { P.list.push({ id: Date.now().toString(36), name: n, cat }); become(P.list.length - 1); }
      S.seen.invite = 1; if (!Object.keys(S.stars).length) S.seen.eco3 = 1; save(); Sound.yay(5); Sound.meow(voice(myCat()), .2); if (isNew) return go('me', 'adopt'); go('home'); shout(`Hi, ${n}!`, innerWidth / 2, innerHeight * .4, 38); rain(40);
    } });
  $('#nm').onkeydown = e => { if (e.key === 'Enter') $('[data-a=ok]').click(); };
}
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNo = k => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const dailyOf = k => { const n = dayNo(k), dow = (n + 3) % 7, w = Math.floor((n + 3) / 7); return DAILY[(w % 52) * 7 + dow]; };

// ---------- half-done puzzles ----------
// S.cur holds every board with something on it, S.last the one played most recently.
const begun = k => { const c = S.cur[k]; return !!c && (c.marks.length > 0 || c.hearts < 3 || c.cats.length > puzzleFor(k).giv.length); };
const saved = () => S.last && begun(S.last) ? S.last : '';
const seated = k => { const p = puzzleFor(k), c = S.cur[k]; return `${c.cats.length} of ${p.n} cats seated`; };
const nameOf = k => k[0] === 'l' ? `${CH[POS[+k.slice(1)] / STAGE | 0].name}, level ${POS[+k.slice(1)] % STAGE + 1}` : k[0] === 'd' ? k.slice(1) === today() ? 'today\'s puzzle' : 'a daily puzzle' : 'a Nap Club puzzle';
const napsOn = () => Object.keys(S.cur).filter(k => k[0] === 'n' && begun(k)).sort((a, b) => (S.cur[b].at || 0) - (S.cur[a].at || 0));

const VIEW = {
  home() {
    const d = front(), over100 = d >= ALL, gap = over100 ? gapFrom() : -1, all = over100 && gap < 0, L = over100 ? Math.max(gap, 0) : d, td = today(), pals = (S.room.length ? S.room : ['biscuit']).slice(0, 3), on = saved(); if (S.pet) pals.splice(1, pals.length > 2 ? 1 : 0, 'me');
    const hung = (n, x, y, w, h, c = '') => `<g class="cl ${c}"><path d="M${x} -20V${y + h * .3}" stroke="#e8f1ff" stroke-width="1.200"/><image href="art/${n}.webp" x="${x - w / 2}" y="${y}" width="${w}" height="${h}"/></g>`;
    app.innerHTML = `<section class="page home"><svg class="sky" viewBox="0 0 400 700" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${hung('star', 112, 196, 26, 26)}${hung('star', 306, 168, 30, 30, 'b')}${hung('star', 40, 300, 22, 22, 'b')}${hung('star', 364, 318, 24, 24)}${hung('cloud', 66, 214, 88, 38, 'b')}${hung('cloud', 336, 232, 96, 42)}</svg>
      <header><h1><img src="art/title.webp" alt="Chonkdoku" width="350" height="64"></h1><p>${over100 ? 'Case closed. The moon is a cat.' : 'Who took a bite out of the moon?'}</p></header>
      <div class="top"><button class="chipme" id="me" aria-label="My cat"><span>${face(myCat(), { s: 1 })}</span><b>${esc(me().name || 'You')}</b></button><button class="chipt" id="tr" aria-label="${S.treats} treats">${treats(S.treats)}</button><button class="gear" aria-label="Settings">${ICO.gear}</button><div class="orb"><div class="halo"></div>${moon(d / ALL)}</div></div>
      <div class="roof"><div class="city" aria-hidden="true"></div>${pals.map((id, i) => `<div class="r ${id === 'me' ? 'mine' : ''}" data-p="${id}" style="left:${[8, 38, 68][i]}%">${catSVG(id)}</div>`).join('')}</div>
      <div class="act"><button class="big sheen" id="play"><i class="bt"></i><i class="bt"></i>${on ? 'Carry on' : all ? 'Nap Club' : d ? 'Keep going' : 'Play'}<small>${on ? `${nameOf(on)[0].toUpperCase() + nameOf(on).slice(1)}: ${S.cur[on].cats.length} of ${puzzleFor(on).n} cats` : all ? 'Endless new puzzles' : `${CH[L / STAGE | 0].name}, level ${L % STAGE + 1}`}</small></button>
      <div class="two"><button class="big moon" id="day">Daily${S.daily[td] ? ' done' : ''}</button><button class="big quiet" data-go="scores">Top Cats${Online.known() ? ` <span class="rk">#${posn(rankOf())}</span>` : ''}</button></div><p class="ver">Version ${VERSION}<span class="get"> · getting the new one...</span></p></div></section>`;
    $('.gear').onclick = settings; $('#me').onclick = () => go('me'); $('#tr').onclick = () => earn(); $('#play').onclick = () => on ? play(on) : all ? go('daily') : enter(ORDER[L]); $('#day').onclick = () => go('daily');
    $$('.r').forEach(e => e.onpointerdown = () => poke(e, e.dataset.p));
    const t = setInterval(() => { const e = pick($$('.r')); if (e) { e.classList.remove('k', 'idle'); void e.offsetWidth; e.classList.add('k', 'idle'); e.style.inset = ''; } }, 2600); stop = () => clearInterval(t);
    // a hint of depth: the sky and moon lean away from the finger
    const h = $('.home'); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) h.onpointermove = e => { h.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(2)); h.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(2)); };
  },
  levels() {
    const d = front(), more = gaps(); if (more && !S.seen.more) { S.seen.more = 1; save(); $('#nav .dot')?.remove(); }
    app.innerHTML = `<section class="page" style="padding-bottom:0"><h1 style="font-size:32px">Levels</h1><p style="margin:6px 0 18px">${Object.values(S.stars).reduce((a, b) => a + b, 0)} of ${ALL * 3} stars</p>${more ? `<p class="extra">New! ${more} more ${more === 1 ? 'level is' : 'levels are'} waiting in places you've already been. Look for the red dots.</p>` : ''}${CH.map((c, i) => d >= i * STAGE ? `<div class="chap" style="${SCENES.css(c.key)}"><h2>${c.name}</h2><p>${c.twist}</p><div class="lv">${[...Array(STAGE)].map((_, j) => { const n = i * STAGE + j, id = ORDER[n], st = S.stars[id], half = begun('l' + id); return `<button data-l="${id}" class="${n === d ? 'now' : n > d ? 'no' : st ? '' : 'gap'}" ${n > d ? 'disabled' : ''} aria-label="Level ${j + 1}${n < d && !st ? ', new' : ''}${half ? ', saved, ' + seated('l' + id) : ''}">${j + 1}${j % 5 === 4 && !st && !half && n !== d ? `<em class="jar">${pic('gift', 136)}</em>` : ''}${st ? stars(st) : n < d && !half ? '<em class="nu"></em>' : ''}${half ? `<em class="half2">${S.cur['l' + id].cats.length}/${LEVELS[id][0]}</em>` : ''}</button>`; }).join('')}</div></div>` : `<div class="chap shut" style="background-color:${i % 2 ? '#173a73' : '#1d4583'}"><div class="sh">${catSVG(c.by)}</div><div><h2>Not open yet</h2><p style="margin:4px 0 0">${c.teaser} Finish ${CH[i - 1].name} to go there.</p></div></div>`).join('')}</section>`;
    $$('[data-l]').forEach(b => b.onclick = () => enter(+b.dataset.l));
    $('.now')?.scrollIntoView({ block: 'center' });
  },
  daily(ym) {
    const now = new Date(), td = today(), [y, m] = ym || [now.getFullYear(), now.getMonth()], first = new Date(y, m, 1), pad = (first.getDay() + 6) % 7, len = new Date(y, m + 1, 0).getDate();
    const total = Object.keys(S.daily).length, open = front() >= STAGE;
    let size = S.napSize || 8;
    const cells = [...Array(len)].map((_, i) => { const k = today(new Date(y, m, i + 1)); return `<button data-d="${k}" class="${k === td ? 'td' : k > td ? 'fut' : ''}" ${k > td ? 'disabled' : ''} aria-label="${k}${S.daily[k] ? ', done' : ''}">${S.daily[k] ? pic('paw') : i + 1}</button>`; }).join('');
    app.innerHTML = `<section class="page"><h1 style="font-size:32px">Daily puzzle</h1><p style="margin-top:6px">A new one every day, easy on Monday and tough by Sunday. Missed one? It waits for you.</p><h2 style="font-size:21px;margin-top:20px">${first.toLocaleDateString(undefined, { month: 'long' })}</h2>
      <div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span>${x}</span>`).join('')}${'<span></span>'.repeat(pad)}${cells}</div>
      <button class="big" id="go">${begun('d' + td) ? 'Carry on with today' : S.daily[td] ? 'Play today again' : 'Play today'}<small>${S.daily[td] ? '' : `${PAY.daily} treats. `}${7 - total % 7} more ${total % 7 === 6 ? 'stamp' : 'stamps'} for ${PAY.week} extra</small></button>
      <div style="margin-top:32px"><h2 style="font-size:24px">Nap Club</h2><p style="margin-top:4px">${open ? 'Endless new puzzles. Pick a size.' : 'Endless new puzzles. Opens when you finish the Blanket Fort.'}</p>
      <div class="seg">${[[8, 'Big'], [9, 'Bigger'], [10, 'Chonky']].map(([n, t]) => `<button data-n="${n}" class="${n === size ? 'on' : ''}" ${open ? '' : 'disabled'}>${t}</button>`).join('')}</div>${napsOn().map(k => `<button class="big sv2" data-k="${k}" style="margin-bottom:12px">Carry on<small>${seated(k)}</small></button>`).join('')}<button class="big quiet" id="nap" ${open ? '' : 'disabled'}>Play a ${napsOn().length ? 'new ' : ''}surprise puzzle</button></div></section>`;
    $$('[data-d]').forEach(b => b.onclick = () => play('d' + b.dataset.d)); $('#go').onclick = () => play('d' + td);
    $$('[data-n]').forEach(b => b.onclick = () => { S.napSize = size = +b.dataset.n; $$('[data-n]').forEach(x => x.classList.toggle('on', x === b)); Sound.tap(); });
    $$('.sv2').forEach(b => b.onclick = () => play(b.dataset.k)); $('#nap').onclick = () => play(`n${size}.${++S.nap}.${Math.random() * 1e9 | 0}`);
  },
  cats() {
    const have = owned().map(c => c.id), open = ROOMS.filter(m => isOpen(m.id)), knock = waiting()[0], secret = CATS.filter(c => c.how);
    const card = c => { const h = have.includes(c.id); return `<button data-c="${c.id}" class="${h ? '' : 'no'} ${homeOf(c.id) ? 'inn' : ''}"><span class="f">${catSVG(c)}</span>${h ? c.name : c.how ? 'Secret' : c.id === 'luna' ? 'Who?' : `Level ${POS[c.at - 1] + 1}`}</button>`; };
    app.innerHTML = `<section class="page"><h1 style="font-size:32px">Your cats</h1><p style="margin-top:6px">${have.length} of ${CATS.length} found. Red ones live in your rooms.</p><button class="minec" id="mc"><span>${S.pet ? catSVG('me') : petSVG({ fur: 'lilac', pat: 'hearts', dk: 'plum', eye: 'big', wear: { hat: 'crown' } })}</span><span><b>${S.pet ? S.pet.name : 'Make your own cat'}</b><small>${S.pet ? 'Your cat: card, closet and looks' : 'Pick the fur, the eyes and the name'}</small></span></button>${knock ? '<button class="big sheen" id="kn">Somebody is at the door!<small>Tap to let them in</small></button>' : ''}<div class="cats">${CATS.filter(c => !c.how).map(card).join('')}</div>
      <h2 style="font-size:24px;margin-top:30px">Secret cats</h2><p style="margin-top:4px">${secret.filter(c => have.includes(c.id)).length} of ${secret.length} found. Tap a shadow for a riddle.</p><div class="cats">${secret.map(card).join('')}</div></section>`;
    $('#mc').onclick = () => go('me');
    const again = () => { const y = $('.page').scrollTop; go('cats'); $('.page').scrollTop = y; };
    const letIn = c => { admit(c); gift(c, again); }; if (knock) $('#kn').onclick = () => letIn(knock);
    $$('[data-c]').forEach(b => b.onclick = () => {
      const c = CAT[b.dataset.c];
      if (!have.includes(c.id)) {
        Sound.unpaw(); b.classList.remove('poke'); void b.offsetWidth; b.classList.add('poke'); if (!c.how) return; if (waiting().includes(c)) return letIn(c);
        const n = c.how === 'feat' && c.of ? Math.min(progress(c), c.of) : -1;
        return modal(`<div class="face who">${catSVG(c)}</div><h2>Who could it be?</h2><p>${c.clue}</p>${n >= 0 ? `<div class="bar2"><i style="width:${n / c.of * 100}%"></i></div><p><b>${n} of ${c.of}</b></p>` : ''}<button class="big moon" data-a="x">Got it</button>`, { x: shut });
      }
      Sound.meow(voice(c.id)); let moved = false;
      const homes = () => open.map(m => `<button data-a="h" data-h="${m.id}" class="${homeOf(c.id) === m ? 'on' : ''}" aria-pressed="${homeOf(c.id) === m}">${m.tab}<small>${livers(m.id).length} of ${FULL}</small></button>`).join('');
      modal(`<div class="face poke" id="f">${catSVG(c)}</div><h2>${c.name}</h2><p>${c.bio}</p><p style="font-weight:700">Where should ${c.name} live?</p><div class="homes" id="hm">${homes()}</div><p id="hn" style="font-size:15px" role="status"></p><button class="big moon" data-a="x">Done</button>`, { x: () => { shut(); if (moved) again(); }, h: e => {
        const k = e.dataset.h, was = homeOf(c.id)?.id === k, out = !was && livers(k).length >= FULL ? livers(k)[0] : null; moveCat(c.id, was ? null : k); save(); moved = true; $('#hm').innerHTML = homes(); Sound.land(4);
        $('#hn').textContent = was ? `${c.name} is resting for now.` : out ? `Full house! ${CAT[out].name} went for a rest.` : `${c.name} moved in!`;
      } });
      $('#f').onpointerdown = () => poke($('#f'), c.id);
    });
  },
  tricks() {
    const d = front();
    app.innerHTML = `<section class="page"><h1 style="font-size:32px">Cat School</h1><p style="margin-top:6px">Every trick here has a twin in real Sudoku.</p><div class="trick"><h2>The rules</h2><p>Every row, every column and every rug gets exactly one cat. Cats never touch, not even at the corners.</p><p>Tap for an X, meaning "no cat here". Drag your finger to X lots of tiles at once, or drag along X's to wipe them. Double-tap to seat a cat.</p></div>
    ${T.map(t => d >= POS[t.at] ? `<div class="trick"><h2>${t.name}</h2><p>${t.text}</p>${mini(t.m)}<p>${t.sud}</p></div>` : `<div class="trick no"><h2>A secret trick</h2><p>Professor Pudge will teach it in ${CH[POS[t.at] / STAGE | 0].name}, level ${POS[t.at] % STAGE + 1}.</p></div>`).join('')}</section>`;
  },
  room(k) { roomView(k); },
  me(t) { myCatView(t); },
  scores(quiet) {
    const pub = !!me().pub, now = points(S), was = quiet === true ? now : Math.min(S.shown || 0, now), key = x => x.k ? 'k' + x.k : 'p' + x.player.id, A = ranking(was), B = ranking(now), next = ahead(now), rk = m => m.findIndex(x => x.me);
    const row = (x, i) => `<div class="rw ${x.me ? 'me' : ''} ${quiet === true && i < 3 ? 'm' + (i + 1) : ''}" role="button" aria-label="${esc(x.name)}'s card" data-k="${esc(key(x))}" style="--i:${i}"><b class="no">${posn(i + 1)}</b><span class="av"></span><span class="nm">${esc(x.name)}<small>${x.me ? pub ? 'You' : 'Only you see this' : x.player && !x.player.pub ? 'On this device' : x.cat.pet ? 'and ' + x.cat.name : 'Player'}</small></span><b class="pt">${x.pts.toLocaleString()}</b></div>`;
    const below = B[rk(B) + 1], from = below ? below.pts : 0, pct = next ? Math.max(4, Math.min(100, (now - from) / (next.pts - from || 1) * 100)) : 100;
    app.innerHTML = `<section class="page scores"><div class="crown"><div class="big1 ${next ? '' : 'top1'}" id="mine">${face(myCat())}</div><div><h1>${pub ? 'You\'re' : 'You\'d be'} <span id="rk">#${posn(rk(A) + 1)}</span></h1><p>${next ? `${(next.pts - now).toLocaleString()} more points to catch ${esc(next.name)}` : B.length > 1 ? 'Top of the whole scoreboard!' : 'Nobody else is here yet.'}</p><div class="bar2"><i style="width:${pct}%"></i></div></div></div>
      ${pub ? '' : '<button class="big joinb" id="jn">Join the scoreboard<small>Right now, only you can see your score</small></button>'}<p class="how" id="fs" role="status"></p><p class="how">${star(1)} Every star is 100 points. Nap Club puzzles are 50. Tap a cat to see its card.</p><div class="rows" style="height:${A.length * 66}px">${A.map(row).join('')}</div><button class="big moon" id="sw" style="margin-top:18px">Switch or add a player</button>${pub ? '<button class="plain" id="lv">Leave the scoreboard</button>' : ''}</section>`;
    $('#sw').onclick = players; if (pub) $('#lv').onclick = leaveAsk; else $('#jn').onclick = joinAsk; $('#mine').onpointerdown = () => { const e = $('#mine'); poke(e, myCat()); };
    const of = e => B.findIndex(x => key(x) === e.dataset.k), see = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { see.unobserve(x.target); $('.av', x.target).innerHTML = face(B[of(x.target)].cat, { s: 1 }); } }), { rootMargin: '300px' }); // pictures are made as they scroll into view
    $$('.rw').forEach(e => { see.observe(e); e.onclick = () => showCard(B[of(e)], of(e) + 1); });
    const mine = $('.rw.me'), page = $('.page'), t = []; S.shown = now; save(); stop = () => { t.forEach(clearTimeout); see.disconnect(); };
    if (!pub && !S.seen.pub && me().name) t.push(later(() => { if (screen === 'scores' && !over.innerHTML) joinAsk(); }, 900));
    if (quiet === true) return;
    if (A.length > 5) mine.scrollIntoView({ block: 'center' }); // a short board shows whole, from the top
    t.push(later(() => { // glide up the board to the new place
      const up = rk(A) - rk(B);
      B.forEach((x, i) => { const e = $$('.rw').find(e => e.dataset.k === key(x)); e.style.setProperty('--i', i); $('.no', e).textContent = posn(i + 1); e.classList.toggle('m1', !i); e.classList.toggle('m2', i === 1); e.classList.toggle('m3', i === 2); });
      $('#rk').textContent = '#' + posn(rk(B) + 1); $('.pt', mine).textContent = now.toLocaleString();
      if (up > 0) { mine.classList.add('climb'); for (let i = 0; i < Math.min(up, 6); i++) later(() => Sound.coin(i), i * 130); later(() => { if (!mine.isConnected) return; if (B.length > 5) mine.scrollIntoView({ block: 'center', behavior: 'smooth' }); const [x, y] = mid(mine); shout(`Up ${up}!`, x, y - 30, 32); burst(x, y, 'star', 14); Sound.yay(5); }, 900); }
    }, 650));
    // then see if the scores have changed, once any climbing is over
    if (!Online.known()) $('#fs').textContent = 'Looking for the other cats...';
    Promise.all([Online.look(), new Promise(o => setTimeout(o, rk(A) > rk(B) ? 2400 : 300))]).then(([fresh]) => { if (!page.isConnected) return; $('#fs').textContent = ''; if (!fresh) return; stop(); const y = page.scrollTop, top = B.length < 6; VIEW.scores(true); $('.page').style.animation = 'none'; if (top && $$('.rw').length > 5) $('.rw.me').scrollIntoView({ block: 'center' }); else $('.page').scrollTop = y; })
      .catch(() => { if (page.isConnected) $('#fs').textContent = Online.known() ? 'No internet right now. These scores are from last time.' : 'Can\'t reach the scoreboard. Check your internet and come back.'; });
  },
  play(key) { play(key); },
};
const voice = id => id === 'me' ? 1.05 : .7 + (CATS.findIndex(c => c.id === id) * 37 % 10) / 12;
function poke(e, id) {
  e.classList.remove('poke'); void e.offsetWidth; e.classList.add('poke'); Sound.meow(voice(id)); buzz(10);
  const [x, y] = mid(e); burst(x, y, 'heart', 2);
}

// ---------- the rooms ----------
let inRoom = 'den';
// Which part of a furniture picture is really there, so a finger can reach past the empty corners of something in front.
const MASK = {};
function mask(id) {
  if (MASK[id]) return; const m = new Image(), o = MASK[id] = { a: null };
  m.onload = () => { try { const w = 48, h = Math.max(1, Math.round(48 * m.height / m.width)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(m, 0, 0, w, h); Object.assign(o, { w, h, a: x.getImageData(0, 0, w, h).data }); } catch {} };
  m.src = `art/item-${id}.webp`;
}
function solid(t, fx, fy) {
  if (fx < -.04 || fy < -.06 || fx > 1.04 || fy > 1.06) return false; const o = MASK[t.id]; if (!o?.a) return true;
  const [, , w, h] = t.vb.split(' ').map(Number), X = Math.round((fx * w + 8) / (w + 16) * o.w), Y = Math.round((fy * h + 8) / (h + 16) * o.h);
  for (let y = Y - 2; y <= Y + 2; y++) for (let x = X - 2; x <= X + 2; x++) if (x >= 0 && y >= 0 && x < o.w && y < o.h && o.a[(y * o.w + x) * 4 + 3] > 90) return true;
  return false;
}
const BOXES = [120, 150, 180]; // mystery boxes: always a new cat, never luck
function roomView(k = inRoom, fresh) {
  inRoom = k; const no = ROOMS.findIndex(m => m.id === k), rm = ROOMS[no], open = isOpen(k), its = S.items.map(i => ITEM[i]).filter(t => t && spotOf(t)[0] === no), away = S.items.map(i => ITEM[i]).filter(t => t && spotOf(t)[0] < 0);
  const sale = ITEMS.filter(t => (t.r || 0) === no && !S.items.includes(t.id)), boxed = CATS.filter(c => c.how === 'box'), next = boxed.find(c => !S.met.includes(c.id)), price = BOXES[boxed.indexOf(next)], crowd = livers(k), here = S.pet && open && S.pet.home === k ? [...crowd, 'me'] : crowd;
  const zOf = (t, y) => Math.round(t.wall ? 1 : t.back ? 2 : t.front ? y * 10 + 20 : y * 10 - 60), at = {}; its.forEach(t => { const [, x, y] = spotOf(t); at[t.id] = { x, y }; mask(t.id); });
  const card = (t, a, sub, c = '') => `<button data-${a}="${t.id}" class="${c}"><span class="pic">${t.pic || itemSVG(t)}</span>${t.name}${sub}</button>`;
  app.innerHTML = `<section class="page roomp"><div class="room ${k} ${open ? '' : 'closed'}"><div class="wall"></div>${k === 'den' ? `<div class="win"><span class="wm">${moon(front() / ALL)}</span>${pic('window', 108)}</div>` : k === 'garden' ? `<div class="gmoon">${moon(front() / ALL)}</div>` : ''}
    ${its.map(t => `<div class="it ${t.id === fresh ? 'new' : ''}" data-i="${t.id}" style="left:${at[t.id].x}%;top:${at[t.id].y}%;width:${t.w}%;z-index:${zOf(t, at[t.id].y)}">${itemSVG(t)}</div>`).join('')}
    ${open ? `<button class="guests" data-go="cats" aria-label="Choose who lives here">${ICO.cat}<b>${crowd.length} of ${FULL}</b></button>${here.length ? '' : '<p class="hush">Very quiet in here. Tap the cat button to invite somebody.</p>'}` : `<div class="door"><h2>${rm.name}</h2><p>${rm.text}</p><button class="big ${rm.cost > S.treats ? 'quiet' : ''}" id="dr">Open for ${treats(rm.cost)}</button></div>`}<button class="purse tap" id="tr" aria-label="${S.treats} treats">${treats(S.treats)}</button></div>
    <div class="shop"><div class="rtabs" role="tablist">${ROOMS.map(m => `<button data-r="${m.id}" role="tab" aria-selected="${m.id === k}" class="${m.id === k ? 'on' : ''} ${isOpen(m.id) ? '' : 'shutr'}">${m.tab}</button>`).join('')}</div>
    <div class="ls">${open ? away.map(t => card(t, 'p', '<small>Put here</small>', 'mine')).join('') : ''}${sale.map(t => card(t, 'b', treats(t.cost), !open || t.cost > S.treats ? 'poor' : '')).join('')}${next ? card({ id: 'mystery', name: 'Mystery box', pic: pic('gift', 136) }, 'b', treats(price), price > S.treats ? 'poor' : 'myst') : ''}${sale.length || away.length || next ? '' : '<p>You bought everything here. The cats are speechless.</p>'}</div><p class="bin">Let go to put it away</p></div></section>`;
  $('#tr').onclick = () => earn();
  const R = $('.room'), strip = $('.shop'), pets = [], timers = [], els = {}; $$('.it', R).forEach(e => els[e.dataset.i] = e);
  const redo = id => { const x = $('.ls').scrollLeft; stop(); stop = () => {}; roomView(k, id); $('.ls').scrollLeft = x; };
  // a secret cat found or tempted in here comes straight in
  const knock = () => { const c = waiting().find(c => c.how !== 'feat'); if (c) timers.push(later(() => { if (screen !== 'room' || over.innerHTML || S.met.includes(c.id)) return; admit(c); gift(c, () => redo()); }, 900)); };
  $$('[data-r]').forEach(b => b.onclick = () => { if (b.dataset.r === k) return; Sound.click('switch'); go('room', b.dataset.r); });
  $('.rtabs .on').scrollIntoView({ block: 'nearest', inline: 'center' });
  $$('[data-p]').forEach(b => b.onclick = () => { const t = ITEM[b.dataset.p]; S.spot[t.id] = [no, t.x, t.y]; save(); Sound.land(4); redo(t.id); });
  if (!open) $('#dr').onclick = () => {
    if (rm.cost > S.treats) return buyAsk({ pic: pic('gift', 136), name: rm.name, cost: rm.cost }, () => 0);
    S.treats -= rm.cost; S.doors.push(k); owned().filter(c => !homeOf(c.id)).slice(0, 3).forEach(c => moveCat(c.id, k)); save(); redo(); Sound.win(); buzz([20, 50, 20]); const [x, y] = mid($('.room')); shout('Open!', x, y, 40); burst(x, y, 'conf', 36);
  };
  $$('[data-b]').forEach(b => b.onclick = () => {
    if (b.dataset.b === 'mystery') { return buyAsk({ pic: pic('gift', 136), name: 'Mystery box', text: 'There is always a brand new cat inside.', cost: price }, () => { admit(next); gift(next, () => redo()); }); }
    const t = ITEM[b.dataset.b];
    if (!open) { Sound.oops(); talk($('.door h2'), 'Open the door first'); return; }
    buyAsk({ pic: itemSVG(t), name: t.name, text: t.sit != null ? 'Cats can sit on this one.' : '', cost: t.cost }, () => { S.items.push(t.id); save(); Sound.land(5); Sound.yay(3); redo(t.id); const e = $('.it.new'); if (e) burst(...mid(e), 'star', 8); });
  });
  function talk(e, text) { if (!e) return; $$('.bubble', R).forEach(b => b.remove()); const b = document.createElement('div'); b.className = 'bubble'; b.textContent = text; R.append(b); const w = b.offsetWidth / 2 + 6, r = R.getBoundingClientRect(), q = e.getBoundingClientRect(); b.style.left = Math.max(w, Math.min(r.width - w, q.left - r.left + q.width / 2)) + 'px'; b.style.top = Math.max(40, q.top - r.top - 4) + 'px'; timers.push(later(() => b.remove(), 1900)); }
  const spots = its.filter(t => t.sit != null);
  const place = (p, x, y, z) => { p.x = x; p.y = y; p.e.style.left = x + '%'; p.e.style.top = y + '%'; p.e.style.zIndex = Math.round(z ?? y * 10); };
  const high = t => els[t.id].offsetHeight / R.offsetHeight * 100;
  const spotY = t => { const h = high(t); return at[t.id].y - h + (t.sit + 18) * h / 100 + 5; };
  const perch = (p, t) => { p.on = t; place(p, at[t.id].x, spotY(t), t.front ? at[t.id].y * 10 + 10 : at[t.id].y * 10 + 5); };

  // Furniture: drag to move it, drag down onto the shop to put it away.
  let grab = null, thumps = 0;
  R.onpointerdown = ev => {
    if (!open || grab || !ev.isPrimary || ev.target.closest('.pet,button')) return;
    const t = [...its].sort((a, b) => els[b.id].style.zIndex - els[a.id].style.zIndex || its.indexOf(b) - its.indexOf(a)).find(t => { const q = $('svg', els[t.id]).getBoundingClientRect(); return solid(t, (ev.clientX - q.left) / q.width, (ev.clientY - q.top) / q.height); });
    if (!t) { // somebody is asleep behind the Den window
      if (ev.target.closest('.win') && !S.met.includes('peek')) { const w = $('.win'); w.classList.remove('bonk'); void w.offsetWidth; w.classList.add('bonk'); Sound.knock(++thumps); buzz(15); if (thumps === 2) talk(w, 'Mmmf?'); if (thumps === 4) talk(w, 'Coming, coming...'); if (thumps >= 5) { S.seen.fpeek = 1; save(); knock(); } }
      return;
    }
    try { R.setPointerCapture(ev.pointerId); } catch {} const r = R.getBoundingClientRect(), o = at[t.id];
    grab = { t, e: els[t.id], sx: ev.clientX, sy: ev.clientY, dx: ev.clientX - r.left - o.x * r.width / 100, dy: ev.clientY - r.top - o.y * r.height / 100, old: { ...o } };
  };
  R.onpointermove = ev => {
    if (!grab) return; const { t, e } = grab;
    if (!grab.moved) { if (Math.hypot(ev.clientX - grab.sx, ev.clientY - grab.sy) < 8) return; grab.moved = true; e.classList.remove('new', 'bonk'); e.classList.add('lift'); strip.classList.add('drop'); Sound.click('switch'); buzz(12); grab.on = pets.filter(p => p.on === t); grab.on.forEach(p => { p.busy = true; p.e.classList.add('ride'); }); }
    const r = R.getBoundingClientRect(); at[t.id].x = (ev.clientX - r.left - grab.dx) / r.width * 100; at[t.id].y = (ev.clientY - r.top - grab.dy) / r.height * 100;
    e.style.left = at[t.id].x + '%'; e.style.top = at[t.id].y + '%'; strip.classList.toggle('hot', ev.clientY > r.bottom + 6); grab.on.forEach(p => { perch(p, t); p.e.style.zIndex = 999; });
  };
  const letGo = (ev, cancel) => {
    if (!grab) return; const { t, e, moved, on = [], old } = grab, hot = strip.classList.contains('hot'); grab = null; strip.classList.remove('drop', 'hot');
    if (!moved) { e.classList.remove('new', 'bonk'); void e.offsetWidth; e.classList.add('bonk'); Sound.tap(); buzz(8); return; }
    e.classList.remove('lift');
    if (cancel) at[t.id] = old; else if (hot) { S.spot[t.id] = [-1, 0, 0]; save(); Sound.unpaw(); return redo(); }
    const o = at[t.id], side = Math.min(50, t.w * .3), h = high(t);
    o.x = Math.round(Math.max(side, Math.min(100 - side, o.x))); o.y = Math.round(t.wall ? Math.max(Math.min(h + 1, 57), Math.min(57, o.y)) : Math.max(62, Math.min(99, o.y)));
    e.style.left = o.x + '%'; e.style.top = o.y + '%'; e.style.zIndex = zOf(t, o.y); void e.offsetWidth; e.classList.add('bonk');
    on.forEach(p => { perch(p, t); void p.e.offsetWidth; p.e.classList.remove('ride'); timers.push(later(() => p.busy = false, 6000)); });
    if (!cancel) { S.spot[t.id] = [no, o.x, o.y]; S.seen.mv = 1; save(); Sound.land(3); buzz(20); const [x, y] = mid(e); burst(x, y + e.offsetHeight * .4, 'fur', 4); }
  };
  R.onpointerup = ev => letGo(ev); R.onpointercancel = ev => letGo(ev, true);

  let tickle = { id: '', n: 0 };
  here.forEach((id, i) => {
    const e = document.createElement('div'); e.className = 'pet' + (id === 'me' ? ' mine' : ''); e.innerHTML = catSVG(id) + (id === 'me' ? `<b class="tag">${S.pet.name}</b>` : ''); R.append(e);
    const p = { e, id }; pets.push(p); if (id === 'me') place(p, 50, 97); else place(p, 18 + i * 17, 74 + (i * 7) % 20);
    let hold, moved, sx, sy, held;
    e.onpointerdown = ev => { if (grab) return; e.setPointerCapture(ev.pointerId); sx = ev.clientX; sy = ev.clientY; moved = false; held = true; p.busy = true; e.classList.remove('walk'); hold = later(() => { if (held && !moved) { const t0 = Date.now(); Sound.purr(true); buzz([20, 40, 20, 40, 20]); p.purr = setInterval(() => { burst(...mid(e), 'heart', 2); if (Date.now() - t0 > 3800 && !S.seen.fpurrl) { S.seen.fpurrl = 1; save(); talk(e, 'Did you hear that?'); } }, 350); } }, 350); };
    e.onpointermove = ev => { if (!held) return; if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 9) return; if (!moved) { moved = true; p.on = null; clearInterval(p.purr); Sound.purr(false); e.classList.add('held'); Sound.meow(voice(id) * 1.15); talk(e, pick(['Eep!', 'Put me down! Or don\'t.', 'I am noodle.', 'Wheee!'])); } const r = R.getBoundingClientRect(); place(p, (ev.clientX - r.left) / r.width * 100, (ev.clientY - r.top + 60) / r.height * 100); };
    const up = () => {
      if (!held) return; held = false; clearTimeout(hold); clearInterval(p.purr); Sound.purr(false); later(() => p.busy = false, 5000);
      if (!moved) { poke(e, id); tickle = { id, n: tickle.id === id ? tickle.n + 1 : 1 }; talk(e, tickle.n > 5 && !S.met.includes('giggles') ? pick(['Hee hee!', 'Stop it!', 'That tickles!']) : pick(CAT[id].say)); if (tickle.n >= 10 && !S.seen.fgiggles) { S.seen.fgiggles = 1; save(); } knock(); return; }
      e.classList.remove('held'); e.classList.add('fall');
      const sp = spots.find(t => Math.abs(at[t.id].x - p.x) < t.w * .55 && Math.abs(spotY(t) - p.y) < 16);
      if (sp) { p.busy = true; perch(p, sp); later(() => talk(e, sp.say), 400); later(() => p.busy = false, 14000); }
      else place(p, Math.max(8, Math.min(92, p.x)), Math.max(68, Math.min(98, p.y)));
      later(() => { e.classList.remove('fall', 'poke'); void e.offsetWidth; e.classList.add('poke'); Sound.land(2); buzz(20); burst(...mid(e), 'fur', 5); }, 320);
    };
    e.onpointerup = up; e.onpointercancel = up;
  });
  const walk = setInterval(() => {
    const p = pick(pets); if (!p || p.busy || over.innerHTML) return; p.e.classList.add('walk'); p.on = null;
    const sp = Math.random() < .3 && spots.length && pick(spots);
    if (sp && grab?.t !== sp && !pets.some(q => q !== p && Math.abs(q.x - at[sp.id].x) < 5)) { perch(p, sp); p.busy = true; later(() => p.busy = false, 9000); }
    else place(p, 10 + Math.random() * 80, 72 + Math.random() * 24);
    later(() => p.e.classList.remove('walk'), 1600);
  }, 2400);
  stop = () => { clearInterval(walk); timers.forEach(clearTimeout); pets.forEach(p => clearInterval(p.purr)); Sound.purr(false); };
  if (open) knock();
  if (open && its.length && pets.length && !S.seen.mv) timers.push(later(() => talk(pets[0].e, 'Drag the furniture to move it!'), 1100));
}

// ---------- playing ----------
function enter(i) { // i = the level's own number
  const ch = POS[i] / STAGE | 0, k = 'a' + ch;
  if (POS[i] % STAGE === 0 && !S.seen[k]) return story(CH[ch].a, CH[ch].bg, front() / ALL, () => { S.seen[k] = 1; save(); enter(i); });
  play('l' + i);
}
function puzzleFor(key) {
  if (key[0] === 'l') return Engine.open(LEVELS[+key.slice(1)]);
  if (key[0] === 'd') return Engine.open(dailyOf(key.slice(1)));
  // turn, flip and recolour one of the checked boards
  const [n, nap, seed] = key.slice(1).split('.').map(Number), pool = NAPS.filter(a => a[0] === n), p = Engine.open(pool[nap % pool.length]), o = (Math.floor(nap / pool.length) * 3 + seed) % 8;
  const mv = c => { let r = c / n | 0, k = c % n; if (o & 4) [r, k] = [k, r]; if (o & 1) r = n - 1 - r; if (o & 2) k = n - 1 - k; return r * n + k; };
  const R = Engine.rng(seed), dye = [...Array(n).keys()].sort(() => R() - .5), q = { n, reg: [], sol: [], cr: {}, giv: p.giv.map(mv), hot: p.hot.map(mv), fog: p.fog.map(mv) };
  p.reg.forEach((x, c) => q.reg[mv(c)] = dye[x]); p.sol.forEach((k, r) => { const m = mv(r * n + k); q.sol[m / n | 0] = m % n; }); for (const c in p.cr) q.cr[mv(+c)] = p.cr[c];
  return q;
}
const list = (a, f) => a.map(f).join('').replace(/, ([^,]*)$/, ' and $1');

let pause = () => {};
function play(key, before) {
  stop(); over.innerHTML = ''; nav.hidden = true; screen = 'play'; S.last = key;
  const lv = key[0] === 'l' ? +key.slice(1) : -1, nth = lv < 0 ? -1 : POS[lv], p = puzzleFor(key), n = p.n, N = n * n, g = Engine.geo(n), sol = new Set(p.sol.map((c, r) => r * n + c));
  const R = Engine.rng(N * 7 + p.sol.reduce((a, b) => a * 9 + b, 1)), pool = owned().filter(c => c.id !== 'luna').map(c => c.id).sort(() => R() - .5), who = r => pool[r % pool.length]; if (S.pet) pool.splice(R() * Math.min(n, pool.length) | 0, 0, 'me'); // your own cat is on every board
 
  const ch = lv >= 0 ? nth / STAGE | 0 : -1, bg = ch >= 0 ? CH[ch].bg : key[0] === 'd' ? '#6f3d58' : '#24625f', place = ch >= 0 ? CH[ch].key : key[0] === 'd' ? 'daily' : 'nap';
  Sound.mood(ch >= 0 ? place : key[0] === 'd' ? 'bakery' : 'fort');
  const old = S.cur[key], cats = new Set(old ? old.cats : p.giv), marks = new Set(old ? old.marks : []);
  const began = old ? 0 : Date.now();
  let hearts = old ? old.hearts : 3, asked = old ? old.asked : false, mode = 'paw', streak = 0, undo = [], over_ = false, hint = null, helpStage = 0;
  const auto = () => S.set.auto;
  const foggy = c => p.fog.includes(c) && !cats.has(c) && !g.nb[c].some(d => cats.has(d));
  const blocked = c => p.hot.includes(c) || c in p.cr;
  const keep = () => { S.cur[key] = { cats: [...cats], marks: [...marks], hearts, asked, at: Date.now() };
    // levels are all kept; of the endless ones, the newest few
    for (const [t, most] of [['d', 14], ['n', 3]]) Object.keys(S.cur).filter(k => k[0] === t).sort((a, b) => (S.cur[b].at || 0) - (S.cur[a].at || 0)).slice(most).forEach(k => delete S.cur[k]);
    save(); if (saveOk) { const b = $('#sv'); b.classList.add('ok'); b.lastChild.textContent = 'Saved'; clearTimeout(okT); okT = later(() => { b.classList.remove('ok'); b.lastChild.textContent = 'Save'; }, 1600); } };
  let okT;
  const title = lv >= 0 ? `Level ${nth % STAGE + 1}` : key[0] === 'd' ? 'Daily puzzle' : 'Nap Club';
  const sub = key[0] === 'd' ? new Date(...key.slice(1).split('-').map((x, i) => +x - (i === 1))).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : lv >= 0 ? CH[ch].name : 'A surprise puzzle';
  app.innerHTML = `<section class="page play" style="${SCENES.css(place)}">${SCENES.art(place)}<div class="bar"><button class="ic" id="bk" aria-label="Back">${ICO.back}</button><h1>${title}<small>${sub}${n > 8 ? `<span id="ct"></span>` : ''}</small></h1><div class="hearts"></div><button class="ic" id="sv" aria-label="Save and take a break">${ICO.save}<b>Save</b></button></div>
    <div class="crew ${n > 8 ? 'many' : ''}">${[...Array(n)].map((_, r) => `<div data-r="${r}" style="${rug(r)}">${catSVG(who(r), { s: 1 })}</div>`).join('')}</div>
    <div class="stage"><div class="board" style="--n:${n}"><div class="grid">${[...Array(N)].map((_, c) => `<div class="c" data-i="${c}" style="${pos(c, n)}"><u></u><i></i></div>`).join('')}</div></div></div>
    <div class="coach"><div class="who">${catSVG(ch > 0 ? CH[ch].by : 'pudge')}</div><div class="say" role="status"></div></div>
    <div class="tools"><button id="un">${ICO.undo}Undo</button><button id="re">${ICO.redo}Restart</button><div class="sw"><button data-m="paw" class="on">${pawC}Mark</button><button data-m="cat">${ICO.cat}Cat</button></div><button id="hi">${ICO.bulb}Hint</button></div></section>`;
  const cell = $$('.grid > .c', app), board = $('.board'), sayE = $('.say');
  function say(t, btns = []) { sayE.innerHTML = `<div>${t}</div>` + (btns.length ? `<div class="bs">${btns.map(b => `<button>${b[0]}</button>`).join('')}</div>` : ''); sayE.scrollTop = 0; $$('.bs button', sayE).forEach((e, i) => e.onclick = btns[i][1]); const w = $('.who'); w.classList.remove('talk'); void w.offsetWidth; w.classList.add('talk'); }
  const drawHearts = pop => $('.hearts').innerHTML = [0, 1, 2].map(i => heart.replace('<svg', `<svg class="${i < hearts ? '' : 'off'} ${pop && i === hearts ? 'pop' : ''}"`)).join('');
  const look = c => foggy(c) ? -1 : p.reg[c];
  function paint(c) {
    const e = cell[c], f = foggy(c), r = p.reg[c];
    e.style.setProperty('--c', f ? '#eef1ef' : RUGS[r][1]); e.style.setProperty('--d', f ? '#cfd9da' : shade(RUGS[r][1], .8)); e.style.setProperty('--x', f ? 'url(art/x-d.webp)' : yarn(r)); e.style.setProperty('--p', f ? 'url(art/tile-fog.webp)' : n > 8 ? `url(art/tile-${r}s.webp)` : RUGS[r][2]); // bigger stitches on the big boards
    e.classList.toggle('fg', f); const j = seams(look, c, n); for (const q of ['sl', 'sr', 'st', 'sb']) e.classList.toggle(q, j.includes(q));
    const has = q => e.querySelector(q);
    if (p.hot.includes(c) && !has('.hotx')) e.insertAdjacentHTML('beforeend', `<div class="hotx">${HOT}</div>`);
    if (c in p.cr) { if (!has('.crate')) e.insertAdjacentHTML('beforeend', `<div class="crate">${CRATE}<b>${p.cr[c]}</b></div>`); has('.crate').classList.toggle('ok', g.nb[c].filter(d => cats.has(d)).length === p.cr[c]); }
    if (f && !has('.fog')) e.insertAdjacentHTML('beforeend', `<div class="fog">${FOG}</div>`);
    if (!f && has('.fog:not(.gone)')) { const x = has('.fog'); x.classList.add('gone'); later(() => x.remove(), 900); }
    if (marks.has(c)) e.classList.remove('tgt', 'gx');
    if (marks.has(c) && !cats.has(c)) { if (!has('.mk')) e.insertAdjacentHTML('beforeend', `<div class="mk">${paw(c)}</div>`); has('.mk').style.zIndex = 3; } else has('.mk')?.remove();
  }
  const redraw = () => { for (let c = 0; c < N; c++) paint(c); };
  function seat(c, anim, sleep) {
    const r = p.reg[c], id = who(r), k = document.createElement('div');
    k.className = 'k ' + (anim ? CAT[id].enter : ''); k.innerHTML = catSVG(id, { sleep, s: 1 }); k.dataset.id = id; cell[c].append(k); cell[c].style.zIndex = 5;
    $(`.crew [data-r="${r}"]`).classList.add('in'); if ($('#ct')) $('#ct').textContent = `, ${cats.size} of ${n}`; if (anim) later(() => k.classList.remove(CAT[id].enter), 1000); return k;
  }
  for (const c of cats) seat(c, false, p.giv.includes(c));
  drawHearts(); redraw();
  const unlight = () => { cell.forEach(e => e.classList.remove('dim', 'tgt', 'lit', 'gx', 'bad')); $$('.ghost', board).forEach(e => e.remove()); };
  const clearHint = () => { hint = null; helpStage = 0; unlight(); };
  function setMark(c, on, rec) { if (cats.has(c) || blocked(c) || marks.has(c) === on) return false; on ? marks.add(c) : marks.delete(c); rec?.push([c, on]); paint(c); return true; }
  function autoPaws(from) {
    if (!auto()) return; const s = Engine.start(p, [...cats]); let i = 0;
    for (const k of cats) for (let d = 0; d < N; d++) if (!marks.has(d) && !cats.has(d) && !blocked(d) && Engine.clash(s, k, d)) { marks.add(d); const dist = from == null ? 0 : Math.max(Math.abs((d / n | 0) - (from / n | 0)), Math.abs(d % n - from % n)); later(() => { if (marks.has(d)) paint(d); }, from == null ? 0 : 260 + dist * 55); i++; }
  }
  const chip = r => `<b class="chip" style="background:${RUGS[r][1]};color:${RUGS[r][3] === DARK ? '#2a1826' : '#fff'}">${RUGS[r][0]}</b>`, name = r => `${chip(r)} rug`;
  const uname = u => u.k === 'reg' ? `the ${name(u.i)}` : u.k === 'crate' ? 'this crate' : u.k === 'row' ? 'this row' : 'this column';
  const cname = c => CAT[who(p.reg[c])].name;
  const unitCells = u => u.k === 'reg' ? [...Array(N).keys()].filter(c => !foggy(c) && p.reg[c] === u.i) : u.k === 'crate' ? [u.i, ...g.nb[u.i]] : u.k === 'row' ? g.rows[u.i] : g.cols[u.i];
  // Hints: framed tiles are the clue, a red X or a see-through cat is the answer. The rug, row or column they belong to (show) stays bright, the rest fades. One small idea per step.
  function light({ lit = [], x = [], now = x, show = [], sit }) {
    unlight(); cell.forEach((e, c) => { const t = x.includes(c); e.classList.toggle('lit', lit.includes(c)); e.classList.toggle('gx', t); e.classList.toggle('dim', !lit.includes(c) && !show.includes(c) && !now.includes(c) && c !== sit); });
    if (sit != null) { cell[sit].classList.add('tgt'); cell[sit].insertAdjacentHTML('beforeend', `<div class="ghost">${catSVG(foggy(sit) ? pool[0] : who(p.reg[sit]), { s: 1 })}</div>`); }
  }
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const TRICK = { squeeze: 'The Squeeze', shadow: 'The Big Bottom' }, trick = h => TRICK[h.t] || h.t === 'twins' && (h.k === 3 ? 'The Triple Snooze' : 'The Twin Nap');
  const FRAMED = '<b class="chip fr">framed</b>';
  // Why does this cat block these tiles? One rule at a time: rug, row, column, then touching.
  function blocks(c, kill) {
    const nm = cname(c), left = new Set(kill), out = [], rule = (yes, show, why) => { const got = [...left].filter(yes); if (!got.length) return; got.forEach(d => left.delete(d)); out.push({ got, show, t: `${why} ${out.length ? 'So X' : 'X'} ${got.length > 1 ? 'these' : 'this one'}${out.length ? ' too' : ''}!` }); };
    rule(d => !foggy(d) && p.reg[d] === p.reg[c], unitCells({ k: 'reg', i: p.reg[c] }), `${nm} is on ${uname({ k: 'reg', i: p.reg[c] })}. Each rug gets only one cat.`);
    rule(d => (d / n | 0) === (c / n | 0), g.rows[c / n | 0], `${nm} is in this row. Each row gets only one cat.`);
    rule(d => d % n === c % n, g.cols[c % n], `${nm} is in this column. Each column gets only one cat.`);
    rule(d => g.nb[c].includes(d), g.nb[c], `Cats never touch, not even at the corners. ${nm} is right next door.`);
    const x = []; return out.map(o => { x.push(...o.got); return { t: o.t, lit: [c], x: [...x], now: o.got, show: o.show }; });
  }
  function steps(h) {
    const u = h.u, k = h.kill || [], it = k.length > 1 ? 'them' : 'it', fin = { lit: h.why, x: k, sit: h.place }, line = u && (u.k === 'row' ? 'row' : 'column'), all = (k, is) => is.flatMap(i => unitCells({ k, i }));
    if (h.to) fin.show = all(h.to.k, h.to.ls || [h.to.i]);
    if (h.t === 'clear') { const c = cname(h.cat); return [{ t: `Find ${c}, on the ${FRAMED} tile. Which tiles does ${c} block?`, lit: [h.cat] }, ...blocks(h.cat, k)]; }
    if (h.crate != null) {
      const around = [h.crate, ...g.nb[h.crate]], num = p.cr[h.crate], has = g.nb[h.crate].filter(d => cats.has(d)).length, need = num - has;
      return h.t === 'crate0' ? [{ t: `Look at the crate in the ${FRAMED} tiles. It says ${num}. How many cats touch it now?`, lit: around }, { t: num ? `It wants ${num} and it has ${num}. It's full! No more cats can touch it. X ${it}!` : `It says 0, so no cat can ever touch it. X ${it}!`, lit: around, x: k }]
        : [{ t: `Look at the crate in the ${FRAMED} tiles. It says ${num}. How many more cats does it need?`, lit: around }, { t: need === 1 ? 'It needs 1 more cat, and only 1 free tile touches it. The cat goes here!' : `It needs ${need} more cats, and only ${need} free tiles touch it. So a cat goes here!`, lit: around, sit: h.place }];
    }
    if (h.t === 'single' && u.k === 'reg' && foggy(h.place)) { const lit = [...unitCells(u), ...p.fog.filter(foggy)]; return [{ t: `${cap(uname(u))} still needs a cat, and it can hide in the fog. Which ${FRAMED} tile is still free?`, lit }, { t: `Just one, and it's in the fog! So the cat goes here.`, lit, sit: h.place }]; }
    if (h.t === 'single') return [{ t: `Look at the ${FRAMED} tiles. That's ${uname(u)}. How many tiles are still free?`, lit: unitCells(u) }, { t: `Just one! ${u.k === 'reg' ? 'Every rug' : `Every ${line}`} needs a cat, so the cat goes here.`, lit: unitCells(u), sit: h.place }];
    if (h.t === 'squeeze') return u.k === 'reg'
      ? [{ t: `The ${FRAMED} tiles are all the free spots on ${uname(u)}. What do you notice?`, lit: h.why }, { t: `They're all in one ${h.to.k === 'row' ? 'row' : 'column'}! One of them will get the ${chip(u.i)} cat.`, lit: h.why }, { t: `That cat uses up the whole ${h.to.k === 'row' ? 'row' : 'column'}. Nobody else fits, so X ${it}!`, ...fin }]
      : [{ t: `The ${FRAMED} tiles are all the free spots in this ${line}. What do you notice?`, lit: h.why }, { t: `They're all on ${uname(h.to)}! So its cat has to sit in this ${line}.`, lit: h.why }, { t: `That means the rest of ${uname(h.to)} stays empty. X ${it}!`, ...fin }];
    if (h.t === 'shadow') {
      const lit = u.k === 'crate' ? [u.i, ...h.why] : h.why;
      return [{ t: `The ${FRAMED} tiles are the only free spots ${u.k === 'reg' ? 'on' : u.k === 'crate' ? 'touching' : 'in'} ${uname(u)}. One of them needs a cat.`, lit }, { t: `Try a cat here, just to see. It would block every ${FRAMED} tile. Uh oh!`, lit, x: h.why, sit: k[0] }, { t: k.length > 1 ? `Then ${uname(u)} gets no cat. It's the same for all ${k.length} of these tiles, so X them!` : `Then ${uname(u)} gets no cat. So this tile can't have one. X it!`, ...fin }];
    }
    const w = h.k === 3 ? 'three' : 'two', L = u => u === 'row' ? 'rows' : 'columns', rugs = a => list(a, (r, i) => (i ? ', ' : '') + chip(r));
    return h.to.k !== 'reg'
      ? [{ t: `The ${FRAMED} tiles are all the free spots for ${rugs(h.set.map(u => u.i))}. What do you notice?`, lit: h.why }, { t: `They only use ${w} ${L(h.to.k)}. ${cap(w)} rugs, ${w} ${L(h.to.k)}: one cat each!`, lit: h.why }, { t: `So those ${w} ${L(h.to.k)} are full. No other rug can use them. X ${it}!`, ...fin }]
      : [{ t: `The ${FRAMED} tiles are all the free spots in ${w} ${L(h.set[0].k)}. Which rugs are they on?`, lit: h.why }, { t: `Only ${rugs(h.to.ls)}. ${cap(w)} ${L(h.set[0].k)}, ${w} rugs: one cat each!`, lit: h.why }, { t: `So the cats for ${rugs(h.to.ls)} are on the ${FRAMED} tiles. X the rest!`, ...fin }];
  }
  function help() {
    if (over_) return;
    if (hint) return step(helpStage + 1);
    clearHint();
    const wrong = [...marks].filter(c => sol.has(c));
    if (wrong.length) { const many = wrong.length > 1; light({ lit: wrong }); return say(many ? `Oops! These ${FRAMED} tiles have X's, but cats need to sit there.` : `Oops! This ${FRAMED} tile has an X, but a cat needs to sit there.`, [[many ? 'Wipe them' : 'Wipe it', () => { const rec = []; wrong.forEach(c => setMark(c, false, rec)); undo.push(rec); Sound.unpaw(); clearHint(); keep(); say('All better. Carry on!'); }]]); }
    hint = Engine.hint(p, [...cats], marks); if (!hint) return say('You\'ve got this one. Look for a rug with one free tile.');
    hint.steps = steps(hint); step(0);
  }
  function step(i) {
    const h = hint, end = h.steps.length - 1, s = h.steps[Math.min(i, end)]; helpStage = Math.min(i, end);
    if (helpStage) { asked = true; keep(); }
    $$('.shout').forEach(e => e.remove()); light(s); Sound.click('hint');
    const dots = `<span class="dots" aria-label="Step ${helpStage + 1} of ${end + 1}">${h.steps.map((_, j) => `<i class="${j <= helpStage ? 'on' : ''}"></i>`).join('')}</span>`;
    say(s.t + dots, helpStage < end ? [[helpStage ? 'Next' : asked ? 'Show me' : 'Show me (costs a star)', () => step(helpStage + 1)], ['Got it', () => { clearHint(); say('You\'re on it!'); }]]
      : [[h.place != null ? 'Seat the cat' : h.kill.length > 1 ? 'X them for me' : 'X it for me', () => { clearHint(); if (h.place != null) return put(h.place); const rec = []; h.kill.forEach(c => setMark(c, true, rec)); undo.push(rec); rec.slice(0, 7).forEach((_, j) => later(() => Sound.paw(j, true), j * 55)); keep(); cheer(h); }], ['I\'ll do it', () => { clearHint(); say('Go for it!'); }]]);
  }
  const cheer = (h, solo) => { const [x, y] = mid(board); if (solo) { shout(trick(h) ? 'Trick done!' : 'You got it!', x, y, 34); burst(x, y, 'star', 10); Sound.yay(4); } say(trick(h) ? `Nice! That trick is called <b>${trick(h)}</b>. It works in Sudoku too.` : 'Spot on!'); };
  const IDLE = [['Every rug gets one cat. So does every row and column.', 'Cats never touch, not even at the corners.'], ['Sleeping cats are already in the right place.', 'Hot ovens are no good for sitting on. Tiny rugs are the best place to start.'], ['The number counts cats touching the crate, corners too.', 'A crate that says 0? Lovely. X\'s all round.'], ['You can still use rows and columns in the fog.', 'Fog clears around every cat you seat.'], ['Take it one trick at a time.', 'Stuck? Find the rug with the fewest free tiles.']];
  function idleSay() { say(Math.random() < .2 ? 'Need a break? Tap Save. I\'ll keep your spot warm.' : pick(lv >= 0 ? IDLE[ch] : IDLE[4])); }
  function put(c) {
    if (over_ || cats.has(c) || blocked(c)) return;
    clearHint();
    if (!sol.has(c)) return wrongCat(c);
    marks.delete(c); cats.add(c); undo = [];
    const order = cats.size - 1, k = seat(c, true), [x, y] = mid(cell[c]);
    redraw(); later(() => { Sound.land(order, n - cats.size); buzz(18); burst(x, y, 'flour', 9); burst(x, y, 'fur', 3); }, 230);
    // its row and column glow outwards, once
    for (const d of new Set([...g.rows[c / n | 0], ...g.cols[c % n]])) if (d !== c && (foggy(d) || p.reg[d] !== p.reg[c])) later(() => { cell[d].classList.add('pl'); later(() => cell[d].classList.remove('pl'), 620); }, 260 + 45 * (Math.abs((d / n | 0) - (c / n | 0)) + Math.abs(d % n - c % n)));
    for (let d = 0; d < N; d++) if (p.reg[d] === p.reg[c] && !foggy(d)) later(() => { cell[d].classList.add('jig'); later(() => cell[d].classList.remove('jig'), 520); }, 240 + 45 * (Math.abs((d / n | 0) - (c / n | 0)) + Math.abs(d % n - c % n)));
    if (p.fog.some(d => g.nb[c].includes(d))) later(() => Sound.puff(), 300);
    autoPaws(c); keep();
    const left = n - cats.size, spot = cell[c];
    streak++;
    if (left) later(() => { if (!board.isConnected) return;
      const word = left === 1 ? 'One more!' : cats.size === Math.ceil(n / 2) ? 'Halfway!' : streak > 1 ? pick(streak > 4 ? ['On fire!', 'Unstoppable!', 'Genius!', 'Meow-velous!'] : ['Nice!', 'Pawsome!', 'Yes!', 'Purrfect!', 'Clever!']) : 'Plop!';
      shout(word, x, y - spot.offsetHeight * .7, Math.min(34, 20 + streak * 2)); burst(x, y, 'star', Math.min(12, 2 + streak)); Sound.yay(streak);
      if (left === 1) { board.classList.add('near'); later(() => board.classList.remove('near'), 1500); }
      // everyone already seated hops for the new arrival, nearest first
      for (const o of cats) if (o !== c) { const q = $('.k', cell[o]), far = Math.hypot((o / n | 0) - (c / n | 0), o % n - c % n); later(() => { if (!q || over_) return; q.classList.add('hop'); later(() => q.classList.remove('hop'), 480); }, far * 55); }
    }, 520);
    if (!left) return win();
    say(`<b>${CAT[k.dataset.id].name}:</b> ${pick(CAT[k.dataset.id].say)}`);
  }
  function wrongCat(c) {
    hearts--; streak = 0; const id = who(p.reg[c]), k = document.createElement('div'), w = Engine.why(p, [...cats], c); k.className = 'k nope'; k.innerHTML = catSVG(foggy(c) ? pick(pool) : id); cell[c].append(k); cell[c].style.zIndex = 6; later(() => { k.remove(); cell[c].style.zIndex = ''; }, 1150);
    Sound.oops(); buzz([40, 40, 40]); crack(...mid($$('.hearts svg')[hearts])); drawHearts(true);
    cell[c].classList.add('oops'); later(() => cell[c].classList.remove('oops'), 700);
    later(() => $$('.board .k:not(.nope)').forEach(k => { k.classList.add('sad'); later(() => k.classList.remove('sad'), 600); }), 250); marks.add(c); later(() => paint(c), 1100); keep();
    const t = { touch: () => `Too close! ${cname(w.cat)} needs elbow room.`, row: () => `${cname(w.cat)} already has that row.`, col: () => `${cname(w.cat)} already has that column.`, reg: () => foggy(c) ? 'That foggy rug already has its cat.' : `${cname(w.cat)} already has the ${name(p.reg[c])}.`, crate: () => `That crate wants exactly ${w.n} ${w.n === 1 ? 'cat' : 'cats'} touching it.`, empty: () => `If a cat sat there, ${uname(w.u)} would ${w.deep ? 'end up with' : 'have'} nowhere for its own cat.`, later: () => 'Not there. That would leave another cat with nowhere to sit.' }[w.t]();
    say(t); (w.why || (w.u ? unitCells(w.u) : [])).forEach(d => { cell[d].classList.add('bad'); later(() => cell[d].classList.remove('bad'), 2500); });
    if (hearts <= 0) { over_ = true; S.run = 0; delete S.cur[key]; save(); later(() => { Sound.meow(.6); modal(`<div class="face">${catSVG('dumpling', { sleep: true })}</div><h2>Nap break</h2><p>${t.replace('this row', 'one row').replace('this column', 'one column')}</p><p>That's three. Same puzzle, fresh start?</p><button class="big" data-a="r">Try again</button><button class="big quiet" data-a="q">Leave</button>`, { r: () => play(key), q: leave }); }, 1400); }
  }
  // Where "Next level" goes: the one after, but somebody filling in gaps skips what they've already done. -1 = nothing left.
  const ahead1 = () => { let m = nth + 1; if (firstWin) while (m < front() && S.stars[ORDER[m]]) m++; return m < ALL ? m : gapFrom(); };
  let firstWin = false;
  const leave = () => go(lv >= 0 ? 'levels' : 'daily');
  // The Save button, the back arrow and the phone's own Back all come here.
  pause = () => {
    if (over_ || over.innerHTML) return; if (undo.length || begun(key)) keep(); if (!saveOk) { told = false; return noSave(); } Sound.click('undo');
    modal(`<div class="face">${catSVG(ch > 0 ? CH[ch].by : 'pudge', { sleep: true })}</div><h2>Your game is saved!</h2><p>${begun(key) ? `${seated(key)}, ${hearts} ${hearts === 1 ? 'heart' : 'hearts'} left. It will be right here when you come back.` : 'Your stars, cats and treats are all safe.'}</p><button class="big" data-a="x">Keep playing</button><button class="big moon" data-a="h">Stop for now</button><div class="two2"><button class="plain" data-a="l">${lv >= 0 ? 'Other levels' : 'Other puzzles'}</button><button class="plain" data-a="s">Settings</button></div>`, { x: shut, h: () => { go('home'); toast('Saved! You can close the game now.'); }, l: leave, s: settings });
  };
  function win() {
    const wasPts = points(S), wasBoard = ranking(wasPts); firstWin = lv >= 0 && !S.stars[lv];
    over_ = true; delete S.cur[key]; S.last = '';
    const st = 1 + (hearts === 3) + !asked; let earn = 2, bonus = '';
    if (lv >= 0) { const b = S.stars[lv] || 0; if (!b) { earn = PAY.level(st); if (nth % 5 === 4) { earn += PAY.jar; bonus = `Treat jar! ${PAY.jar} extra treats.`; } } else if (st > b) earn = (st - b) * 5; S.stars[lv] = Math.max(b, st); }
    else if (key[0] === 'd') { const k = key.slice(1); if (!S.daily[k]) { earn = PAY.daily; S.daily[k] = st; if (Object.keys(S.daily).length % 7 === 0) { earn += PAY.week; bonus = `Seven paw stamps! ${PAY.week} extra treats.`; } } }
    else { earn = PAY.nap[n]; S.napw++; }
    S.run = st === 3 ? S.run + 1 : 0; if (S.run >= 3) S.seen.fpepper = 1; if (n > 8 && began && Date.now() - began < 18e4) S.seen.fzippy = 1;
    const end = lv >= 0 && nth % STAGE === STAGE - 1 && !S.seen['b' + ch]; if (end) { earn += PAY.place; bonus = `${CH[ch].name} finished! ${PAY.place + (firstWin ? PAY.jar : 0)} extra treats.`; }
    S.treats += earn;
    const c = lv >= 0 && CATS.find(c => c.at === lv + 1 && !S.met.includes(c.id)) || waiting()[0]; if (c) admit(c);
    save(); Online.nudge();
    unlight();
    say('Everybody has a spot! Purrfect.');
    later(() => { Sound.win(); buzz([20, 60, 20, 60, 40]); [...cats].sort((a, b) => a - b).forEach((c, i) => later(() => $('.k', cell[c])?.classList.add('wave'), i * 90));
      const [x, y] = mid(board); burst(x, y, 'conf', 40); rain(st === 3 ? 90 : 45); shout(st === 3 ? 'Purrfect!' : 'You did it!', x, y - board.offsetHeight * .1, 40, true);
      if (st === 3) [500, 950, 1400].forEach((t, i) => later(() => { if (!board.isConnected) return; const b = board.getBoundingClientRect(); burst(b.left + b.width * [.2, .8, .5][i], b.top + b.height * [.3, .25, .6][i], 'star', 14); Sound.swish(); }, t)); }, 900);
    later(() => { if (screen !== 'play' || !board.isConnected) return;
      const pts = points(S), got = pts - wasPts, beat = wasBoard.find(x => !x.me && x.pts > wasPts && x.pts <= pts), up = ahead(pts), star1 = [...new Set([...cats].map(c => who(p.reg[c])))], hero = S.pet && Math.random() < .5 ? 'me' : pick(star1), m3 = st === 3, nm = esc(me().name || 'detective');
      const talk = m3 ? pick([`Not one mistake, ${nm}! How do you do it?`, `Three stars! I'm telling everybody, ${nm}.`, `${nm}, that was beautiful. I may cry.`, `Is there anything you can't solve, ${nm}?`]) : hearts === 3 ? pick([`Not one mistake, ${nm}! Try it without "Show me" for one more star.`, `So careful, ${nm}! Skip "Show me" next time and you get all three.`]) : !asked ? pick([`You worked it all out yourself, ${nm}! Keep all three hearts for one more star.`, `No help needed! Watch those hearts and you'll get all three stars.`]) : pick([`You didn't give up, ${nm}. That's the best trick of all.`, `Tricky one! Every puzzle makes you sharper, ${nm}.`]);
      over.innerHTML = `<div class="won" role="dialog" aria-modal="true" style="--bg:${bg}"><div class="rayw"><div class="rays"></div></div><h2>${m3 ? pick(['Purrfect!', 'Flawless floof!', 'Top cat!']) : pick(['You did it!', 'All seated!', 'Nicely napped!'])}</h2>${stars(st)}
        <div class="show"><div class="hero ${pick(['bop', 'twirl', 'flip', 'wiggle'])}">${catSVG(hero)}</div>${star1.filter(x => x !== hero).slice(0, 2).map((x, i) => `<div class="side s${i}">${catSVG(x)}</div>`).join('')}</div>
        <div class="talk2"><b>${CAT[hero].name}</b>${talk}</div>
        <div class="tally"><span class="pts">${star(1)}<b id="cnt">${wasPts.toLocaleString()}</b> points</span><span class="treat">${fish}+${earn}</span></div>
        <p class="rank">${bonus || (beat ? `You passed ${esc(beat.name)}! You're number ${posn(rankOf(pts))}.` : !got ? 'Beat your best stars to score more points.' : up ? `${(up.pts - pts).toLocaleString()} more to catch ${esc(up.name)}` : wasBoard.length > 1 ? 'You\'re number 1!' : `${pts.toLocaleString()} points in all!`)}</p>
        <button class="big" data-a="n">${c ? 'What\'s that noise?' : end ? 'What happens next?' : lv >= 0 && ahead1() >= 0 ? 'Next level' : key[0] === 'n' ? 'Another one' : 'Done'}</button><div class="two2"><button data-a="r" class="plain">Play again</button><button data-a="s" class="plain">See Top Cats</button></div></div>`;
      const acts = { r: () => chain(() => play(key)), n: () => chain(next), s: () => chain(() => go('scores')) }; let gone = false;
      over.onclick = e => { const b = e.target.closest('[data-a]'); if (b && !gone) { gone = true; acts[b.dataset.a](); return; } const h = e.target.closest('.hero'); if (h) { Sound.meow(voice(hero)); burst(...mid(h), 'heart', 5); } };
      Sound.sweep(); Sound.meow(voice(hero), .5); $('[data-a=n]').focus({ preventScroll: true });
      if (got) later(() => { const t0 = performance.now(); let k = 0; const run = t => { const e = $('#cnt'); if (!e) return; const f = Math.min(1, Math.max(0, (t - t0) / 800)); e.textContent = Math.round(wasPts + got * f).toLocaleString(); if (f * 8 > k) Sound.coin(k++); if (f < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); }, 1500);
      if (beat) later(() => { const e = $('.won .rank'); if (!e) return; e.classList.add('yes'); burst(...mid(e), 'star', 12); Sound.yay(5); }, 2400);
      [0, 1, 2].slice(0, st).forEach(i => later(() => { const e = $$('.won .stars svg')[i]; if (!e) return; Sound.stamp(i); buzz(25); burst(...mid(e), 'star', 6); }, 330 + i * 260)); }, 2700);
    const next = () => { if (lv >= 0) { const m = ahead1(), k = m / STAGE | 0; if (m < 0) return go('home'); return roll(m % STAGE || S.seen['a' + k] ? `Level ${m % STAGE + 1}` : CH[k].name, m % STAGE || S.seen['a' + k] ? CH[k].name : 'A new place!', CH[k].bg, pick(pool), () => enter(ORDER[m])); } if (key[0] === 'n') return play(`n${n}.${++S.nap}.${Math.random() * 1e9 | 0}`); go('daily'); };
    const chain = then => { const b = () => end ? story(CH[ch].b, CH[ch].bg, (nth + 1) / ALL, () => { S.seen['b' + ch] = 1; save(); then(); }) : then(); c ? gift(c, b) : b(); };
  }

  // ---- touch ----
  // No press-and-hold: a slow or resting finger must never cost a heart.
  let down = null, last = { c: -1, t: 0 };
  const at = ev => { const r = $('.grid').getBoundingClientRect(), x = Math.floor((ev.clientX - r.left) / r.width * n), y = Math.floor((ev.clientY - r.top) / r.height * n); return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x; };
  board.onpointerdown = ev => {
    if (over_ || !ev.isPrimary) return; const c = at(ev); if (c < 0) return; try { board.setPointerCapture(ev.pointerId); } catch {}
    down = { c, x: ev.clientX, y: ev.clientY, drag: false, rec: [], n: 0, last: c };
    if (cats.has(c)) { const k = $('.k', cell[c]); poke(k, k.dataset.id); say(`<b>${CAT[k.dataset.id].name}:</b> ${p.giv.includes(c) ? 'Zzz...' : pick(CAT[k.dataset.id].say)}`); return; }
  };
  board.onpointermove = ev => {
    if (!down || over_) return; const c = at(ev);
    if (!down.drag) {
      if (c === down.c || c < 0 || Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 6) return;
      down.drag = true; last.c = -1; down.on = !(marks.has(down.c) && marks.has(c)); stroke1(down.c); // X to X wipes, anything else draws
    }
    // fill in tiles skipped by a fast finger
    const r = $('.grid').getBoundingClientRect(), s = r.width / n, dx = ev.clientX - down.x, dy = ev.clientY - down.y, k = Math.ceil(Math.hypot(dx, dy) / (s / 3)) || 1;
    for (let i = 1; i <= k; i++) stroke1(at({ clientX: down.x + dx * i / k, clientY: down.y + dy * i / k })); down.x = ev.clientX; down.y = ev.clientY;
  };
  const down0 = d => d.on ? d.rec.length : 0;
  function stroke1(c) { if (c >= 0 && setMark(c, down.on, down.rec)) { Sound.paw(down.n++, true); buzz(6); } }
  board.onpointerup = ev => {
    const d = down; down = null; if (!d || over_) return;
    if (d.drag) { if (d.rec.length) { undo.push(d.rec); keep(); settle();
      if (down0(d) >= 5) { d.rec.forEach(([c], i) => later(() => { const m = $('.mk', cell[c]); if (m) { m.classList.add('wig'); later(() => m.classList.remove('wig'), 420); } }, i * 26)); const [x, y] = mid(cell[d.rec[d.rec.length - 1][0]]); burst(x, y, 'star', 3); Sound.swish(); } } last.c = -1; return; }
    const c = d.c; if (cats.has(c)) return; if (blocked(c)) { say(c in p.cr ? `Exactly ${p.cr[c]} ${p.cr[c] === 1 ? 'cat touches' : 'cats touch'} this crate, corners included.` : 'Hot! Nobody sits there.'); return; }
    if (mode === 'cat') return put(c);
    const now = performance.now();
    if (last.c === c && now - last.t < 340) { last.c = -1; if (undo.length && undo[undo.length - 1][0]?.[0] === c) undo.pop(); return put(c); }
    last = { c, t: now }; const rec = [], on = !marks.has(c); setMark(c, on, rec); undo.push(rec); on ? Sound.paw(c % 5) : Sound.unpaw(); buzz(8); keep();
    later(settle, 360);
  };
  board.onpointercancel = () => { down = null; };
  function settle() { if (over_ || last.c >= 0 && performance.now() - last.t < 340) return; if (hint && hint.kill && hint.kill.every(c => marks.has(c))) { const h = hint; clearHint(); cheer(h, true); } }
  $('#un').onclick = () => { const r = undo.pop(); if (!r) return say('Nothing to undo. Seated cats stay put: they\'re right!'); r.forEach(([c, on]) => setMark(c, !on)); Sound.click('undo'); keep(); };
  $('#re').onclick = () => {
    if (over_) return;
    if (!marks.size && cats.size === p.giv.length && hearts === 3) return say('This board is already fresh. Go for it!');
    keep(); const was = S.cur[key]; delete S.cur[key]; save(); Sound.sweep(); buzz([10, 30, 10, 30, 10]); play(key, was);
  };
  $('#hi').onclick = help; $('#bk').onclick = () => begun(key) ? pause() : leave(); $('#sv').onclick = () => pause();
  $$('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; $$('[data-m]').forEach(x => x.classList.toggle('on', x === b)); Sound.click('switch'); say(mode === 'cat' ? 'Now one tap seats a cat. Careful!' : 'Tap or drag for X\'s. Double-tap for a cat.'); });
  autoPaws(); redraw();
  const t = setInterval(() => { const k = pick($$('.k', board)); if (!k || over_) return; const a = Math.random() < .6 ? 'blink' : 'idle'; k.classList.add(a); later(() => k.classList.remove(a), 750); }, 1500);
  stop = () => { clearInterval(t); };
  // first words
  const lesson = T.find(t => t.at === lv);
  if (before) { cell.forEach((e, c) => later(() => { e.classList.add('jig'); later(() => e.classList.remove('jig'), 520); }, (c % n + (c / n | 0)) * 28)); say('Fresh board, full hearts!', [['Put it back', () => { S.cur[key] = before; save(); Sound.sweep(); play(key); }]]); }
  else if (lv === 0) say('Drag your finger across tiles to X them all at once. Double-tap to seat a cat.');
  else if (ch > 0 && nth % STAGE === 0) say(CH[ch].twist);
  else idleSay();
  if (lesson && !S.seen['T' + lv]) modal(`<h2>${lesson.name}</h2>${mini(lesson.m)}<p class="left">${lesson.text}</p><p class="sud">${lesson.sud}</p><button class="big" data-a="x">Let me try</button>`, { x: () => { S.seen['T' + lv] = 1; save(); shut(); } });
}

// a fat cat rolls across and drags the next level in behind it
function roll(big, small, bg, id, then) {
  const e = document.createElement('div'); e.className = 'wipe'; e.innerHTML = `<div class="pan" style="background:${bg}"><h2>${big}</h2><p>${small}</p></div><div class="ball">${catSVG(id)}</div>`; document.body.append(e);
  Sound.sweep(); later(() => Sound.stamp(1), 480); later(() => { shut(); then(); }, 620); later(() => { e.classList.add('out'); Sound.sweep(); }, 1250); later(() => e.remove(), 1850);
}

function gift(c, then) {
  let n = 0; const luna = c.id === 'luna';
  const box = pic('gift', 136);
  modal(`<h2>${luna ? 'Somebody big is here' : 'The box is wobbling'}</h2><button class="gift" data-a="k" aria-label="Open the box">${box}</button><p id="gt">Tap it!</p>`, { k: b => {
    if (n++ < 2) { b.classList.remove('k1'); void b.offsetWidth; b.classList.add('k1'); Sound.knock(n); buzz(20); $('#gt').textContent = n === 1 ? 'Something is stuck in there.' : 'It is a very tight fit...'; return; }
    burst(...mid(b), 'conf', 30); Sound.win(); Sound.meow(voice(c.id), .5);
    modal(`<div class="face plop" style="width:170px;height:170px">${catSVG(c)}</div><h2>${c.name}</h2><p>${c.bio}</p>${c.how && c.how !== 'box' ? `<p style="display:flex;gap:8px;justify-content:center;font-weight:700">A present: ${treats('+' + PRESENT)}</p>` : ''}<p style="font-size:15px">${homeOf(c.id) ? `Now living in the ${homeOf(c.id).name.replace('The ', '')}.` : `Your rooms are full, so ${c.name} is resting. Swap cats on the Cats page.`}</p><button class="big" data-a="x">Welcome!</button>`, { x: () => { shut(); then(); } });
  } });
}

// ---------- never lose a game ----------
// Everything is saved as it happens. This part makes that visible, and catches the ways out of a puzzle.
const elsewhere = () => saveOk && raw() !== kept, parting = () => { if (!elsewhere()) save(); }; // an old forgotten tab must not overwrite a newer game
window.addEventListener('pagehide', parting);
document.addEventListener('visibilitychange', () => { if (document.hidden) parting(); else if (elsewhere()) location.reload(); });
// Only when the browser refuses to save would closing really lose something: then, and only then, ask first (computers show this, phones don't).
window.addEventListener('beforeunload', e => { if (!saveOk) e.preventDefault(); });
let told = false;
function noSave() {
  if (told) return; told = true;
  setTimeout(() => modal(`<div class="face">${catSVG('bean')}</div><h2>I can't save here!</h2><p>This might be a private window, or the device might be full. Get a backup code before you close the game.</p><button class="big" data-a="b">Get my code</button><button class="big quiet" data-a="x">Keep playing</button>`, { b: backup, x: shut }), 900);
}
if (!/Firefox/.test(navigator.userAgent)) try { navigator.storage?.persist?.().catch(() => {}); } catch {} // ask the browser not to tidy the save away (Firefox would show a question)
// The phone's Back button or swipe: closes a pop-up, stops a puzzle with its spot saved, goes home, and only then leaves.
let armed = false;
if (window === top) {
  try { armed = history.state?.chonk === 1; } catch {}
  document.addEventListener('click', () => { if (!armed) try { history.pushState({ chonk: 1 }, ''); armed = true; } catch {} }, true);
  window.addEventListener('popstate', () => { armed = false;
    if (over.innerHTML) { $('[data-a=x]', over)?.click(); return; }
    if (screen === 'play') pause(); else if (screen !== 'home') go('home'); else toast('All saved! Press back again to leave.'); });
}
function toast(t) { $('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 3600); }
// Opening the game with a puzzle half done: say it's still there.
function welcomeBack() {
  const k = saved(); if (!k || over.innerHTML) return;
  modal(`<div class="face poke wb">${face(myCat())}</div><h2>Welcome back!</h2><p>I saved your spot in <b>${nameOf(k)}</b>.<br>${seated(k)}.</p><button class="big" data-a="go">Carry on</button><button class="big quiet" data-a="x">Not now</button>`, { go: () => play(k), x: shut });
}
// ---------- updates ----------
// Look for a new version on every load, and again when the app comes back to the front. The new one downloads beside
// the old one, then the page reloads by itself, but only from a quiet page (and back to the
// same spot on it): never in the middle of a puzzle, a room, a pop-up, a name or a scroll.
if ('serviceWorker' in navigator && (location.hostname.endsWith('.github.io') || location.search === '?sw')) (async () => {
  const sw = navigator.serviceWorker, had = !!sw.controller; let ready = false, last = 0, held = 0, reg;
  let touched = 0; for (const e of ['pointerdown', 'pointermove', 'scroll', 'wheel', 'keydown']) addEventListener(e, () => { touched = Date.now(); }, { capture: true, passive: true });
  const calm = () => (screen === 'home' || ['levels', 'cats', 'tricks'].includes(screen) && Date.now() - touched > 1500) && saveOk && (!over.innerHTML || !!$('.who2,.wb', over));
  freshen = () => { if (!ready || !calm()) return; ready = false; save(); try { sessionStorage.setItem('chonkdoku-new', screen + ' ' + ($('.page')?.scrollTop | 0)); } catch {} location.reload(); };
  sw.addEventListener('controllerchange', () => { if (had) { ready = true; freshen(); } });
  // The new one can't take over while the old one is still fetching something (a slow song, say): from a quiet page, tell it to let go.
  const unstick = () => { if (!had || ready || !reg?.waiting || !calm()) held = 0; else if (++held > 3) { held = 0; reg.active?.postMessage('let go'); reg.waiting.postMessage('your turn'); } };
  setInterval(() => { freshen(); unstick(); }, 1000); // a closed pop-up is a good moment too
  const look = () => { if (!reg || Date.now() - last < 2e4) return; last = Date.now(); reg.update().catch(() => {}); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); }); addEventListener('online', look);
  try {
    reg = await sw.register('sw.js', { updateViaCache: 'none' });
    const busy = () => { const w = reg.installing; if (!w || !had) return; document.body.classList.add('newer'); w.addEventListener('statechange', () => { if (w.state === 'activated' || w.state === 'redundant') document.body.classList.remove('newer'); }); };
    reg.addEventListener('updatefound', busy); busy(); look();
  } catch {}
})();
// a republished page reloads: carry progress over even if the browser kept none
const hot = window.claude && window.claude.hot;
function boot(d) {
  if (d && d.S && !read(slot(me()))) { load(d.S); if (d.P) P = d.P; }
  let back = ''; try { back = sessionStorage.getItem('chonkdoku-new') || ''; } catch {}
  const [at, y] = back.split(' '), same = me().name && ['levels', 'cats', 'tricks'].includes(at); // a new version arrived while they were on this page
  go(same ? at : 'home'); if (same) $('.page').scrollTop = +y;
  if (!me().name) naming(P.now, true); else if (!same) { if (P.list.length > 1 && !(d && d.S)) players(); else invite(welcomeBack); }
  try { if (back) { sessionStorage.removeItem('chonkdoku-new'); later(() => shout('All new!', innerWidth / 2, innerHeight * .4, 36), 500); } } catch {}
}
if (hot && hot.snapshot) hot.snapshot(() => ({ S, P }));
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
// Fetch the board's pictures ahead of time, so nothing pops in late.
addEventListener('load', () => setTimeout(() => ['x-d', 'x-l', 'fog', 'tile-fog', 'puff', 'star', 'heart', 'crate', 'oven', 'eye-shut', 'eye-shut-l', ...HUES.flatMap((_, i) => [`tile-${i}`, `tile-${i}s`]), ...owned().flatMap(c => [`cat-${c.id}-s`, 'eye-' + c.id])].forEach(n => { const i = new Image(); i.src = `art/${n}.webp`; (window.ART_KEEP ||= []).push(i); }), 400));
