// Every sound is made here on the fly: no audio files.
const Sound = (() => {
  let ac, out, purrNode; const on = () => S.set.snd;
  function wake() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  function tone(f, t = 0, d = .15, type = 'sine', v = .3, f2) {
    if (!ac || !on()) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d);
    g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.connect(g); g.connect(out); o.start(s); o.stop(s + d + .02);
  }
  const P = [0, 2, 4, 7, 9], note = i => 392 * 2 ** ((P[(i % 5 + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
  return {
    wake,
    paw(i = 0) { tone(note(i % 12), 0, .09, 'triangle', .16); },
    unpaw() { tone(300, 0, .07, 'triangle', .1, 220); },
    land(i) { tone(150, 0, .18, 'sine', .5, 60); tone(note(i), .06, .5, 'triangle', .26); tone(note(i) * 2, .06, .35, 'sine', .08); },
    meow(p = 1, t = 0) {
      if (!ac || !on()) return; const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), s = ac.currentTime + t, b = 480 * p;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(b * .8, s); o.frequency.linearRampToValueAtTime(b * 1.25, s + .1); o.frequency.linearRampToValueAtTime(b * .75, s + .38);
      f.type = 'bandpass'; f.Q.value = 4; f.frequency.setValueAtTime(700, s); f.frequency.linearRampToValueAtTime(1900, s + .13); f.frequency.linearRampToValueAtTime(600, s + .38);
      g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(.4, s + .06); g.gain.exponentialRampToValueAtTime(.0001, s + .42);
      o.connect(f); f.connect(g); g.connect(out); o.start(s); o.stop(s + .45);
    },
    oops() { tone(330, 0, .16, 'triangle', .28, 260); tone(247, .15, .3, 'triangle', .28, 170); },
    puff() { tone(900, 0, .25, 'sine', .08, 1500); },
    coin(i = 0) { tone(note(7 + i), 0, .16, 'square', .05); },
    knock(i) { tone(120 + i * 40, 0, .1, 'square', .14, 70); },
    win() { [0, 2, 4, 5, 7, 9, 10].forEach((n, i) => tone(note(n), i * .09, .5, 'triangle', .22)); [0, 2, 4].forEach(n => tone(note(n), .7, 1.2, 'sine', .14)); },
    purr(go) {
      if (!ac) return;
      if (go && on() && !purrNode) { const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 52; l.frequency.value = 23; lg.gain.value = .12; g.gain.value = .14; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320; l.connect(lg); lg.connect(g.gain); o.connect(f); f.connect(g); g.connect(out); o.start(); l.start(); purrNode = [o, l]; }
      if (!go && purrNode) { purrNode.forEach(n => n.stop()); purrNode = null; }
    },
  };
})();
