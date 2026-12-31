// Puzzle rules, a solver that reasons like a person, and the level generator. No DOM in here.
// Puzzle: {n, reg:[region per cell], sol:[column per row], giv:[cells], hot:[cells], cr:{cell:count}, fog:[cells]}
(function (root) {
  const cache = {};
  function geo(n) {
    if (cache[n]) return cache[n];
    const nb = [], N = n * n;
    for (let c = 0; c < N; c++) {
      const r = c / n | 0, k = c % n, a = [];
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++)
        if ((i || j) && r + i >= 0 && r + i < n && k + j >= 0 && k + j < n) a.push((r + i) * n + k + j);
      nb.push(a);
    }
    const rows = [], cols = [];
    for (let i = 0; i < n; i++) {
      rows.push([...Array(n)].map((_, j) => i * n + j));
      cols.push([...Array(n)].map((_, j) => j * n + i));
    }
    return cache[n] = { nb, rows, cols, N };
  }
  function start(p, cats) {
    const g = geo(p.n), s = { p, g, cand: new Uint8Array(g.N).fill(1), cats: [], fog: new Uint8Array(g.N) };
    for (const c of p.fog || []) s.fog[c] = 1;
    for (const c of p.hot || []) s.cand[c] = 0;
    for (const c in p.cr || {}) s.cand[c] = 0;
    for (const c of cats || p.giv || []) put(s, c);
    return s;
  }
  function put(s, c) {
    s.cats.push(c); s.cand[c] = 0; s.fog[c] = 0;
    for (const d of s.g.nb[c]) s.fog[d] = 0;
  }
  // Would a cat on a stop a cat on b? (only using what the player can see)
  function clash(s, a, b) {
    const n = s.p.n;
    return (a / n | 0) === (b / n | 0) || a % n === b % n || s.g.nb[a].includes(b) ||
      (!s.fog[a] && !s.fog[b] && s.p.reg[a] === s.p.reg[b]);
  }
  function units(s) {
    const { p, g, cand, fog, cats } = s, n = p.n, out = [];
    const rd = new Set(), cd = new Set(), gd = new Set();
    for (const c of cats) { rd.add(c / n | 0); cd.add(c % n); gd.add(p.reg[c]); }
    const regs = Array.from({ length: n }, () => []);
    for (let c = 0; c < g.N; c++) if (cand[c]) { if (fog[c]) regs.forEach(a => a.push(c)); else regs[p.reg[c]].push(c); }
    for (let i = 0; i < n; i++) if (!gd.has(i)) out.push({ k: 'reg', i, cells: regs[i] });
    for (let i = 0; i < n; i++) if (!rd.has(i)) out.push({ k: 'row', i, cells: g.rows[i].filter(c => cand[c]) });
    for (let i = 0; i < n; i++) if (!cd.has(i)) out.push({ k: 'col', i, cells: g.cols[i].filter(c => cand[c]) });
    return out;
  }
  function combos(a, k, f, from = 0, cur = []) {
    if (cur.length === k) return f(cur);
    for (let i = from; i < a.length; i++) { const r = combos(a, k, f, i + 1, [...cur, a[i]]); if (r) return r; }
  }
  // The next deduction, easiest first. {t:name, lv:1-5, kill:[cells]} or {t, lv, place:cell}
  function next(s, max = 5) {
    const { p, g, cand, fog } = s, n = p.n;
    for (const c of s.cats) {
      const kill = [];
      for (let d = 0; d < g.N; d++) if (cand[d] && clash(s, c, d)) kill.push(d);
      if (kill.length) return { t: 'clear', lv: 1, cat: c, why: [c], kill };
    }
    const needy = [];
    for (const key in p.cr || {}) {
      const c = +key, near = g.nb[c].filter(d => cand[d]), left = p.cr[c] - g.nb[c].filter(d => s.cats.includes(d)).length;
      if (!near.length) continue;
      if (left === 0) return { t: 'crate0', lv: 1, crate: c, why: [c], kill: near };
      if (near.length === left) return { t: 'crateAll', lv: 1, crate: c, why: [c], place: near[0] };
      needy.push({ k: 'crate', i: c, cells: near });
    }
    const us = units(s);
    for (const u of us) if (u.cells.length === 1) return { t: 'single', lv: 1, u, why: u.cells, place: u.cells[0] };
    if (max < 2) return null;
    const line = { row: c => c / n | 0, col: c => c % n };
    for (const u of us) {
      if (!u.cells.length) continue;
      if (u.k === 'reg') {
        for (const k of ['row', 'col']) {
          const l = line[k](u.cells[0]);
          if (!u.cells.every(c => line[k](c) === l)) continue;
          const kill = (k === 'row' ? g.rows : g.cols)[l].filter(c => cand[c] && !u.cells.includes(c));
          if (kill.length) return { t: 'squeeze', lv: 2, u, to: { k, i: l }, why: u.cells, kill };
        }
      } else {
        const r = p.reg[u.cells[0]];
        if (!u.cells.every(c => !fog[c] && p.reg[c] === r)) continue;
        const kill = [];
        for (let c = 0; c < g.N; c++) if (cand[c] && !fog[c] && p.reg[c] === r && !u.cells.includes(c)) kill.push(c);
        if (kill.length) return { t: 'squeeze', lv: 2, u, to: { k: 'reg', i: r }, why: u.cells, kill };
      }
    }
    if (max < 3) return null;
    for (const u of [...us, ...needy].sort((a, b) => a.cells.length - b.cells.length)) {
      if (!u.cells.length || u.cells.length > 6) continue;
      const kill = [];
      for (let c = 0; c < g.N; c++) if (cand[c] && !u.cells.includes(c) && u.cells.every(d => clash(s, c, d))) kill.push(c);
      if (kill.length) return { t: 'shadow', lv: 3, u, why: u.cells, kill };
    }
    for (let k = 2; k <= 3 && max >= k + 2; k++) {
      const regs = us.filter(u => u.k === 'reg' && u.cells.length);
      for (const w of ['row', 'col']) {
        const lines = us.filter(u => u.k === w && u.cells.length), L = line[w];
        let r = combos(regs, k, set => {
          const ls = new Set(set.flatMap(u => u.cells.map(L)));
          if (ls.size !== k) return;
          const why = [...new Set(set.flatMap(u => u.cells))], kill = [];
          for (let c = 0; c < g.N; c++) if (cand[c] && ls.has(L(c)) && !why.includes(c)) kill.push(c);
          if (kill.length) return { t: 'twins', k, lv: k + 2, set, to: { k: w, ls: [...ls] }, why, kill };
        });
        if (r) return r;
        r = combos(lines, k, set => {
          const cells = set.flatMap(u => u.cells);
          if (cells.some(c => fog[c])) return;
          const rs = new Set(cells.map(c => p.reg[c]));
          if (rs.size !== k) return;
          const kill = [];
          for (let c = 0; c < g.N; c++) if (cand[c] && !fog[c] && rs.has(p.reg[c]) && !cells.includes(c)) kill.push(c);
          if (kill.length) return { t: 'twins', k, lv: k + 2, set, to: { k: 'reg', ls: [...rs] }, why: cells, kill };
        });
        if (r) return r;
      }
    }
    return null;
  }
  function apply(s, st) { if (st.place != null) put(s, st.place); else for (const c of st.kill) s.cand[c] = 0; }
  function run(p, max = 5) {
    const s = start(p); let top = 0, steps = 0, hard = 0, st;
    while (s.cats.length < p.n && (st = next(s, max))) { apply(s, st); steps++; top = Math.max(top, st.lv); if (st.lv > 1) hard++; }
    let left = 0; for (const c of s.cand) left += c;
    return { ok: s.cats.length === p.n, left: left + (p.n - s.cats.length) * 3, top, steps, hard };
  }
  // Next useful hint given placed cats and the player's own marks.
  function hint(p, cats, marks) {
    const s = start(p, cats); let st;
    while ((st = next(s))) {
      if (st.place != null) return st;
      const fresh = st.kill.filter(c => !marks.has(c));
      if (fresh.length) return { ...st, kill: fresh };
      apply(s, st);
    }
    return null;
  }
  // Why is this spot wrong?
  function why(p, cats, cell) {
    const n = p.n, s = start(p, cats);
    for (const c of cats) if (clash(s, c, cell) || p.reg[c] === p.reg[cell]) {
      const t = s.g.nb[c].includes(cell) ? 'touch' : (c / n | 0) === (cell / n | 0) ? 'row' : c % n === cell % n ? 'col' : 'reg';
      return { t, cat: c, why: [c] };
    }
    put(s, cell);
    for (let i = 0; i < 60; i++) {
      for (const k in p.cr || {}) {
        const near = s.g.nb[k], has = near.filter(d => s.cats.includes(d)).length;
        if (has > p.cr[k] || has + near.filter(d => s.cand[d]).length < p.cr[k]) return { t: 'crate', why: [+k], n: p.cr[k] };
      }
      const u = units(s).find(u => !u.cells.length);
      if (u && !next(s, 0)?.cat) return { t: 'empty', u, deep: i > 3 };
      const st = next(s); if (!st) break; apply(s, st);
    }
    return { t: 'later' };
  }
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function connected(g, reg, r, without) {
    const cells = []; for (let c = 0; c < g.N; c++) if (reg[c] === r && c !== without) cells.push(c);
    if (!cells.length) return false;
    const seen = new Set([cells[0]]), q = [cells[0]];
    while (q.length) for (const d of ortho(g, q.pop())) if (reg[d] === r && d !== without && !seen.has(d)) { seen.add(d); q.push(d); }
    return seen.size === cells.length;
  }
  function ortho(g, c) { const n = Math.sqrt(g.N); return g.nb[c].filter(d => Math.abs(d - c) === 1 || Math.abs(d - c) === n); }
  // o: {n, max, need, giv, hot, cr, fog, tiny, twist:true if the twist must matter, tries, ms}
  function gen(R, o) {
    const n = o.n, g = geo(n), pick = a => a[R() * a.length | 0], t0 = Date.now();
    for (let tries = 0; tries < (o.tries || 1e9); tries++) {
      if (o.ms && Date.now() - t0 > o.ms) return null;
      const sol = [], free = new Set([...Array(n).keys()]);
      const dfs = r => { if (r === n) return true; for (const c of [...free].sort(() => R() - .5)) if (!r || Math.abs(c - sol[r - 1]) > 1) { sol[r] = c; free.delete(c); if (dfs(r + 1)) return true; free.add(c); } return false; };
      dfs(0);
      const cats = sol.map((c, r) => r * n + c), reg = Array(g.N).fill(-1);
      cats.forEach((c, i) => reg[c] = i);
      const w = cats.map(() => .15 + R());
      for (let left = g.N - n; left;) {
        const i = pick([...Array(n).keys()]); if (R() > w[i]) { if (R() < .97) continue; }
        const e = []; for (let c = 0; c < g.N; c++) if (reg[c] === i) for (const d of ortho(g, c)) if (reg[d] < 0) e.push(d);
        if (e.length) { reg[pick(e)] = i; left--; }
      }
      const blank = [...Array(g.N).keys()].filter(c => !cats.includes(c)).sort(() => R() - .5);
      const p = { n, reg, sol, giv: [], hot: [], cr: {}, fog: [] };
      if (o.giv) p.giv = [...cats].sort(() => R() - .5).slice(0, o.giv);
      if (o.hot) p.hot = blank.splice(0, o.hot);
      for (let i = 0; i < (o.cr || 0); i++) { const c = blank.splice(0, 1)[0]; p.cr[c] = g.nb[c].filter(d => cats.includes(d)).length; }
      let cur = run(p, o.max);
      for (let it = 0; it < n * n * 6 && !cur.ok; it++) {
        const c = pick(blank), b = [...new Set(ortho(g, c).map(d => reg[d]).filter(r => r !== reg[c]))];
        if (!b.length) continue;
        const old = reg[c]; if (!connected(g, reg, old, c)) continue;
        reg[c] = pick(b);
        const nx = run(p, o.max);
        if (nx.ok || nx.left <= cur.left) cur = nx; else reg[c] = old;
      }
      if (!cur.ok || cur.top < (o.need || 1) || cur.hard < (o.hard || 0)) continue;
      const size = Array(n).fill(0); reg.forEach(r => size[r]++);
      if (size.filter(x => x === 1).length > (o.tiny ?? 1)) continue;
      if (o.twist && (o.cr && run({ ...p, cr: {}, hot: [...p.hot, ...Object.keys(p.cr).map(Number)] }, o.max).ok)) continue;
      if (o.twist && o.giv && run({ ...p, giv: [] }, o.max).ok) continue;
      if (o.fog) {
        // add fog one tile at a time, keeping only the tiles that leave the puzzle solvable
        const spots = [...Array(g.N).keys()].filter(c => !p.hot.includes(c) && !(c in p.cr) && !p.giv.some(d => d === c || g.nb[d].includes(c))).sort(() => R() - .5);
        for (const c of spots) { if (p.fog.length === o.fog) break; p.fog.push(c); const nx = run(p, o.max); if (nx.ok) cur = nx; else p.fog.pop(); }
        if (p.fog.length < o.fog * .8 || cur.top < (o.need || 1)) continue;
      }
      // shuffle rug colours so they don't follow the rows
      const perm = [...Array(n).keys()].sort(() => R() - .5);
      p.reg = reg.map(r => perm[r]); p.info = cur;
      return p;
    }
  }
  const pack = p => [p.n, p.reg.join(''), p.sol.join(''), p.giv, p.hot, p.cr, p.fog];
  const open = a => ({ n: a[0], reg: [...a[1]].map(Number), sol: [...a[2]].map(Number), giv: a[3], hot: a[4], cr: a[5], fog: a[6] });
  const api = { geo, start, next, apply, run, hint, why, rng, gen, pack, open, clash };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(this);
