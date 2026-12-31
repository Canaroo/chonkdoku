// Things to buy for the room. x,y = centre and bottom in % of the room; w = width in %; sit = where a cat perches (offset % from the top of the item).
const ITEMS = [
  { id: 'rug', name: 'Fluffy rug', cost: 15, x: 50, y: 88, w: 62, vb: '0 0 200 60', back: 1, say: 'Toe beans: warm.' },
  { id: 'box', name: 'Cardboard box', cost: 20, x: 17, y: 82, w: 25, vb: '0 0 100 62', sit: 8, front: 1, say: 'If I fits, I sits.' },
  { id: 'plant', name: 'Nibbled plant', cost: 25, x: 90, y: 64, w: 19, vb: '0 0 80 120' },
  { id: 'lights', name: 'Fairy lights', cost: 30, x: 50, y: 13, w: 100, vb: '0 0 300 40', back: 1 },
  { id: 'cushion', name: 'Donut bed', cost: 35, x: 79, y: 90, w: 32, vb: '0 0 120 50', sit: -6, front: 1, say: 'I am the sprinkle.' },
  { id: 'lamp', name: 'Moon lamp', cost: 40, x: 9, y: 62, w: 17, vb: '0 0 70 150' },
  { id: 'shelf', name: 'Bookshelf', cost: 45, x: 26, y: 62, w: 26, vb: '0 0 110 130', sit: -20, say: 'Heavy reading.' },
  { id: 'art', name: 'Portrait of a fish', cost: 45, x: 82, y: 32, w: 22, vb: '0 0 100 80', back: 1 },
  { id: 'tree', name: 'Cat tower', cost: 60, x: 72, y: 65, w: 27, vb: '0 0 110 180', sit: -10, say: 'Queen of everything.' },
  { id: 'bag', name: 'Bean bag', cost: 60, x: 40, y: 75, w: 31, vb: '0 0 120 76', sit: 0, front: 0, say: 'Never getting up.' },
  { id: 'music', name: 'Record player', cost: 70, x: 55, y: 62, w: 21, vb: '0 0 100 100' },
  { id: 'tank', name: 'Fish friends', cost: 80, x: 92, y: 76, w: 22, vb: '0 0 100 80', sit: -26, say: 'Friends. Not food. Friends.' },
  { id: 'fort', name: 'Blanket fort', cost: 95, x: 24, y: 96, w: 40, vb: '0 0 160 110', sit: 38, front: 0, say: 'Password?' },
  { id: 'scope', name: 'Moon telescope', cost: 120, x: 41, y: 60, w: 22, vb: '0 0 100 120' },
];
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
// The picture has 8 units of room around it for fuzz and shadow. Some things have a second, moving part.
const LIGHTS = [[25, 17], [55, 23], [85, 15], [118, 4], [150, 2], [182, 5], [215, 15], [245, 17], [275, 11]];
function itemSVG(t) {
  const [, , w, h] = t.vb.split(' ').map(Number), im = n => `<image href="art/item-${n}.webp" x="-8" y="-8" width="${w + 16}" height="${h + 16}"/>`;
  return `<svg viewBox="${t.vb}" aria-hidden="true">${im(t.id)}${t.id === 'tank' ? `<g class="swim">${im('tank-2')}</g>` : t.id === 'music' ? `<g class="tw">${im('music-2')}</g>` : t.id === 'lights' ? LIGHTS.map(([x, y], i) => `<circle class="tw" style="animation-delay:${i * .3}s" cx="${x}" cy="${y + 7}" r="9" fill="${['#ffe27a', '#ff9d9d', '#9be3d4'][i % 3]}" opacity=".5"/>`).join('') : ''}</svg>`;
}
