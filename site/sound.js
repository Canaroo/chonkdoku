// Recorded sounds and music come from assets/audio (all CC0, see SOURCES.md there). The squishes and plucks are made on the fly.
// Every recording has a stand-in made here, so a missing file is never silence or an error.
// Musical notes are soft plucks, moved into the key of whatever music is playing.
const Sound = (() => {
  let ac, sfx, mus, room, hiss, purrNode, lastPaw = -1, flip = 0;
  const on = () => ac && S.set.snd, rnd = (a, b) => a + Math.random() * (b - a), hz = m => 440 * 2 ** ((m - 69) / 12);
  const pick = a => a[Math.random() * a.length | 0];
  const P = [67, 69, 71, 74, 76], note = i => P[(i % 5 + 5) % 5] + 12 * Math.floor(i / 5) + key; // G major pentatonic, as MIDI, plus the shift into the music's key
  let key = 0, duck, cur;
  // ---------- recordings ----------
  const FILES = { tap: 'tap.wav', undo: 'undo.wav', hint: 'hint.wav', switch: 'switch.wav', boop: 'boop.wav', drop: 'drop.wav', mew1: 'mew-soft.mp3', mew2: 'mew-purr.mp3', mew3: 'mew-short.mp3', purr: 'purr.mp3', win: 'win.mp3', title: 'music-title.mp3', chill: 'music-chill.mp3', caffe: 'music-cat-caffe.mp3' };
  const LOOP = { title: 60.6316, chill: 116.4779, caffe: 126.6749 }, PAD = .1; // seconds of music; the files repeat a little at both ends so the loop has no gap
  const buf = {}, raw = {}, dead = {};
  const fetchRaw = n => raw[n] || (raw[n] = fetch('assets/audio/' + FILES[n]).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }));
  const get = n => fetchRaw(n).then(a => new Promise((ok, no) => ac.decodeAudioData(a.slice(0), ok, no))).then(b => { buf[n] = b; }).catch(() => { dead[n] = 1; delete raw[n]; });
  // play a recording; false if we don't have it, so the caller can use its stand-in
  function play(n, { rate = 1, v = 1, t = 0, loop } = {}) {
    if (!buf[n]) return false; const b = ac.createBufferSource(), g = ac.createGain(); b.buffer = buf[n]; b.playbackRate.value = rate; b.loop = !!loop; g.gain.value = v; b.connect(g); g.connect(sfx); b.start(T(t)); b._g = g; return b;
  }
  const T = (t = 0) => ac.currentTime + t, wob = () => rnd(.93, 1.07);
  function wake() {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A();
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .15; const out = ac.createGain(); out.gain.value = .85; lim.connect(out); out.connect(ac.destination);
      const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
      sfx = gain(1.7, lim); duck = gain(1, lim); mus = gain(.0001, duck);
      const n = ac.sampleRate, b = ac.createBuffer(1, n * 2, n), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; hiss = b;
      const ir = ac.createBuffer(2, n * 1.4, n); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3; }
      const v = ac.createConvolver(); v.buffer = ir; v.connect(lim); room = gain(.16, v);
      Object.keys(FILES).filter(n => !LOOP[n]).forEach(get);
      setInterval(tick, 200);
    }
    if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
  }
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); });
  const env = (g, s, a, v, d) => { g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + a); g.gain.exponentialRampToValueAtTime(.0001, s + d); };
  // a breath of filtered noise that slides from f1 to f2
  function rub(s, d, v, f1, f2, q = .9, type = 'bandpass', to = sfx, a = .008) {
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = hiss; n.playbackRate.value = rnd(.8, 1.2);
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f1, s); f.frequency.exponentialRampToValueAtTime(f2, s + d); env(g, s, a, v * (to === sfx ? 2.6 : 1), d);
    n.connect(f); f.connect(g); g.connect(to); n.start(s, rnd(0, 1.5), d + .05);
  }
  function thump(s, f1, f2, d, v, to = sfx) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f1, s); o.frequency.exponentialRampToValueAtTime(f2, s + d); env(g, s, .004, v, d); o.connect(g); g.connect(to); o.start(s); o.stop(s + d + .02); }
  // press in, then a wet little release
  function squish(s, v = 1, size = 1) { const k = 1 / size; rub(s, .085 * size, .5 * v, 900 * k * rnd(.85, 1.15), 230 * k, 1.1); rub(s + .055 * size, .1 * size, .42 * v, 260 * k, 820 * k * rnd(.85, 1.2), 3.2); thump(s, 135 * k, 62 * k, .07 * size, .22 * v); }
  // kalimba-like pluck
  function pluck(m, s, v, to = sfx, d = .9) { const f = hz(m); for (const [k, a, l] of [[1, 1, d], [2.01, .16, d * .4], [5.4, .07, .05]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * k; env(g, s, .006, v * a, l); o.connect(g); g.connect(to); g.connect(room); o.start(s); o.stop(s + l + .02); } }

  // ---------- music: slow, warm, and never quite the same twice ----------
  const G = [43, [55, 59, 62, 66]], Em = [40, [55, 59, 62, 64]], C = [48, [55, 59, 60, 64]], D = [38, [54, 57, 59, 62]], Am = [45, [55, 57, 60, 64]], Bm = [47, [54, 57, 59, 62]];
  // bpm, chords, how busy the tune is, drums, octave of the tune
  const MOOD = { home: [70, [C, D, G, Em], .42, 1, 0], fort: [76, [G, Em, C, D], .45, 1, 0], bakery: [86, [G, C, Am, D], .52, 1, 0], market: [94, [C, G, Am, D], .55, 1, 1], roofs: [60, [Em, C, G, D], .3, 0, 1], tower: [66, [Em, Bm, C, D], .4, 1, 0], room: [64, [G, C, Em, C], .36, 0, 0] };
  let mood = 'home', at = 0, bar = 0, tune = [];
  function motif(busy) { let i = 2 + Math.random() * 4 | 0; return [...Array(8)].map((_, k) => { if (Math.random() > (k % 2 ? busy * .7 : busy * 1.3)) return null; i = Math.max(0, Math.min(8, i + (Math.random() * 5 | 0) - 2)); return i; }); }
  function playBar(s) {
    const [bpm, chords, busy, drums, oct] = MOOD[mood], b = 60 / bpm, [bass, ch] = chords[bar % 4], sw = k => s + (k >> 1) * b + (k & 1) * b * .58;
    if (bar % 8 === 0) tune = [motif(busy), motif(busy)];
    ch.forEach((m, i) => { const o = ac.createOscillator(), h = ac.createOscillator(), hg = ac.createGain(), g = ac.createGain(), t = s + i * .018; o.frequency.value = hz(m); h.frequency.value = hz(m) * 2; hg.gain.value = .18; env(g, t, .05, .085, b * 3.9); o.connect(g); h.connect(hg); hg.connect(g); g.connect(mus); g.connect(room); o.start(t); h.start(t); o.stop(t + b * 4); h.stop(t + b * 4); });
    for (const [k, v] of [[0, .3], [5, .17]]) thump(sw(k), hz(bass) * 1.02, hz(bass), b * 1.5, v, mus);
    if (drums) { thump(s, 95, 45, .13, .3, mus); thump(s + 2 * b, 95, 45, .13, .22, mus); for (const k of [2, 6]) rub(sw(k), .16, .09, 1900, 1200, .6, 'bandpass', mus, .02); for (let k = 0; k < 8; k++) rub(sw(k), .045, k & 1 ? .022 : .035, 6500, 5200, .7, 'highpass', mus, .006); }
    // the tune: say it, say it again, answer, rest
    const line = [tune[0], tune[0], tune[1], tune[0]][bar % 4];
    if (line && !(bar % 8 === 7)) line.forEach((i, k) => { if (i != null && !(bar % 4 === 3 && k > 3)) pluck(note(i) + 12 * oct, sw(k) + rnd(0, .012), rnd(.1, .15), mus, 1.1); });
    bar++; return b * 4;
  }
  // ---------- which recording each place plays: track, speed, brightness (Hz), loudness, shift from G into its key ----------
  const TRACK = { home: ['title', 1, 6500, .62, 5], room: ['title', .944, 2600, .6, 4], fort: ['chill', 1, 9000, .8, -7], bakery: ['chill', .944, 4200, .85, -8], market: ['chill', 1.0595, 9000, .75, -6], roofs: ['caffe', .944, 2600, .85, 2], tower: ['caffe', 1, 8000, .8, 3] };
  let idle = 0, busy = '';
  function drop() { if (!cur) return; const c = cur, s = T(); cur = null; c.g.gain.cancelScheduledValues(s); c.g.gain.setTargetAtTime(.0001, s, .35); c.b.stop(s + 2.2); }
  function recorded() {
    const [n, rate, hz, v, k] = TRACK[mood];
    if (dead[n]) { drop(); key = 0; return false; }
    if (!buf[n]) { drop(); if (busy !== n) { busy = n; get(n).then(() => { busy = ''; }); } return true; }
    if (!cur || cur.n !== n) {
      drop(); const b = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), L = Math.min(LOOP[n], buf[n].duration - PAD); b.buffer = buf[n]; b.loop = true; b.loopStart = PAD; b.loopEnd = PAD + L; f.type = 'lowpass'; f.frequency.value = hz; b.playbackRate.value = rate; g.gain.value = .0001; g.gain.setTargetAtTime(v, T(.15), .7);
      b.connect(f); f.connect(g); g.connect(mus); b.start(T(.05), PAD); cur = { n, b, f, g, mood };
      for (const m in LOOP) if (m !== n) delete buf[m]; // only one decoded track in memory at a time
    } else if (cur.mood !== mood) { cur.mood = mood; const s = T(); cur.b.playbackRate.setTargetAtTime(rate, s, .4); cur.f.frequency.setTargetAtTime(hz, s, .5); cur.g.gain.setTargetAtTime(v, s, .5); }
    key = k;
    if (++idle === 40 && !navigator.connection?.saveData) Object.keys(LOOP).reduce((p, m) => p.then(() => fetchRaw(m)).catch(() => {}), Promise.resolve()); // fetch the rest quietly, for offline play
    return true;
  }
  function tick() {
    if (!ac || ac.state !== 'running') return;
    mus.gain.setTargetAtTime(S.set.mus ? .55 : .0001, ac.currentTime, S.set.mus ? .8 : .15);
    if (!S.set.mus) { at = 0; key = 0; drop(); return; }
    if (recorded()) { at = 0; return; }
    if (at < ac.currentTime) { at = ac.currentTime + .1; bar = 0; }
    while (at < ac.currentTime + .8) at += playBar(at);
  }

  return {
    wake, mood(m) { mood = m; },
    // an X: one soft squish for a tap, a shuffle of cloth while dragging
    paw(i = 0, drag) {
      if (!on()) return; const s = T(); if (s - lastPaw < .03) return; lastPaw = s;
      if (!drag) return squish(s, 1.5, rnd(.9, 1.1));
      flip = 1 - flip; rub(s, rnd(.065, .09), .5, flip ? 1050 : 560, flip ? 380 : 900, 1); thump(s, rnd(105, 125), 65, .045, .13);
    },
    unpaw() { if (on()) { rub(T(), .11, .34, 420, 1700, .8); } },
    tap() { if (on() && !play('tap', { rate: wob(), v: .5 })) squish(T(), .5, .8); },
    click(n) { if (on() && !play(n, { rate: wob(), v: n === 'hint' ? .3 : .45 })) squish(T(), .5, .8); },
    sweep() { if (on()) for (let i = 0; i < 9; i++) rub(T(i * .045), .1, .42 - i * .02, i & 1 ? 700 : 1500, i & 1 ? 1500 : 600, .7); },
// a heavy plop, a warm chime that climbs towards the last cat, and a contented mumble
    land(i, left = 3) {
      if (!on()) return; squish(T(), 1.15, 1.7); thump(T(), 120, 42, .24, .6); play('drop', { rate: .7 * wob(), v: .35 });
      const n = left === 0 ? 8 : left === 1 ? 7 : Math.min(i, 6); pluck(note(n), T(.07), .15); pluck(note(n + 2), T(.13), .08);
      if (!play('mew2', { rate: .84 + n * .035, v: .28, t: .16 })) thump(T(.2), 95, 70, .3, .12);
    },
    meow(p = 1, t = 0) {
      if (!on()) return; if (play(p < .9 ? 'mew1' : p > 1.25 ? 'mew3' : pick(['mew1', 'mew3']), { rate: Math.max(.72, Math.min(1.45, .55 + p * .48)) * rnd(.96, 1.04), v: .5, t })) return;
      const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), s = T(t), b = 480 * p;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(b * .8, s); o.frequency.linearRampToValueAtTime(b * 1.25, s + .1); o.frequency.linearRampToValueAtTime(b * .75, s + .38);
      f.type = 'bandpass'; f.Q.value = 4; f.frequency.setValueAtTime(700, s); f.frequency.linearRampToValueAtTime(1900, s + .13); f.frequency.linearRampToValueAtTime(600, s + .38);
      env(g, s, .06, .3, .42); o.connect(f); f.connect(g); g.connect(sfx); g.connect(room); o.start(s); o.stop(s + .45);
    },
oops() {
      if (!on()) return; if (play('boop', { rate: .82, v: .75 })) { play('boop', { rate: .62, v: .55, t: .14 }); squish(T(.05), .6, 1.6); }
      else { squish(T(), 1.1, 1.8); rub(T(.12), .42, .4, 700, 130, 1.6); thump(T(.12), 170, 55, .4, .35); }
      this.meow(.62, .34);
    },
    puff() { if (on()) rub(T(), .55, .3, 380, 2400, .6, 'bandpass', sfx, .12); },
    yay(n = 1) { if (!on()) return; const k = Math.min(n, 5); for (let i = 0; i < Math.min(2 + (k >> 1), 4); i++) pluck(note(k + 1 + i * 2), T(i * .075), .12, sfx, .7); if (n > 2) rub(T(), .35, .1, 2200, 6500, .8, 'bandpass', sfx, .1); if (n > 4) this.meow(1.3, .22); },
    swish() { if (on()) { rub(T(), .26, .32, 600, 2600, .7, 'bandpass', sfx, .07); pluck(note(8), T(.16), .06, sfx, .5); pluck(note(10), T(.22), .05, sfx, .5); } },
    stamp(i) { if (on()) { squish(T(), 1.1, 1.4); thump(T(), 140, 55, .16, .5); pluck(note(5 + i * 2), T(.03), .18, sfx, 1.2); } },
    coin(i = 0) { if (on()) pluck(note(5 + i), T(), .2); },
    knock(i) { if (on()) { rub(T(), .06, .7, 700, 260, 1.5); thump(T(), 150 + i * 20, 80, .1, .5); } },
    // a little fanfare, then the cat choir
    win() {
      if (!on()) return;
      if (play('win', { v: .8 })) { const g = duck.gain, s = T(); g.cancelScheduledValues(s); g.setTargetAtTime(.12, s, .06); g.setTargetAtTime(1, s + 4.6, .7); } // the music steps aside for the jingle
      else { [0, 2, 4, 5, 7, 9].forEach((n, i) => pluck(note(n), T(i * .09), .2)); [0, 2, 3, 5].forEach(n => pluck(note(n), T(.62), .14, sfx, 2)); }
      thump(T(.62), 110, 45, .25, .5);
      [[.75, .82], [.95, .98], [1.13, 1.1], [1.34, 1.34], [1, 1.36], [1.13, 1.38]].forEach(([p, t]) => this.meow(p, t));
    },
    purr(go) {
      if (!ac) return;
      if (go && on() && !purrNode) { const p = play('purr', { v: .55, loop: true }); if (p) { purrNode = [p]; return; } const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 52; l.frequency.value = 23; lg.gain.value = .12; g.gain.value = .14; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320; l.connect(lg); lg.connect(g.gain); o.connect(f); f.connect(g); g.connect(sfx); o.start(); l.start(); purrNode = [o, l]; }
      if (!go && purrNode) { purrNode.forEach(n => n.stop()); purrNode = null; }
    },
    get _state() { return { mood, key, playing: cur?.n || null, made: at > 0, ready: Object.keys(buf), dead: Object.keys(dead), ctx: ac?.state }; },
    _bars(n) { mus.gain.value = .42; let s = .05; while (n--) s += playBar(s); return s; }, // for the sound check
  };
})();
