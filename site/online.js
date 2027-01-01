// The public scoreboard. Anyone can look; a player's own score only goes up after they say yes.
// Plain requests to Firebase, no library. The key below only says which project to talk to; database.rules.json decides who may do what.
const Online = (() => {
  const KEY = 'AIzaSyC4PEuAloyIrqWDhJiQSM9LgdPAdhhmJ9Y', DB = 'https://chonkdoku-default-rtdb.firebaseio.com', MINE = 'chonkdoku-online', LAST = 'chonkdoku-board', TOP = 50;
  // what this device remembers: r = the key that signs it in again (no name or email), u = its number, gone = entries still to be taken down
  const dev = () => { const o = read(MINE); return { r: typeof o?.r === 'string' ? o.r : '', u: typeof o?.u === 'string' ? o.u : '', gone: Array.isArray(o?.gone) ? o.gone.filter(x => typeof x === 'string') : [] }; };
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
  const at = async (path, o) => { const a = await signIn(); try { return await ask(`${DB}/board/${path}.json?auth=${a.t}`, o); } catch (e) { if (e.code === 401) auth = null; throw e; } };
  const seat = (p, a) => `${a.u}-${p.id || '0'}`;

  // ---------- going out: only what the card and the board show ----------
  const entry = () => { const l = sum(S.stars), d = sum(S.daily), w = S.napw || 0; return { n: me().name.slice(0, 12) || 'Player', p: (l + d) * 100 + w * 50, l, d, w, m: CATS.filter(c => !c.at).length + S.met.length, r: 1 + S.doors.length, f: me().cat, c: S.closet.join(), k: S.pet ? JSON.stringify(S.pet) : '' }; };
  async function push(now) {
    const p = me(); if (!p.pub && !dev().gone.length || !now && Date.now() < wait) return;
    try {
      const a = await signIn();
      for (const m of dev().gone) { if (m.startsWith(a.u + '-')) await at(m, { method: 'DELETE' }); write(MINE, { ...dev(), gone: dev().gone.filter(x => x !== m) }); }
      if (!p.pub || p !== me()) return; const e = entry(), k = seat(p, a), txt = JSON.stringify(e); if (sent[k] === txt) return;
      await at(k, { method: 'PUT', body: JSON.stringify({ ...e, t: { '.sv': 'timestamp' } }) }); sent[k] = txt;
    } catch (e) { wait = Date.now() + 6e4; if (now) throw e; }
  }
  const nudge = () => { if (!me().pub && !dev().gone.length) return; clearTimeout(timer); timer = setTimeout(() => push(), 1500); };

  // ---------- coming in: other people's data, so nothing is believed until it has been checked ----------
  const num = (x, max) => Number.isFinite(x) ? Math.max(0, Math.min(max, Math.floor(x))) : 0;
  function clean(o, k) {
    if (!o || typeof o !== 'object' || typeof o.n !== 'string' || !o.n.trim()) return null; let pet = null; const closet = [...new Set(String(o.c || '').split(','))].filter(i => Object.hasOwn(WEARS, i));
    try { pet = cleanPet(JSON.parse(o.k), closet, ROOMS.map(m => m.id)); } catch {}
    const l = num(o.l, ALL * 3), d = num(o.d, 1e5), w = num(o.w, 1e5), id = typeof o.f === 'string' && o.f !== 'me' && Object.hasOwn(CAT, o.f) ? o.f : 'biscuit';
    return { k, name: o.n.trim().slice(0, 12), stars: l + d, pts: (l + d) * 100 + w * 50, pet, cat: pet ? { id: 'pet', name: pet.name, pet } : id, cats: num(o.m, CATS.length), rooms: Math.max(1, num(o.r, ROOMS.length)), closet };
  }
  let last; const seen = () => { if (last === undefined) { const o = read(LAST); last = o && typeof o === 'object' ? o : null; } return last; };
  // The scores as last seen. Players on this device are left out: the game adds them itself, always up to date.
  const others = () => { const { u } = dev(); return Object.entries(seen() || {}).filter(([k]) => !u || !k.startsWith(u + '-')).map(([k, v]) => clean(v, k)).filter(Boolean); };
  async function look() { // fetch the top scores; says whether anything changed
    await push(true).catch(() => {}); const o = await ask(`${DB}/board.json?orderBy=%22p%22&limitToLast=${TOP}`) || {}, was = JSON.stringify(seen()); last = o; write(LAST, o); return JSON.stringify(o) !== was;
  }
  async function join() { const p = me(); p.pub = 1; try { await push(true); saveWho(); } catch (e) { delete p.pub; throw e; } }
  // Leaving works without internet too: the entry is taken down the next time there is some.
  function leave(p) { if (!p.pub) return; const { u } = dev(); delete p.pub; saveWho(); if (u) { const k = seat(p, { u }); delete sent[k]; write(MINE, { ...dev(), gone: [...dev().gone, k] }); } wait = 0; push(); }
  return { TOP, others, look, join, leave, nudge, known: () => !!seen() };
})();

// The one question before anything goes online.
function joinAsk() {
  const done = () => { S.seen.pub = 1; save(); };
  modal(`<div class="face">${face(myCat())}</div><h2>Join the scoreboard?</h2><p>Everyone who plays Chonkdoku will see your nickname, <b>${esc(me().name)}</b>, with your cat and your scores.</p><p class="sud">Use a nickname, not your full name.</p><p id="ne" role="alert"></p><button class="big" data-a="ok">Join</button><button class="big quiet" data-a="x">Not now</button><button class="plain" data-a="nm">Change my nickname</button>`, { x: () => { done(); shut(); }, nm: () => naming(P.now), ok: async b => {
    if (b.disabled) return; b.disabled = true; b.textContent = 'One moment...';
    try { await Online.join(); done(); if (!b.isConnected) return; go('scores'); Sound.yay(5); rain(40); } catch { if (!b.isConnected) return; b.disabled = false; b.textContent = 'Join'; $('#ne').textContent = 'That didn\'t work. Check your internet and try again.'; Sound.oops(); }
  } });
}
const leaveAsk = () => modal(`<div class="face">${face(myCat(), { sleep: 1 })}</div><h2>Leave the scoreboard?</h2><p>Your nickname, cat and scores come off it. Your game stays just as it is, and you can join again any time.</p><button class="big moon" data-a="n">Stay</button><button class="big quiet" data-a="y">Leave</button>`, { n: shut, y: () => { Online.leave(me()); go('scores'); } });
