// The My Cat pages: making a cat, its adoption card, its closet. Uses the helpers in game.js, which loads after this.
let draft = null, tryOn = null, catTab = 'card', slotTab = 'hat', lookTab = 'fur';
const longDay = d => { if (!d) return ''; const [y, m, n] = d.split('-').map(Number); return new Date(y, m - 1, n).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }); };

// ---------- the adoption card ----------
// Draws any cat's card from plain data, so an online scoreboard can use it for other players too.
function cardHTML(d) {
  const items = d.closet.map(i => WEARS[i]).filter(Boolean), worn = Object.values(d.cat.pet?.wear || {}), show = [...items].sort((a, b) => worn.includes(b.id) - worn.includes(a.id) || b.cost - a.cost), nm = d.cat.name;
  return `<div class="adopt"><p class="cert">Certificate of Adoption</p><div class="who3"><div class="frame">${catSVG(d.cat)}</div><div><h2${Math.max(...nm.split(' ').map(w => w.length)) > 7 ? ' class="long"' : ''}>${nm}</h2><p>belongs to<br><b>${esc(d.owner)}</b></p>${d.day ? `<p class="day">Adopted ${longDay(d.day)}</p>` : ''}</div></div>
    <dl>${BITS.map((b, i) => `<div><dt>${b[0]}</dt><dd>${b[1][d.bits[i]] || b[1][0]}</dd></div>`).join('')}</dl>
    <div class="facts"><div><b>${d.stars.toLocaleString()}</b>stars</div>${d.rank === '?' ? '' : `<div><b>#${d.rank}</b>Top Cats</div>`}${d.cats == null ? '' : `<div><b>${d.cats}/${CATS.length}</b>friends</div><div><b>${d.rooms}/${ROOMS.length}</b>rooms</div>`}</div>
    <div class="has">${show.length ? show.slice(0, show.length > 6 ? 5 : 6).map(w => `<span title="${w.name}">${wearSVG(w)}</span>`).join('') + (show.length > 6 ? `<span class="more">+${show.length - 5}</span>` : '') : `<i>No outfits yet</i>`}</div>
    <div class="stamp" aria-hidden="true">${pic('paw')}<b>Adopted</b></div></div>`;
}
// Everything a card needs, from a save. s = the save, p = the player it belongs to.
const cardOf = (s, p, rank) => ({ cat: s.pet ? { id: 'pet', name: s.pet.name, pet: s.pet } : CAT[p.cat], owner: p.name || 'You', day: s.pet?.day, bits: s.pet?.bits || [0, 0, 0], stars: sum(s.stars) + sum(s.daily), rank, cats: CATS.filter(c => !c.at).length + (s.met || []).length, rooms: 1 + (s.doors || []).length, closet: s.closet || [] });
function showCard(x, rank) { // from the Top Cats board
  if (x.me) return S.pet ? go('me') : go('me', 'adopt');
  const d = x.player ? cardOf(read(slot(x.player)) || fresh(), x.player, posn(rank)) : { cat: x.pet ? x.cat : CAT[x.cat], owner: x.name, day: x.pet?.day, bits: x.pet?.bits || [0, 0, 0], stars: x.stars, rank: posn(rank), cats: x.cats, rooms: x.rooms, closet: x.closet };
  modal(`${cardHTML(d)}<button class="big moon" data-a="x">Done</button>`, { x: shut }); $('.card', over).classList.add('paper'); Sound.meow(.9);
}

// ---------- treats ----------
function earn(back) {
  const r = (t, n) => `<div class="pay"><span>${t}</span>${treats(n)}</div>`;
  modal(`<h2>How to get treats</h2><p class="have">You have ${treats(S.treats)}</p><div class="pays">${r('Finish a level', '15 to 25')}${r('Treat jar: levels 5, 10, 15 and 20', '+' + PAY.jar)}${r('Finish a whole place', '+' + PAY.place)}${r('Daily puzzle', PAY.daily)}${r('Every 7 paw stamps', '+' + PAY.week)}${r('Nap Club puzzle', '10 to 15')}${r('A secret cat moves in', '+' + PRESENT)}</div><p style="font-size:15px">More stars, more treats. Beat your stars later and you get the rest.</p>
    <button class="big" data-a="x">Got it</button>${back ? '' : `<div class="two2"><button class="plain" data-a="c">${S.pet ? 'Go to the closet' : 'Make a cat'}</button><button class="plain" data-a="r">Go to the rooms</button></div>`}`, { x: back || shut, c: () => go('me', S.pet ? 'closet' : 'adopt'), r: () => go('room') });
}
// One question before any treats are spent. ok = what buying does.
function buyAsk(t, ok, back = shut) {
  const left = S.treats - t.cost;
  modal(`<div class="buyp">${t.pic}</div><h2>${t.name}</h2>${t.text ? `<p>${t.text}</p>` : ''}<p class="cost">${left >= 0 ? `Costs ${treats(t.cost)}` : `Costs ${treats(t.cost)}<br>You have ${treats(S.treats)}`}</p><p style="font-size:15px">${left >= 0 ? `You'll have ${left} left.` : `You need ${-left} more ${left === -1 ? 'treat' : 'treats'}.`}</p>${left >= 0 ? '<button class="big" data-a="y">Buy it</button><button class="big quiet" data-a="x">Not now</button>' : '<button class="big" data-a="e">How to get treats</button><button class="big quiet" data-a="x">OK</button>'}`, { x: back, e: () => earn(back), y: () => { shut(); S.treats -= t.cost; ok(); } });
  if (left < 0) Sound.oops(); else Sound.tap();
}

// ---------- the pages ----------
function myCatView(tab = catTab) {
  if (!S.pet) tab = 'adopt'; else if (tab === 'adopt') tab = 'card';
  const making = tab === 'adopt'; if (making) { draft ||= newPet(); lookTab = 'fur'; } else catTab = tab; tryOn = null;
  app.innerHTML = `<section class="page mep">${making ? '<div class="mh"><h1>Make your cat</h1></div>' : `<div class="mh"><div class="rtabs m3" role="tablist">${[['card', 'Card'], ['closet', 'Closet'], ['looks', 'Looks']].map(([k, t]) => `<button data-t="${k}" role="tab" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}">${t}</button>`).join('')}</div></div>`}<div class="mb"></div></section>`;
  $$('[data-t]').forEach(b => b.onclick = () => { if (b.dataset.t !== tab) { Sound.click('switch'); go('me', b.dataset.t); } });
  if (tab === 'card') return cardPage(); if (tab === 'closet') return closetPage(); looksPage(making);
}
function cardPage() {
  const b = $('.mb'), nm = S.pet.name, home = () => ROOMS.find(m => m.id === S.pet.home); b.classList.add('scroll');
  b.innerHTML = `${cardHTML(cardOf(S, me(), Online.known() ? posn(rankOf()) : '?'))}<div class="cbtn"><button class="big" id="dr2">Dress up</button><button class="big moon" id="hm2">Lives in the ${home().tab}</button></div><button class="plain" id="swp">Switch or add a player</button>`;
  $('#dr2').onclick = () => go('me', 'closet'); $('#swp').onclick = players; $('.frame').onpointerdown = () => poke($('.frame'), 'me');
  $('#hm2').onclick = () => {
    const open = ROOMS.filter(m => isOpen(m.id));
    modal(`<div class="face">${catSVG('me')}</div><h2>Where should ${nm} live?</h2><div class="homes">${open.map(m => `<button data-a="h" data-h="${m.id}" class="${m.id === S.pet.home ? 'on' : ''}">${m.tab}</button>`).join('')}</div><p style="font-size:15px">${open.length < ROOMS.length ? 'Open more rooms to get more choices.' : `${nm} never takes up a spot. The others can stay.`}</p><button class="big" data-a="v">Visit ${nm}</button><button class="big quiet" data-a="x">Done</button>`, { h: e => { S.pet.home = e.dataset.h; save(); Sound.land(4); $$('.homes button', over).forEach(q => q.classList.toggle('on', q === e)); }, x: () => go('me', 'card'), v: () => go('room', S.pet.home) });
  };
}
const putOn = (wear, w) => { const o = { ...wear, [w.slot]: w.id }; if (w.slot === 'top') delete o.neck; return o; }; // a hoodie comes with a clear view of its front; neck things can go back on over it
const petShown = () => { const p = draft || S.pet; return tryOn ? { ...p, wear: putOn(p.wear, WEARS[tryOn]) } : p; };
function stageHTML(extra = '') { return `<div class="podium"><div class="big2">${petSVG(petShown())}</div>${extra}</div>`; }
const redrawPet = hop => { const e = $('.big2'); e.innerHTML = petSVG(petShown()); if (hop) { e.classList.remove('poke'); void e.offsetWidth; e.classList.add('poke'); } };

function closetPage() {
  draft = null; const b = $('.mb');
  b.innerHTML = `${stageHTML(`<button class="purse tap" id="tr">${treats(S.treats)}</button><div class="try" role="status"></div>`)}<div class="tray"><div class="rtabs" role="tablist">${SLOTS.map(([k, t]) => `<button data-s="${k}" role="tab">${t}</button>`).join('')}</div><div class="wears"></div></div>`;
  $('.podium').classList.add('shopping'); $('#tr').onclick = () => earn(); $('.big2').onpointerdown = () => poke($('.big2'), 'me');
  const bar = () => {
    const w = tryOn && WEARS[tryOn], e = $('.try'); if (!w) { e.innerHTML = ''; return; }
    e.innerHTML = `<button class="big ${w.cost > S.treats ? 'quiet' : ''}" id="by">${w.cost > S.treats ? `${w.cost - S.treats} more needed` : `Buy for ${treats(w.cost)}`}</button><button class="big quiet" id="of" aria-label="Take it off">Take off</button>`;
    $('#of').onclick = () => { tryOn = null; Sound.unpaw(); redrawPet(); list(); };
    $('#by').onclick = () => { if (w.cost > S.treats) return earn(() => shut()); S.treats -= w.cost; S.closet.push(w.id); S.pet.wear = putOn(S.pet.wear, w); tryOn = null; save(); Sound.yay(5); buzz([15, 40, 15]); redrawPet(true); list(); $('#tr').innerHTML = treats(S.treats); const [x, y] = mid($('.big2')); shout(pick(['So stylish!', 'Purrfect fit!', 'Looking good!']), x, y - 40, 30); burst(x, y, 'star', 14); };
  };
  const list = () => {
    $$('[data-s]').forEach(e => { const on = e.dataset.s === slotTab; e.classList.toggle('on', on); e.setAttribute('aria-selected', on); });
    $('.wears').innerHTML = WEAR.filter(w => w.slot === slotTab).map(w => { const own = S.closet.includes(w.id), on = S.pet.wear[w.slot] === w.id && !tryOn; return `<button data-w="${w.id}" class="${on ? 'on' : own ? 'own' : ''} ${tryOn === w.id ? 'try1' : ''}" aria-pressed="${on || tryOn === w.id}"><span class="pic">${wearSVG(w)}</span>${w.name}${on ? '<small>Wearing</small>' : own ? '<small>Yours</small>' : treats(w.cost)}</button>`; }).join('');
    $$('[data-w]').forEach(e => e.onclick = () => {
      const w = WEARS[e.dataset.w], y = $('.wears').scrollTop, own = S.closet.includes(w.id);
      if (own) { const same = S.pet.wear[w.slot] === w.id && !tryOn; tryOn = null; if (same) delete S.pet.wear[w.slot]; else S.pet.wear = putOn(S.pet.wear, w); save(); same ? Sound.unpaw() : Sound.land(4); }
      else { tryOn = tryOn === w.id ? null : w.id; Sound.click('switch'); }
      buzz(8); redrawPet(true); list(); $('.wears').scrollTop = y;
    }); bar();
  };
  $$('[data-s]').forEach(e => e.onclick = () => { if (slotTab === e.dataset.s) return; slotTab = e.dataset.s; tryOn = null; Sound.click('switch'); redrawPet(); list(); $('.wears').scrollTop = 0; }); list();
}

function looksPage(making) {
  if (!making) draft = null; const p = making ? draft : S.pet, b = $('.mb'), steps = [['fur', 'Fur'], ['pat', 'Markings'], ['eye', 'Eyes'], ['about', 'About']], keepIt = () => { if (!making) save(); };
  b.innerHTML = `${stageHTML('<button class="purse tap dice" id="dc">Surprise me</button>')}<div class="tray"><div class="rtabs m4" role="tablist">${steps.map(([k, t]) => `<button data-s="${k}" role="tab">${t}</button>`).join('')}</div><div class="opts"></div>${making ? '<div class="nx"><button class="big" id="nx">Next</button></div>' : ''}</div>`;
  $('.big2').onpointerdown = () => poke($('.big2'), 'me');
  $('#dc').onclick = () => { const q = newPet(); Object.assign(p, { fur: q.fur, pat: q.pat, dk: q.dk, eye: q.eye }); if (making) p.bits = q.bits; keepIt(); Sound.yay(2); redrawPet(true); burst(...mid($('.big2')), 'star', 6); show(); };
  const dots = (t, on, a) => Object.entries(t).map(([k, c]) => `<button class="dye ${k === on ? 'on' : ''}" data-${a}="${k}" style="background-color:${c}" aria-label="${k}" aria-pressed="${k === on}"></button>`).join('');
  const show = () => {
    $$('[data-s]').forEach(e => { const on = e.dataset.s === lookTab; e.classList.toggle('on', on); e.setAttribute('aria-selected', on); });
    const o = $('.opts');
    o.innerHTML = lookTab === 'fur' ? `<div class="dyes">${dots(FURS, p.fur, 'f')}</div>`
      : lookTab === 'pat' ? `<div class="chips">${Object.entries(PATS).map(([k, t]) => `<button data-p="${k}" class="${k === p.pat ? 'on' : ''}" aria-pressed="${k === p.pat}">${t}</button>`).join('')}</div>${p.pat === 'plain' ? '' : `<h3>${p.pat === 'tux' ? 'Tail colour' : 'Markings colour'}</h3><div class="dyes">${dots(DYES, p.dk, 'k')}</div>`}`
      : lookTab === 'eye' ? `<div class="chips">${Object.entries(EYES).map(([k, t]) => `<button data-e="${k}" class="${k === p.eye ? 'on' : ''}" aria-pressed="${k === p.eye}">${t[0]}</button>`).join('')}</div>${Object.values(p.wear).some(w => WEARS[w].hides) ? '<p class="note">Hidden behind those shades!</p>' : ''}`
      : `<label class="fld"><span>Name</span><input id="nm" maxlength="12" placeholder="Name your cat" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${p.name}"></label><p id="ne" role="alert"></p><button class="plain idea" id="ni">Give me an idea</button>${BITS.map((q, i) => `<label class="fld"><span>${q[0]}</span><select data-b="${i}">${q[1].map((t, j) => `<option value="${j}" ${j === p.bits[i] ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`).join('')}`;
    const set = (a, key) => $$(`[data-${a}]`, o).forEach(e => e.onclick = () => { p[key] = e.dataset[a]; keepIt(); Sound.paw(3); buzz(8); const y = o.scrollTop; redrawPet(true); show(); o.scrollTop = y; });
    set('f', 'fur'); set('p', 'pat'); set('k', 'dk'); set('e', 'eye');
    if (lookTab === 'about') {
      const n = $('#nm'); n.oninput = () => { $('#ne').textContent = ''; const v = petName(n.value); if (making || v) { p.name = v; keepIt(); } }; n.onkeydown = e => { if (e.key === 'Enter') n.blur(); }; n.onblur = () => { n.value = p.name; };
      $('#ni').onclick = () => { let v; do v = anyOf(PETNAMES); while (v === p.name); p.name = n.value = v; $('#ne').textContent = ''; keepIt(); Sound.paw(4); }; $$('[data-b]', o).forEach(e => e.onchange = () => { p.bits[+e.dataset.b] = +e.value; keepIt(); });
    }
    if (making) $('#nx').textContent = lookTab === 'about' ? 'Adopt!' : 'Next';
  };
  $$('[data-s]').forEach(e => e.onclick = () => { lookTab = e.dataset.s; Sound.click('switch'); show(); $('.opts').scrollTop = 0; }); show();
  if (making) $('#nx').onclick = () => {
    const i = steps.findIndex(s => s[0] === lookTab); if (i < 3) { lookTab = steps[i + 1][0]; Sound.click('switch'); $('.opts').scrollTop = 0; return show(); }
    if (!p.name) { $('#ne').textContent = 'Every cat needs a name.'; $('#nm').focus(); return Sound.unpaw(); }
    S.pet = { ...p, day: today(), home: 'den', wear: { neck: 'collar' } }; if (!S.closet.includes('collar')) S.closet.push('collar'); const gift1 = S.seen.adopted ? 0 : 30; S.treats += gift1; S.seen.adopted = 1; draft = null; save();
    catTab = 'card'; go('me', 'card'); $('.adopt').classList.add('fresh'); Sound.win(); buzz([20, 60, 20, 60, 40]); rain(70); shout('It\'s official!', innerWidth / 2, innerHeight * .3, 38);
    later(() => { if (screen !== 'me' || over.innerHTML) return; modal(`<div class="face poke">${catSVG('me')}</div><h2>Welcome home, ${S.pet.name}!</h2><p>${S.pet.name} brought a bell collar${gift1 ? ` and ${gift1} treats to spend in the closet` : ''}.</p><p>Look for ${S.pet.name} in your rooms, and on every puzzle.</p><button class="big" data-a="p">Let's play!</button><button class="big moon" data-a="c">See the closet</button>`, { p: () => go('home'), c: () => go('me', 'closet') }); }, 2600);
  };
}

// Players from before: a thank-you for the levels they finished when treats were fewer, and an invitation to make a cat.
function invite(then) {
  if (!me().name) return; const n = S.seen.eco3 ? 0 : Object.keys(S.stars).filter(k => S.stars[k]).reduce((a, k) => a + 5 + (POS[k] % 5 === 4 ? PAY.jar : 0), 0) + [0, 1, 2, 3, 4].reduce((a, i) => a + (S.seen['b' + i] ? PAY.place : 0), 0);
  if (!S.seen.eco3) { S.seen.eco3 = 1; S.treats += n; save(); }
  if (S.pet || S.seen.invite) return n ? modal(`<h2>A present!</h2><p>Levels give more treats now, so here's the rest for the ones you've finished.</p><p class="have">${treats('+' + n)}</p><button class="big" data-a="x">Thank you!</button>`, { x: () => { shut(); then && then(); } }) : then && then();
  const asked = () => { S.seen.invite = 1; save(); };
  modal(`<div class="face poke">${petSVG(draft ||= newPet())}</div><h2>Make your own cat!</h2><p>Pick the fur, the eyes and the name. Then dress it up with hats, capes and more.</p>${n ? `<p class="have">A thank-you for playing: ${treats('+' + n)}</p>` : ''}<button class="big" data-a="m">Make my cat</button><button class="big quiet" data-a="x">Later</button>`, { m: () => { asked(); go('me', 'adopt'); }, x: () => { asked(); shut(); then && then(); } });
}
