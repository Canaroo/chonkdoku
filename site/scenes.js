// The painted backdrops: one style, five places. Faint line-free shapes, a warm light from above, soft dark edges, and a little drifting dust.
const SCENES = (() => {
  const loaf = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 22C-3 6 10 0 26 0S55 6 52 22Z"/><path d="M14 5L18 14M26 3L30 13M38 5L41 13" stroke="#000" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/></g>`;
  const jar = (x, y) => `<path d="M${x} ${y}h22v-6h-22zM${x - 3} ${y + 3}h28v32q0 5-5 5h-18q-5 0-5-5z"/>`;
  const shelf = y => `<rect x="-10" y="${y}" width="420" height="9" rx="3"/><path d="M40 ${y + 9}v16M360 ${y + 9}v16" stroke="#fff" stroke-width="7"/>`;
  const roof = (x, y, w) => `<path d="M${x} 720V${y + w * .45}L${x + w / 2} ${y}L${x + w} ${y + w * .45}V720Z"/>`;
  const place = {
    fort: ['#b9565c', '#6b2a42', '#ffd9a0', `<path d="M-10 60Q90 150 200 70T410 60V-10H-10Z"/><path d="M-10 120Q110 210 230 110T410 130V60Q300 60 200 70T-10 60Z" opacity=".6"/><path d="M-10 720V560Q90 500 190 580T410 540V720Z"/>${[30, 90, 150, 210, 270, 330, 390].map((x, i) => `<circle cx="${x}" cy="${[96, 122, 112, 84, 78, 88, 92][i]}" r="6"/>`).join('')}`],
    bakery: ['#8f5238', '#35192c', '#ffe2ad', `${shelf(116)}${loaf(26, 94)}${loaf(92, 94)}${jar(172, 76)}${jar(212, 76)}${loaf(262, 94)}${loaf(326, 94)}${shelf(560)}${jar(24, 520)}${loaf(76, 538)}${loaf(300, 538)}${jar(366, 520)}<path d="M150 0Q150 34 176 40H224Q250 34 250 0Z"/>`],
    market: ['#23899a', '#0e3548', '#d6f7f0', `<path d="M-10 -10H410V54Q385 84 358 54Q332 84 306 54Q280 84 254 54Q228 84 202 54Q176 84 150 54Q124 84 98 54Q72 84 46 54Q20 84 -10 54Z"/><path d="M-10 720V590Q40 570 90 590T190 590T290 590T410 590V720Z"/><path d="M70 150Q100 128 130 150Q100 172 70 150L52 138V162ZM290 200Q320 178 350 200Q320 222 290 200L272 188V212Z"/>`],
    roofs: ['#6a7fa6', '#262f4d', '#eef4ff', `${roof(-30, 470, 130)}${roof(80, 520, 110)}${roof(180, 450, 130)}${roof(300, 500, 130)}<path d="M20 90Q20 66 46 68Q58 44 86 58Q112 50 116 76Q136 80 128 96H30Q18 100 20 90ZM250 150Q250 126 276 128Q288 104 316 118Q342 110 346 136Q366 140 358 156H260Q248 160 250 150Z"/>`],
    tower: ['#33589a', '#10183a', '#fff0b8', `<circle cx="320" cy="90" r="52"/><path d="M120 720V300H100V262H126V276H150V262H176V276H200V262H226V300H206V720Z" opacity=".7"/>${[[40, 60], [90, 130], [200, 50], [250, 170], [60, 220], [370, 220], [150, 110], [20, 330], [380, 380]].map(([x, y]) => `<path d="M${x} ${y - 8}l2.500 5.500 5.500 2.500-5.500 2.500-2.500 5.500-2.500-5.500-5.500-2.500 5.500-2.500z"/>`).join('')}`],
  };
  const daily = ['#8d4c66', '#33203f', '#ffe2ad', place.tower[3]], nap = ['#2f7a74', '#12313c', '#e8fff2', place.fort[3]];
  return { get: k => place[k] || (k === 'daily' ? daily : nap),
    art(k) {
      const [, , dust, art] = this.get(k);
      return `<div class="art" aria-hidden="true"><svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice"><g fill="#fff" opacity=".07">${art}</g></svg>${[...Array(12)].map((_, i) => `<s style="left:${(i * 37 + 9) % 100}%;top:${(i * 53 + 12) % 100}%;background:${dust};--m:${3 + i % 3}px;animation-duration:${9 + i % 5 * 2.500}s;animation-delay:${-i * 1.700}s"></s>`).join('')}</div>`;
    },
    css(k) { const [a, b] = this.get(k); return `background:radial-gradient(90% 46% at 50% 0,#ffffff30,#fff0),radial-gradient(85% 70% at 50% 46%,#0000 55%,#00000042),linear-gradient(${a},${b})`; } };
})();
