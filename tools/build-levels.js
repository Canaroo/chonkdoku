// node tools/build-levels.js  -> writes site/levels.js (add "more" to keep every board already there and only make the missing ones), every puzzle checked by the solver. Work is shared between processes.
const E = require('../site/engine.js'), fs = require('fs'), os = require('os'), { fork } = require('child_process');
const cr = (n, c, o) => ({ n, cr: c, twist: true, tiny: 0, ...o });
const LV = [
  // 1 Blanket Fort: starts at 7x7, for someone who already knows the rules
  {n:7,max:2,need:2,hard:2},{n:7,max:2,need:2,hard:3,tiny:0},{n:8,max:2,need:2,hard:3},{n:8,max:3,need:3,hard:4},{n:8,max:3,need:3,hard:5,tiny:0},{n:8,max:3,need:3,hard:6,tiny:0},{n:8,max:4,need:4,tiny:0},{n:8,max:4,need:4,hard:7,tiny:0},{n:9,max:4,need:3,hard:6},{n:9,max:4,need:4,hard:7,tiny:0},
  // 2 Midnight Bakery: sleepers and hot ovens
  {n:8,max:3,need:3,giv:1,hot:5},{n:8,max:3,need:3,hot:6,hard:4},{n:8,max:4,need:4,giv:1,hot:5},{n:8,max:4,need:4,hot:5,tiny:0},{n:8,max:5,need:5,hot:4,tiny:0},{n:9,max:4,need:3,giv:1,hot:7},{n:9,max:4,need:4,hot:7,hard:6},{n:9,max:4,need:4,giv:1,hot:6,hard:7},{n:9,max:5,need:4,hot:6,hard:8},{n:9,max:5,need:4,hot:6,hard:9,tiny:0},
  // 3 Fish Market: crates that count cats
  cr(7,5,{max:3,need:2}),cr(8,6,{max:3,need:3}),cr(8,6,{max:3,need:3,hard:5}),cr(8,5,{max:4,need:3,hard:5}),cr(8,5,{max:4,need:4}),cr(9,7,{max:4,need:3,hard:5}),cr(9,7,{max:4,need:4}),cr(9,6,{max:4,need:4,hard:7}),cr(9,6,{max:5,need:4,hot:4,hard:7}),cr(10,8,{max:5,need:4,hard:8}),
  // 4 Foggy Rooftops: rug colours hidden until a cat sits nearby
  {n:7,max:3,need:3,fog:10},{n:8,max:3,need:3,fog:14},{n:8,max:4,need:3,fog:18},{n:8,max:4,need:4,fog:18},{n:8,max:4,need:4,fog:20,hot:3},{n:9,max:4,need:3,fog:20,giv:1},{n:9,max:4,need:4,fog:22},{n:9,max:4,need:4,fog:20,cr:3},{n:9,max:5,need:4,fog:24,hard:7},{n:10,max:5,need:4,fog:24,giv:1},
  // 5 Moon Tower: everything at once, up to 10x10
  {n:9,max:5,need:5,tiny:0},{n:9,max:5,need:4,cr:4,hot:4,hard:8},{n:9,max:5,need:4,fog:18,cr:4,hard:7},{n:10,max:5,need:4,hot:6,giv:1,hard:8},{n:10,max:4,need:4,hard:8},{n:10,max:5,need:4,fog:22,cr:4,hard:8},{n:10,max:5,need:5,hard:8},{n:10,max:5,need:4,giv:1,cr:6,hard:9},{n:10,max:5,need:4,fog:20,hot:6,hard:9},{n:10,max:5,need:5,hard:10,fog:16,cr:4,hot:3}];
// Dailies get harder from Monday to Sunday
const W = [{n:8,max:3,need:2,hard:3},{n:8,max:3,need:3,hot:4,hard:4},{n:8,max:4,need:3,cr:5,hard:5},{n:8,max:4,need:4,fog:14},{n:9,max:4,need:3,hot:5,hard:6},{n:9,max:4,need:4,cr:5,hard:6},{n:10,max:4,need:4,giv:1,hot:5,hard:7}];
// Nap Club pool: the game turns and flips these, so each one gives eight boards
const X = [{}, {cr:4}, {hot:4,giv:1}, {fog:12}], NAP = [8,9,10].flatMap(n => [...Array(36)].map((_, i) => ({ n, max:4, need:n < 10 ? 3 : 4, hard:4, ...X[i % 4] })));
// Levels 51 to 100 are the second helping: ten more per place, each no easier and no harder than the two older levels it sits between (ORDER in site/game.js weaves them in).
// They come last, so the older boards keep their numbers: saves depend on that.
const MORE = [0, 1, 2, 3, 4].flatMap(ch => [1, 2, 3, 4, 5, 5, 6, 7, 8, 8].map(j => ({ ...LV[ch * 10 + j], hard: 0, from: ch * 10 + j })));
const JOBS = [...LV.map(o => ['L', o]), ...[...Array(364)].map((_, i) => ['D', W[i % 7]]), ...NAP.map(o => ['N', o]), ...MORE.map(o => ['L', o])];
if (process.argv[2] === 'job') process.on('message', i => { const t = Date.now(), o = JOBS[i][1], R = E.rng(20261231 + i * 7919); let p = E.gen(R, o);
  if (o.from != null) { // measured against its neighbours
    const L = new Function(fs.readFileSync(__dirname + '/../site/levels.js', 'utf8') + ';return LEVELS')(), [a, b] = [0, 1].map(d => E.run(E.open(L[o.from + d]))), lo = Math.min(a.hard, b.hard), hi = Math.max(a.hard, b.hard), top = Math.max(a.top, b.top);
    const fits = q => { const r = E.run(q); return r.hard >= lo && r.hard <= hi && r.top <= top; }; while (!fits(p)) p = E.gen(R, o);
  } process.send({ i, a: E.pack(p), info: p.info, ms: Date.now() - t }); });
else {
  const out = []; let nxt = 0, done = 0, slow = 0; const kids = [...Array(Math.max(1, os.cpus().length - 1))].map(() => fork(__filename, ['job']));
  if (process.argv[2] === 'more') { const [L, D, P] = new Function(fs.readFileSync(__dirname + '/../site/levels.js', 'utf8') + ';return [LEVELS,DAILY,NAPS]')(), have = { L, D, N: P }, at = { L: 0, D: 0, N: 0 }; JOBS.forEach(([t], i) => { const a = have[t][at[t]++]; if (a) { out[i] = a; done++; } }); }
  const feed = k => { while (out[nxt]) nxt++;  nxt < JOBS.length ? k.send(nxt++) : k.disconnect(); };
  kids.forEach(k => { k.on('message', m => { out[m.i] = m.a; slow = Math.max(slow, m.ms); if (JOBS[m.i][0] === 'L') console.log(m.i + 1, JOBS[m.i][1].n, 'trick', m.info.top, 'hard', m.info.hard, m.ms + 'ms'); if (++done === JOBS.length) write(); feed(k); }); feed(k); });
  function write() {
    const of = t => out.filter((_, i) => JOBS[i][0] === t).map(a => JSON.stringify(a)).join(',\n');
    fs.writeFileSync(__dirname + '/../site/levels.js', `// Made by tools/build-levels.js. [size, rugs, answer, sleeping cats, hot tiles, crates, fog]\nconst LEVELS=[\n${of('L')}];\nconst DAILY=[\n${of('D')}];\nconst NAPS=[\n${of('N')}];\n`);
    console.log('all', done, 'slowest', slow + 'ms');
  }
}
