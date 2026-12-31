// Backup codes: full round trip to a clean device, damaged and hostile codes, replacing, adding, and the size of the biggest save.
const { chromium, devices } = require('playwright'), assert = require('assert'), out = process.argv[2];
(async () => {
  const b = await chromium.launch(), errs = [], url = await require('./serve')();
  const device = async () => { const c = await b.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.waitForTimeout(400); return p; };
  const shot = (p, n) => out && p.screenshot({ path: `${out}/b-${n}.png` }), norm = o => JSON.stringify(Object.keys(o).filter(k => k !== 'shown').sort().map(k => [k, o[k] && !Array.isArray(o[k]) && typeof o[k] === 'object' ? Object.entries(o[k]).sort() : o[k]]));
  const A = await device(); await A.fill('#nm', 'Zoë 🐱'); await A.click('[data-a=ok]'); await A.click('#nav [data-go=home]');
  // the biggest realistic save: everything finished, two years of dailies, every level half played again
  await A.evaluate(() => { for (let i = 0; i < 100; i++) { S.stars[i] = 1 + i % 3; const p = Engine.open(LEVELS[i]); S.cur['l' + i] = { cats: [...new Set([...p.giv, p.sol[0]])], marks: [...Array(p.n * p.n).keys()].slice(p.n * 2, p.n * 5).filter(c => !p.giv.includes(c)), hearts: 2, asked: i % 2 === 0 }; }
    for (let i = 0; i < 730; i++) if (i % 5) S.daily[new Date(Date.UTC(2026, 0, 1) + i * 864e5).toISOString().slice(0, 10)] = 1 + i % 3;
    S.closet = WEAR.map(w => w.id); S.pet = { ...newPet(), name: 'Gumdrop', day: today(), home: 'moon', wear: { hat: 'witch', face: 'mask', neck: 'lei', top: 'hood2', back: 'cape', paw: 'wand' } };
    S.met = CATS.filter(c => c.at).map(c => c.id); S.items = ITEMS.map(i => i.id); S.room = ['bean', 'mochi']; S.doors = ROOMS.filter(m => m.cost).map(m => m.id); S.homes = { garden: ['minnow', 'sunny'], kitchen: ['ramen'], beach: [], moon: ['luna', 'cosmo', 'pixel'] }; ITEMS.forEach((t, i) => { S.spot[t.id] = i % 9 ? [i % 5, 10 + i, 62 + i % 30] : [-1, 0, 0]; }); S.run = 2; S.seen.fzippy = S.seen.mv = 1; S.treats = 4321; S.nap = 40; S.napw = 37; S.set.auto = true; S.set.mus = false; for (let i = 0; i < 5; i++) S.seen['a' + i] = S.seen['b' + i] = 1; S.seen.T9 = 1; save(); });
  await A.click('.gear'); await A.waitForTimeout(400); await shot(A, 'settings'); await A.click('[data-a=b]'); await A.waitForTimeout(400); await shot(A, 'code');
  const code = await A.inputValue('#cd'), want = norm(await A.evaluate(() => S)); assert.match(code, /^CHONK1[0-9A-Z]+$/); console.log('biggest code', code.length, 'characters');
  await A.click('[data-a=c]'); await A.waitForTimeout(200); console.log('copy button says', await A.textContent('[data-a=c]'));
  // clean device, straight from the first screen, code wrapped the way a message would
  const B = await device(); await B.click('[data-a=bk]'); const paste = async t => { await B.fill('#cd', t); await B.click('[data-a=ok]'); };
  await paste(''); assert.match(await B.textContent('#ne'), /first/);
  for (const bad of ['hello', code.slice(0, -9), code.slice(0, 80) + (code[80] === 'A' ? 'B' : 'A') + code.slice(81)]) { await paste(bad); assert.match(await B.textContent('#ne'), /look right/); } await shot(B, 'bad'); console.log('damaged codes refused');
  const t0 = Date.now(); await paste('Chonkdoku backup for me:\n' + code.toLowerCase().match(/.{1,60}/g).join('\n ') + '\n'); await B.waitForTimeout(300); assert.match(await B.textContent('.card h2'), /Found Zoë 🐱/); console.log('read in under', Date.now() - t0, 'ms'); await shot(B, 'found');
  await B.click('[data-a=y]'); await B.waitForTimeout(500); await shot(B, 'back'); assert.equal(norm(await B.evaluate(() => S)), want); assert.equal(await B.evaluate(() => P.list.length), 1);
  await B.reload(); await B.waitForTimeout(400); assert.equal(norm(await B.evaluate(() => S)), want); assert.match(await B.textContent('#me'), /Zoë/); console.log('whole game restored, and still there after a reload');
  // same name: asks first, keeping is safe, using it replaces
  const open = async () => { await B.click('.gear'); await B.click('[data-a=b]'); await B.click('[data-a=r]'); }; await B.evaluate(() => { S.treats = 1; save(); }); await open(); await paste(code); await B.waitForTimeout(300); assert.match(await B.textContent('.card h2'), /Replace/); await shot(B, 'replace');
  await B.click('[data-a=n]'); assert.equal(await B.evaluate(() => S.treats), 1); await B.click('[data-a=r]'); await paste(code); await B.click('[data-a=y]'); assert.equal(await B.evaluate(() => S.treats), 4321); console.log('asks before replacing');
  // another player's code adds a player and leaves the first alone
  const C = await device(); await C.fill('#nm', 'Dad'); await C.click('[data-a=ok]'); const dad = await C.evaluate(() => { S.stars[0] = 2; return makeCode(); }); await open(); await paste(dad); await B.click('[data-a=y]');
  assert.deepEqual(await B.evaluate(() => [P.list.length, points(S), read('chonkdoku1').treats]), [2, 200, 4321]); console.log('smallest code', dad.length, 'characters; second player added beside the first');
  // hand-made codes with nonsense inside, but a correct checksum
  const evil = await B.evaluate(() => { const enc = o => { let h = '1'; for (const b of new TextEncoder().encode(JSON.stringify(o))) h += b.toString(16).padStart(2, '0'); const t = BigInt('0x' + h).toString(36); return 'chonk1' + t + check(t); };
    const x = '<img src=x onerror=window.hacked=1>'; return [{ n: x, c: x, s: x, t: x, i: [x, 'constructor'], e: [x, '__proto__'], d: [x, x], r: [x, '__proto__'], m: [x], x: { 3: [[x, 0, 1, 2, 3], [x, -1, 999], x, x], __proto__: 1 }, p: x, w: -5, o: x, g: [x, 'den', '__proto__'], h: { den: ['mochi'], garden: ['mochi'], __proto__: 1 }, f: { rug: [0, 5, 5], [x]: [0, 1, 1], constructor: [0, 1, 1] }, u: x }, { n: 'Q', c: 'toString', t: 1e300, r: 5, x: { 1: [5, 5, 3] } }, null, 7].map(o => { const r = readCode(enc(o)); return r && [r.cat, r.save]; }); });
  assert.deepEqual(evil[0], ['biscuit', { ...await B.evaluate(() => fresh()), room: [], set: { snd: false, mus: false, auto: false, pat: true, buzz: false } }]); assert.deepEqual(evil.slice(2), [null, null]);
  await B.setViewportSize({ width: 320, height: 568 }); await B.evaluate(() => go('home')); await B.click('.gear'); await B.waitForTimeout(400); await shot(B, 'se-settings'); await B.click('[data-a=b]'); await B.waitForTimeout(400); await shot(B, 'se-code'); assert(await B.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  // faint patterns: on once for saves from before them, and after that whatever the player picked survives a reload and a backup
  const E = await device(); await E.fill('#nm', 'Pat'); await E.click('[data-a=ok]'); const pat = () => E.evaluate(() => S.set.pat); assert.equal(await pat(), true); await E.evaluate(() => { S.set.pat = false; save(); }); await E.reload(); await E.waitForTimeout(300); assert.equal(await pat(), false, 'new player keeps patterns off');
  assert.equal(await E.evaluate(() => readCode(makeCode()).save.set.pat), false); assert.equal(await E.evaluate(() => { delete S.seen.pats; const old = readCode(makeCode()).save.set.pat; save(); return old; }), true, 'old code'); await E.reload(); await E.waitForTimeout(300); assert.equal(await pat(), true, 'old save'); console.log('patterns choice sticks');
  await B.click('[data-a=x]'); console.log('nonsense codes do no harm; errors', errs); assert(!errs.length); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
