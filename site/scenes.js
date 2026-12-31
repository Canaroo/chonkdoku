// Backdrops, all sewn by tools/art. Each one repeats sideways, so it fits any screen.
const SCENES = (() => {
  // the colour behind the picture, and the dust in the air
  const place = { fort: ['#8b2c49', '#ffe2ad'], bakery: ['#5b2f35', '#ffd9a0'], market: ['#175168', '#d6f7f0'], roofs: ['#3c4a73', '#eef4ff'], tower: ['#1b2c5e', '#fff0b8'], daily: ['#4d2c55', '#ffe2ad'], nap: ['#1d5a5b', '#e8fff2'] };
  const get = k => place[k] || place.nap;
  return { get,
    art: k => `<div class="art" aria-hidden="true">${[...Array(12)].map((_, i) => `<s style="left:${(i * 37 + 9) % 100}%;top:${(i * 53 + 12) % 100}%;background:${get(k)[1]};--m:${3 + i % 3}px;animation-duration:${9 + i % 5 * 2.5}s;animation-delay:${-i * 1.7}s"></s>`).join('')}</div>`,
    css: k => `--pc:${get(k)[0]};background:${get(k)[0]} url(art/bg-${place[k] ? k : 'nap'}.webp) 50% 0/auto max(100%,560px) repeat-x` };
})();
