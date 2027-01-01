// Names, separate save spots, the scoreboard, reset and removal, in a real browser.
const { chromium, devices } = require('playwright'), assert = require('assert'), out = process.argv[2];
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined }), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const w = t => p.waitForTimeout(t), shot = n => out && p.screenshot({ path: `${out}/p-${n}.png` }), url = await require('./serve')();
  // a board as last seen; these phones have no internet (online-check.js covers the rest)
  await c.route(/googleapis|firebaseio/, r => r.abort()); await p.addInitScript(() => { if (!localStorage['chonkdoku-board']) localStorage['chonkdoku-board'] = JSON.stringify(Object.fromEntries([['Waffle', 2], ['Pip', 6], ['Sprinkles', 10], ['Gravy', 21], ['Noodle', 33], ['Zoomer', 48], ['Moss', 90], ['Juniper', 150]].map(([n, l], i) => ['z' + i + '-0', { n, l, d: 0, w: 0, m: 5, r: 1, f: 'mochi' }]))); });
  // someone who played before names existed
  await p.addInitScript(() => { if (!localStorage.chonkdoku1) localStorage.chonkdoku1 = JSON.stringify({ stars: { 0: 3, 1: 3, 2: 2 }, treats: 55, met: ['bean'], items: ['rug'], v: 2 }); });
  await p.goto(url); await w(500); await shot('name');
  await p.click('[data-a=ok]'); assert.match(await p.textContent('#ne'), /nickname/);
  await p.fill('#nm', '<b>Zo&"'); await p.click('[data-a=ok]'); await w(500); assert.match(await p.textContent('.mh'), /Make your cat/); await p.click('#nav [data-go=home]'); await w(500); await shot('home');
  assert.match(await p.textContent('#me'), /<b>Zo&"/); assert.deepEqual(await p.evaluate(() => [S.stars[2], S.treats, points(S)]), [2, 55, 800]); console.log('old progress kept, odd names safe');
  await p.click('[data-go=scores]'); await w(300); await shot('scores0'); await w(900); await shot('scores1'); await w(900);
  assert.equal(await p.textContent('#rk'), '#7'); assert.equal(await p.textContent('.rw.me .pt'), '800');
  assert(await p.evaluate(() => { const a = document.querySelector('.crown').getBoundingClientRect(), m = document.querySelector('.rw.me').getBoundingClientRect(); return a.top >= 0 && a.bottom < m.top && m.bottom < innerHeight - 60; }), 'rank and own row both in view'); assert.equal(await p.locator('.rw').count(), 9); console.log('800 points ranks 7th of 9');
  assert.match(await p.textContent('.card'), /Join the scoreboard/); await p.click('[data-a=x]'); await p.click('#nav [data-go=home]'); await p.click('[data-go=scores]'); await w(1500); assert.equal(await p.locator('.card').count(), 0, 'asked once, then left alone');
  await p.click('#sw'); await p.click('[data-a=new]'); await p.fill('#nm', '<B>zo&"'); await p.click('[data-a=ok]'); assert.match(await p.textContent('#ne'), /already/); await p.fill('#nm', 'Dad'); await p.click('[data-a=ok]'); await w(500); await p.click('#nav [data-go=home]'); await w(300);
  assert.deepEqual(await p.evaluate(() => [S.stars, S.treats, S.met]), [{}, 0, []]); await p.evaluate(() => { S.stars[0] = 1; save(); });
  await p.click('[data-go=scores]'); await p.click('#sw'); await w(500); await shot('who'); await p.click('[data-a=p][data-i="0"]'); await w(300); assert.equal(await p.evaluate(() => points(S)), 800);
  await p.click('[data-go=scores]'); await w(1200); assert.equal(await p.locator('.rw').count(), 10); assert.match(await p.textContent('.rows'), /Dad/); console.log('two players, two save spots, both ranked');
  await p.reload(); await w(500); assert.match(await p.textContent('.card h2'), /Who/); await p.click('[data-a=p][data-i="1"]'); await w(200); assert.equal(await p.evaluate(() => points(S)), 100); console.log('asks who is playing after a reload');
  await p.click('.gear'); await p.click('[data-a=r]'); await p.click('[data-a=y]'); await w(200); await p.reload(); await w(400);
  assert.deepEqual(await p.evaluate(() => [points(S), points(read('chonkdoku1'))]), [0, 800]); console.log('start over really resets, and only that player');
  await p.click('[data-a=edit]'); await p.click('[data-a=rm]'); await p.click('[data-a=y]'); await w(200);
  assert.deepEqual(await p.evaluate(() => [P.list.length, points(S), Object.keys(localStorage).sort()]), [1, 800, ['chonkdoku-board', 'chonkdoku-players', 'chonkdoku1']]); console.log('removing a player leaves the other alone');
  // finish a level that passes a rival
  await p.evaluate(() => { shut(); S.stars = { 0: 3, 1: 3, 2: 3 }; save(); S.seen.T3 = 1; play('l3'); }); await w(300);
  const s = await p.evaluate(() => { const q = Engine.open(LEVELS[3]); return q.sol.map((c, r) => r * q.n + c); });
  for (const i of s) { const x = p.locator(`.board .c[data-i="${i}"]`); await x.tap(); await x.tap(); await w(350); }
  await w(5900); await shot('won'); assert.match(await p.textContent('.won .rank'), /passed Sprinkles/); assert.equal(await p.textContent('#cnt'), '1,200');
  assert(await p.evaluate(() => { const h = document.querySelector('.show').getBoundingClientRect(), k = document.querySelector('.hero').offsetHeight, b = document.querySelector('.talk2').getBoundingClientRect(); return k <= h.height + 1 && h.bottom <= b.top; }), 'cat clear of its speech bubble');
  const o = await p.evaluate(() => { const e = document.querySelector('.won'); return [e.scrollHeight - e.clientHeight, document.documentElement.scrollWidth - innerWidth]; }); console.log('passed a rival; finish screen overflow px', o);
  for (const [n, W, H] of [['se', 320, 568], ['wide', 900, 760]]) { await p.setViewportSize({ width: W, height: H }); await w(200); await shot('won-' + n); console.log(n, 'overflow', await p.evaluate(() => { const e = document.querySelector('.won'); return e.scrollHeight - e.clientHeight; })); }
  await p.click('[data-a=s]'); await w(300); await shot('climb0'); await w(1700); await shot('climb');
  console.log('errors', errs); assert(!errs.length); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
