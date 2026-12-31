// The rooms, in tab order. cost = treats to open the door.
const ROOMS = [
  { id: 'den', tab: 'Den', name: 'The Den', cost: 0 },
  { id: 'garden', tab: 'Garden', name: 'Rooftop Garden', cost: 40, text: 'Fresh air, flowers and a very good view of the moon.' },
  { id: 'kitchen', tab: 'Kitchen', name: 'Midnight Kitchen', cost: 60, text: 'Warm, cosy, and nobody is counting the cookies.' },
  { id: 'beach', tab: 'Beach', name: 'Sunny Beach', cost: 80, text: 'Sand between your toe beans.' },
  { id: 'moon', tab: 'Moon', name: 'Moon Base', cost: 100, text: 'One giant flop for catkind.' },
];
// Things to buy. r = which room's shop sells it (none = the Den); wall = hangs up; back = lies flat. x,y = centre and bottom in % of the room; w = width in %; sit = where a cat perches (offset % from the top of the item).
const ITEMS = [
  { id: 'rug', name: 'Fluffy rug', cost: 15, x: 50, y: 88, w: 62, vb: '0 0 200 60', back: 1, say: 'Toe beans: warm.' },
  { id: 'box', name: 'Cardboard box', cost: 20, x: 17, y: 82, w: 25, vb: '0 0 100 62', sit: 8, front: 1, say: 'If I fits, I sits.' },
  { id: 'plant', name: 'Nibbled plant', cost: 25, x: 90, y: 64, w: 19, vb: '0 0 80 120' },
  { id: 'lights', name: 'Fairy lights', cost: 30, x: 50, y: 19, w: 100, vb: '0 0 300 40', wall: 1 },
  { id: 'cushion', name: 'Donut bed', cost: 35, x: 79, y: 90, w: 32, vb: '0 0 120 50', sit: -6, front: 1, say: 'I am the sprinkle.' },
  { id: 'lamp', name: 'Moon lamp', cost: 40, x: 9, y: 62, w: 17, vb: '0 0 70 150' },
  { id: 'shelf', name: 'Bookshelf', cost: 45, x: 26, y: 62, w: 26, vb: '0 0 110 130', sit: -20, say: 'Heavy reading.' },
  { id: 'art', name: 'Portrait of a fish', cost: 45, x: 82, y: 32, w: 22, vb: '0 0 100 80', wall: 1 },
  { id: 'tree', name: 'Cat tower', cost: 60, x: 72, y: 65, w: 27, vb: '0 0 110 180', sit: -10, say: 'Queen of everything.' },
  { id: 'bag', name: 'Bean bag', cost: 60, x: 40, y: 75, w: 31, vb: '0 0 120 76', sit: 0, front: 0, say: 'Never getting up.' },
  { id: 'music', name: 'Record player', cost: 70, x: 55, y: 62, w: 21, vb: '0 0 100 100' },
  { id: 'tank', name: 'Fish friends', cost: 80, x: 92, y: 76, w: 22, vb: '0 0 100 80', sit: -26, say: 'Friends. Not food. Friends.' },
  { id: 'fort', name: 'Blanket fort', cost: 95, x: 24, y: 96, w: 40, vb: '0 0 160 110', sit: 38, front: 0, say: 'Password?' },
  { id: 'scope', name: 'Moon telescope', cost: 120, x: 41, y: 60, w: 22, vb: '0 0 100 120' },
  { id: 'basket', name: 'Yarn basket', cost: 25, x: 60, y: 97, w: 21, vb: '0 0 100 84' },
  { id: 'ball', name: 'Disco ball', cost: 40, x: 24, y: 34, w: 17, vb: '0 0 80 110', wall: 1 },
  { id: 'fire', name: 'Little fireplace', cost: 60, x: 57, y: 63, w: 29, vb: '0 0 130 116', sit: -20, say: 'Toasty.' },
  { id: 'piano', name: 'Tiny piano', cost: 75, x: 63, y: 79, w: 34, vb: '0 0 130 100', sit: -16, say: 'Plink. Plonk.' },
  { id: 'gnome', name: 'Garden gnome', cost: 20, r: 1, x: 62, y: 98, w: 14, vb: '0 0 70 110' },
  { id: 'pots', name: 'Flower pots', cost: 25, r: 1, x: 13, y: 66, w: 25, vb: '0 0 130 110' },
  { id: 'lanterns', name: 'Paper lanterns', cost: 30, r: 1, x: 50, y: 25, w: 100, vb: '0 0 300 62', wall: 1 },
  { id: 'bath', name: 'Bird bath', cost: 35, r: 1, x: 63, y: 65, w: 20, vb: '0 0 100 110', sit: -4, front: 1, say: 'I am a bird.' },
  { id: 'tea', name: 'Tea table', cost: 40, r: 1, x: 42, y: 78, w: 25, vb: '0 0 120 96' },
  { id: 'hammock', name: 'Hammock', cost: 50, r: 1, x: 24, y: 88, w: 43, vb: '0 0 200 104', sit: 30, front: 1, say: 'Wake me on Friday.' },
  { id: 'swing', name: 'Garden swing', cost: 55, r: 1, x: 88, y: 68, w: 31, vb: '0 0 140 150', sit: 36, say: 'Higher!' },
  { id: 'pond', name: 'Koi pond', cost: 70, r: 1, x: 75, y: 92, w: 46, vb: '0 0 200 84', back: 1, sit: 34, say: 'Just looking.' },
  { id: 'jar', name: 'Cookie jar', cost: 20, r: 2, x: 62, y: 97, w: 17, vb: '0 0 80 96' },
  { id: 'sack', name: 'Sack of flour', cost: 25, r: 2, x: 9, y: 80, w: 20, vb: '0 0 90 100', sit: -6, say: 'I have become a ghost.' },
  { id: 'pans', name: 'Hanging pans', cost: 30, r: 2, x: 52, y: 23, w: 40, vb: '0 0 180 92', wall: 1 },
  { id: 'toaster', name: 'Toaster', cost: 35, r: 2, x: 34, y: 95, w: 21, vb: '0 0 100 92' },
  { id: 'table', name: 'Snack table', cost: 45, r: 2, x: 48, y: 77, w: 38, vb: '0 0 170 100', sit: 8, say: 'I am the snack.' },
  { id: 'oven', name: 'Bun oven', cost: 55, r: 2, x: 28, y: 64, w: 27, vb: '0 0 120 130', sit: -16, say: 'Warm bottom. Bliss.' },
  { id: 'pot', name: 'Soup pot bath', cost: 65, r: 2, x: 81, y: 92, w: 33, vb: '0 0 140 100', sit: 2, front: 1, say: 'Soup of the day: me.' },
  { id: 'fridge', name: 'Raided fridge', cost: 70, r: 2, x: 83, y: 65, w: 25, vb: '0 0 110 180', sit: -12, say: 'I was never here.' },
  { id: 'towel', name: 'Stripy towel', cost: 20, r: 3, x: 42, y: 90, w: 44, vb: '0 0 200 60', back: 1, sit: 34, say: 'Do my back?' },
  { id: 'crab', name: 'Crab pal', cost: 25, r: 3, x: 62, y: 98, w: 18, vb: '0 0 100 70' },
  { id: 'kite', name: 'Fish kite', cost: 30, r: 3, x: 72, y: 34, w: 27, vb: '0 0 130 120', wall: 1 },
  { id: 'castle', name: 'Sandcastle', cost: 35, r: 3, x: 13, y: 97, w: 27, vb: '0 0 130 104' },
  { id: 'deck', name: 'Deckchair', cost: 45, r: 3, x: 38, y: 73, w: 28, vb: '0 0 130 104', sit: 28, say: 'Lemonade, please.' },
  { id: 'pool', name: 'Paddling pool', cost: 50, r: 3, x: 80, y: 86, w: 38, vb: '0 0 170 80', sit: 0, front: 1, say: 'I regret nothing.' },
  { id: 'palm', name: 'Palm tree', cost: 55, r: 3, x: 13, y: 70, w: 34, vb: '0 0 150 190' },
  { id: 'surf', name: 'Surfboard', cost: 70, r: 3, x: 64, y: 67, w: 15, vb: '0 0 70 170' },
  { id: 'flag', name: 'Fish flag', cost: 20, r: 4, x: 61, y: 97, w: 18, vb: '0 0 90 120' },
  { id: 'mobile', name: 'Star mobile', cost: 30, r: 4, x: 28, y: 32, w: 34, vb: '0 0 160 100', wall: 1 },
  { id: 'sprout', name: 'Space plant', cost: 30, r: 4, x: 91, y: 98, w: 17, vb: '0 0 84 120' },
  { id: 'crater', name: 'Crater nest', cost: 40, r: 4, x: 35, y: 90, w: 38, vb: '0 0 170 66', sit: -10, front: 1, say: 'Moon hug.' },
  { id: 'planet', name: 'Woolly planet', cost: 45, r: 4, x: 58, y: 38, w: 28, vb: '0 0 130 90', wall: 1 },
  { id: 'desk', name: 'Control desk', cost: 55, r: 4, x: 50, y: 65, w: 34, vb: '0 0 150 104', sit: -14, say: 'Do NOT press... oops.' },
  { id: 'rover', name: 'Moon rover', cost: 65, r: 4, x: 77, y: 83, w: 35, vb: '0 0 160 100', sit: 12, say: 'Vroom. Beep. Vroom.' },
  { id: 'rocket', name: 'Rocket bed', cost: 90, r: 4, x: 15, y: 74, w: 29, vb: '0 0 130 200', sit: 40, say: 'Three, two, one, nap.' },
];
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
// The picture has 8 units of room around it for fuzz and shadow. Some things have a second, moving part.
const LIGHTS = [[25, 17], [55, 23], [85, 15], [118, 4], [150, 2], [182, 5], [215, 15], [245, 17], [275, 11]];
function itemSVG(t) {
  const [, , w, h] = t.vb.split(' ').map(Number), im = n => `<image href="art/item-${n}.webp" x="-8" y="-8" width="${w + 16}" height="${h + 16}"/>`;
  return `<svg viewBox="${t.vb}" aria-hidden="true">${im(t.id)}${t.id === 'tank' ? `<g class="swim">${im('tank-2')}</g>` : t.id === 'music' ? `<g class="tw">${im('music-2')}</g>` : t.id === 'lights' ? LIGHTS.map(([x, y], i) => `<circle class="tw" style="animation-delay:${i * .3}s" cx="${x}" cy="${y + 7}" r="9" fill="${['#ffe27a', '#ff9d9d', '#9be3d4'][i % 3]}" opacity=".5"/>`).join('') : ''}</svg>`;
}
