// Friends groups: a small online board for people who share a join code. Off until a player makes or joins a group.
// Plain requests to Firebase, no library. The key below only says which project to talk to; database.rules.json decides who may do what.
const Online = (() => {
  const KEY = 'AIzaSyC4PEuAloyIrqWDhJiQSM9LgdPAdhhmJ9Y', DB = 'https://chonkdoku-default-rtdb.firebaseio.com', MINE = 'chonkdoku-online', LAST = 'chonkdoku-friends';
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no I, L, O, 0 or 1: too easy to mix up
  // what this device remembers: r = the key that signs it in again (no name or email), u = its number, gone = entries still to be taken down
  const dev = () => { const o = read(MINE); return { r: typeof o?.r === 'string' ? o.r : '', u: typeof o?.u === 'string' ? o.u : '', gone: Array.isArray(o?.gone) ? o.gone : [] }; };
  let auth = null, signing = null, sent = {}, wait = 0, timer = 0;

  async function ask(url, o = {}) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
    try { const r = await fetch(url, { ...o, signal: c.signal }), j = await r.json().catch(() => null); if (!r.ok) throw Object.assign(Error(j?.error?.message || j?.error || r.status), { code: r.status }); return j; } finally { clearTimeout(t); }
  }
  const post = (url, body, form) => ask(`${url}?key=${KEY}`, { method: 'POST', headers: { 'content-type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? new URLSearchParams(body).toString() : JSON.stringify(body) });
  const signIn = () => {
    if (auth && auth.until > Date.now()) return Promise.resolve(auth);
    return signing ||= (async () => {
      const keep = (t, u, r, s) => { write(MINE, { ...dev(), r, u }); return auth = { t, u, until: Date.now() + s * 1000 - 12e4 }; }, { r } = dev();
      if (r) try { const j = await post('https://securetoken.googleapis.com/v1/token', { grant_type: 'refresh_token', refresh_token: r }, 1); return keep(j.id_token, j.user_id, j.refresh_token, +j.expires_in); } catch (e) { if (e.code !== 400) throw e; } // 400: that sign-in no longer exists, so start a new one
      const j = await post('https://identitytoolkit.googleapis.com/v1/accounts:signUp', { returnSecureToken: true }); return keep(j.idToken, j.localId, j.refreshToken, +j.expiresIn);
    })().finally(() => { signing = null; });
  };
  const at = async (path, o) => { const a = await signIn(); try { return await ask(`${DB}/groups/${path}.json?auth=${a.t}`, o); } catch (e) { if (e.code === 401) auth = null; throw e; } };
  const seat = (p, a) => `${a.u}-${p.id || '0'}`;

  // ---------- going out: only what the card and the board show ----------
  const entry = () => ({ n: me().name.slice(0, 12) || 'Player', l: sum(S.stars), d: sum(S.daily), w: S.napw || 0, m: CATS.filter(c => !c.at).length + S.met.length, r: 1 + S.doors.length, f: me().cat, c: S.closet.join(), k: S.pet ? JSON.stringify(S.pet) : '' });
  async function push(now) {
    const p = me(), g = p.grp; if (!g && !dev().gone.length || !now && Date.now() < wait) return;
    try {
      const a = await signIn();
      for (const [q, m] of dev().gone) { if (m.startsWith(a.u + '-')) await at(`${q}/${m}`, { method: 'DELETE' }); write(MINE, { ...dev(), gone: dev().gone.filter(x => x[0] !== q || x[1] !== m) }); }
      if (!g || p !== me() || p.grp !== g) return; const e = entry(), was = g + seat(p, a), txt = JSON.stringify(e); if (sent[was] === txt) return;
      await at(`${g}/${seat(p, a)}`, { method: 'PUT', body: JSON.stringify({ ...e, t: { '.sv': 'timestamp' } }) }); sent[was] = txt;
    } catch (e) { wait = Date.now() + 6e4; if (now) throw e; }
  }
  const nudge = () => { if (!me().grp && !dev().gone.length) return; clearTimeout(timer); timer = setTimeout(() => push(), 1500); };

  // ---------- coming in: other people's data, so nothing is believed until it has been checked ----------
  const num = (x, max) => Number.isFinite(x) ? Math.max(0, Math.min(max, Math.floor(x))) : 0;
  function clean(o, k) {
    if (!o || typeof o !== 'object' || typeof o.n !== 'string' || !o.n.trim()) return null; let pet = null; const closet = [...new Set(String(o.c || '').split(','))].filter(i => Object.hasOwn(WEARS, i));
    try { pet = cleanPet(JSON.parse(o.k), closet, ROOMS.map(m => m.id)); } catch {}
    const l = num(o.l, ALL * 3), d = num(o.d, 1e5), w = num(o.w, 1e5), id = typeof o.f === 'string' && o.f !== 'me' && Object.hasOwn(CAT, o.f) ? o.f : 'biscuit';
    return { k, name: o.n.trim().slice(0, 12), stars: l + d, pts: (l + d) * 100 + w * 50, pet, cat: pet ? { id: 'pet', name: pet.name, pet } : id, cats: num(o.m, CATS.length), rooms: Math.max(1, num(o.r, ROOMS.length)), closet };
  }
  const board = (o, mine) => Object.entries(o || {}).map(([k, v]) => clean(v, k)).filter(Boolean).map(x => ({ ...x, me: x.k === mine })).sort((a, b) => b.pts - a.pts || b.me - a.me).slice(0, 100);
  async function load() { // { list, old }: old when this is last time's board, because there's no internet
    const p = me(), g = p.grp; try { await push(true); const a = await signIn(), o = await at(g); write(LAST, { g, u: a.u, o }); return { list: board(o, seat(p, a)) }; }
    catch (e) { const l = read(LAST); if (l?.g === g) return { list: board(l.o, seat(p, l)), old: true }; throw e; }
  }
  const setGroup = (p, g) => { if (g) p.grp = g; else delete p.grp; saveWho(); };
  async function make() { const p = me(), g = [...crypto.getRandomValues(new Uint32Array(6))].map(n => ABC[n % ABC.length]).join(''); setGroup(p, g); try { await push(true); } catch (e) { setGroup(p); throw e; } }
  const tidy = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  async function join(code) { const p = me(), g = tidy(code); if (g.length < 6 || [...g].some(c => !ABC.includes(c)) || !await at(g)) throw Error('none'); setGroup(p, g); try { await push(true); } catch (e) { setGroup(p); throw e; } }
  // Leaving works without internet too: the entry is taken down the next time there is some.
  function leave(p) { const g = p.grp; if (!g) return; const l = read(LAST), u = dev().u; if (u) write(MINE, { ...dev(), gone: [...dev().gone, [g, seat(p, { u })]] }); if (u) delete sent[g + seat(p, { u })]; if (l?.g === g) write(LAST, null); setGroup(p); wait = 0; push(); }
  return { load, make, join, leave, nudge, tidy };
})();

// ---------- the Friends side of Top Cats ----------
const scoreTabs = t => `<div class="rtabs t2" role="tablist">${[['here', 'This device'], ['friends', 'Friends']].map(([k, n]) => `<button data-st="${k}" role="tab" aria-selected="${k === t}" class="${k === t ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const scoreTap = t => $$('[data-st]').forEach(b => b.onclick = () => { if (b.dataset.st !== t) { Sound.click('switch'); go('scores', b.dataset.st); } });
function friendsView() {
  app.innerHTML = `<section class="page scores">${scoreTabs('friends')}<div class="fr"></div></section>`; scoreTap('friends');
  const e = $('.fr'), g = me().grp, here = () => e.isConnected && me().grp === g;
  if (!g) {
    e.innerHTML = `<div class="frin"><div class="face">${face(myCat())}</div><h1>Play with friends</h1><p>Make a group and share its code. Then you can see each other's scores and adoption cards.</p><button class="big" id="mk">Make a group</button><button class="big moon" id="jn">I have a code</button><p class="how">Your group sees your nickname, your cat and your scores. Use a nickname, not your full name.</p></div>`;
    $('#jn').onclick = joinAsk; $('#mk').onclick = async b => { const q = $('#mk'); q.disabled = true; q.textContent = 'One moment...'; try { await Online.make(); if (e.isConnected) { go('scores', 'friends'); Sound.yay(5); rain(40); } } catch { if (e.isConnected) { q.disabled = false; q.textContent = 'Make a group'; toast('That didn\'t work. Check your internet and try again.'); Sound.oops(); } } };
    return;
  }
  e.innerHTML = `<div class="grp"><div><small>Group code</small><b>${g.slice(0, 3)} ${g.slice(3)}</b></div><button class="big moon" id="iv">Invite</button></div><p class="how" id="fs" role="status">Looking for your friends...</p><div class="frl"></div><button class="plain" id="lv">Leave this group</button>`;
  $('#iv').onclick = async () => { const text = `Join my Chonkdoku group! Open the game, tap Top Cats, then Friends, then "I have a code", and type ${g}\nhttps://canaroo.github.io/chonkdoku/`; if (navigator.share) return navigator.share({ text }).catch(() => {}); try { await navigator.clipboard.writeText(text); toast('Invite copied. Paste it in a message.'); } catch { toast(`Tell your friends the code: ${g}`); } };
  $('#lv').onclick = () => modal(`<div class="face">${face(myCat(), { sleep: 1 })}</div><h2>Leave this group?</h2><p>Your name, cat and scores come off its board. Your own game stays just as it is.</p><button class="big moon" data-a="n">Stay</button><button class="big quiet" data-a="y">Leave</button>`, { n: shut, y: () => { Online.leave(me()); go('scores', 'friends'); } });
  Online.load().then(({ list, old }) => {
    if (!here()) return; const i = list.findIndex(x => x.me), up = list[i - 1];
    $('#fs').textContent = old ? 'No internet right now. This is the board from last time.' : list.length < 2 ? 'Just you so far. Tap Invite to share the code.' : i < 0 ? 'Tap a cat to see its card.' : up ? `You're #${i + 1}. ${(up.pts - list[i].pts).toLocaleString()} more points to catch ${up.name}.` : 'You\'re #1! Tap a cat to see its card.';
    $('.frl').innerHTML = list.map((x, j) => `<button class="rw ${x.me ? 'me' : ''} ${j < 3 ? 'm' + (j + 1) : ''}" data-j="${j}" aria-label="${esc(x.name)}'s card"><b class="no">${j + 1}</b><span class="av">${face(x.cat, { s: 1 })}</span><span class="nm">${esc(x.name)}<small>${x.me ? 'You' : x.pet ? 'and ' + x.pet.name : 'Player'}</small></span><b class="pt">${x.pts.toLocaleString()}</b></button>`).join('');
    $$('.frl .rw').forEach(b => b.onclick = () => { const x = list[b.dataset.j]; if (x.me && S.pet) return go('me', 'card'); modal(`${cardHTML({ cat: typeof x.cat === 'string' ? CAT[x.cat] : x.cat, owner: x.name, day: x.pet?.day, bits: x.pet?.bits || [0, 0, 0], stars: x.stars, rank: +b.dataset.j + 1, cats: x.cats, rooms: x.rooms, closet: x.closet })}<button class="big moon" data-a="x">Done</button>`, { x: shut }); $('.card', over).classList.add('paper'); Sound.meow(.9); });
  }).catch(() => { if (here()) $('#fs').textContent = 'Can\'t reach the board. Check your internet, then tap Friends again.'; });
  $('[data-st=friends]').onclick = () => { Sound.tap(); go('scores', 'friends'); };
}
function joinAsk() {
  modal(`<h2>Type the group's code</h2><input id="gc" maxlength="8" placeholder="ABC 234" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" aria-label="Group code"><p id="ne" role="alert"></p><button class="big" data-a="ok">Join</button><button class="plain" data-a="x">Never mind</button>`, { x: shut, ok: async b => {
    if (b.disabled) return; b.disabled = true; $('#ne').textContent = 'One moment...'; const v = $('#gc').value;
    try { await Online.join(v); if (!b.isConnected) return; shut(); go('scores', 'friends'); Sound.yay(5); rain(40); } catch (e) { if (!b.isConnected) return; b.disabled = false; $('#ne').textContent = e.message === 'none' ? 'No group has that code. Check it and try again.' : 'That didn\'t work. Check your internet and try again.'; Sound.oops(); }
  } });
  $('#gc').onkeydown = e => { if (e.key === 'Enter') $('[data-a=ok]', over).click(); }; $('#gc').focus();
}
