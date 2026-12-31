// Who's who, and how each fat cat is drawn. enter = how they land on a rug (see style.css).
const CATS = [
  { id: 'biscuit', name: 'Biscuit', fur: '#f5a24b', dark: '#d97c2b', belly: '#ffe3b8', pat: 'stripes', eye: 'dot', enter: 'plop', at: 0, bio: 'Has never met a snack he did not like. Counts as two cats on the bus.', say: ['Is it dinner?', 'I smell cheese.', 'Sat. Done. Snack?'] },
  { id: 'pudge', name: 'Professor Pudge', fur: '#a9b0bd', dark: '#7d8697', belly: '#eceff4', pat: 'stripes', eye: 'dot', acc: 'glasses', enter: 'roll', at: 0, bio: 'Teaches Cat School. Falls asleep during his own lessons.', say: ['Logic is just patience in a nice hat.', 'Never guess. Nap, then look again.', 'Fascinating!'] },
  { id: 'dumpling', name: 'Dumpling', fur: '#fff6ea', dark: '#e2cfb8', belly: '#ffffff', pat: 'plain', eye: 'sleepy', enter: 'flop', at: 0, bio: 'Awake for eleven minutes a day. This is one of them.', say: ['Zzz... hm?', 'Five more minutes.', 'So soft here.'] },
  { id: 'mochi', name: 'Mochi', fur: '#fffaf2', dark: '#f29a4a', belly: '#ffffff', pat: 'patches', eye: 'big', enter: 'bounce', at: 0, bio: 'Giggles when poked. Please poke her.', say: ['Hee hee!', 'Again! Again!', 'Boing!'] },
  { id: 'wobbles', name: 'Sir Wobbles', fur: '#3f3d4d', dark: '#2a2836', belly: '#ffffff', pat: 'tux', eye: 'dot', acc: 'bow', enter: 'wobble', at: 0, bio: 'Dressed for a ball that was cancelled in 1998.', say: ['Good evening.', 'Mind the tail, please.', 'How do you do?'] },
  { id: 'bean', name: 'Bean', fur: '#4a4660', dark: '#322f45', belly: '#6d678a', pat: 'plain', eye: 'big', enter: 'sneak', at: 2, bio: 'Very round, very shy. Hides behind things much smaller than he is.', say: ['Oh! Hello.', 'You can see me?', '...hi.'] },
  { id: 'waffles', name: 'Waffles', fur: '#c98d5a', dark: '#99623a', belly: '#f5d9b5', pat: 'stripes', eye: 'big', acc: 'beanie', enter: 'bounce', at: 5, bio: 'Wears the hat all summer. It is not up for discussion.', say: ['Nice hat, right?', 'Yo.', 'Too warm? Never.'] },
  { id: 'crumpet', name: 'Crumpet', fur: '#ffe2ae', dark: '#e8b768', belly: '#fff7e4', pat: 'spots', eye: 'dot', acc: 'chef', enter: 'plop', at: 8, bio: 'Runs the Midnight Bakery. Eats one bun for every bun she sells.', say: ['Fresh buns!', 'Quality control. Yum.', 'Mind the oven!'] },
  { id: 'meatball', name: 'Meatball', fur: '#8a5a48', dark: '#643c2e', belly: '#c4937c', pat: 'plain', eye: 'grump', enter: 'plop', at: 10, bio: 'Grumpy face, squishy heart. Tell no one.', say: ['What.', 'Fine. One pat.', 'I am NOT purring.'] },
  { id: 'noodle', name: 'Noodle', fur: '#f3e4cf', dark: '#7a5a52', belly: '#fff5e6', pat: 'points', eye: 'blue', enter: 'spin', at: 13, bio: 'Everything is a drama and she is the star.', say: ['The spotlight, please.', 'I cannot. I simply cannot.', 'Encore!'] },
  { id: 'pancake', name: 'Pancake', fur: '#f7cf83', dark: '#d9a146', belly: '#fff0cc', pat: 'swirl', eye: 'sleepy', enter: 'flop', at: 16, bio: 'Lies flat. Stays flat. Best with syrup.', say: ['Flat is a lifestyle.', 'Flop.', 'Mmmph.'] },
  { id: 'flop', name: 'Captain Flop', fur: '#8fb3c9', dark: '#5d859f', belly: '#e7f3fa', pat: 'stripes', eye: 'wink', acc: 'captain', enter: 'roll', at: 19, bio: 'Captain of a boat he is too heavy to board.', say: ['Ahoy!', 'All paws on deck.', 'Land! Lovely, still land.'] },
  { id: 'butterball', name: 'Duchess Butterball', fur: '#ffd9d6', dark: '#eba6a4', belly: '#fff3f1', pat: 'plain', eye: 'lash', acc: 'crown', enter: 'float', at: 22, bio: 'Owns three cushions and will sit on all of them at once.', say: ['You may pet me.', 'One moment, I am being gorgeous.', 'More cushions!'] },
  { id: 'pickle', name: 'Pickle', fur: '#a9bf8d', dark: '#75905a', belly: '#e9f2da', pat: 'spots', eye: 'wink', acc: 'bandana', enter: 'spin', at: 25, bio: 'Whatever just fell off the table, it was Pickle.', say: ['It was like that already.', 'Heh heh.', 'Dare me?'] },
  { id: 'disco', name: 'Disco', fur: '#c9a6e8', dark: '#9870c2', belly: '#f1e4fb', pat: 'swirl', eye: 'star', acc: 'phones', enter: 'spin', at: 28, bio: 'Hears music in the fridge hum.', say: ['Feel that beat!', 'Wiggle time.', 'Turn it up!'] },
  { id: 'nimbus', name: 'Nimbus', fur: '#dfe9f2', dark: '#aec3d4', belly: '#ffffff', pat: 'fluff', eye: 'dot', enter: 'float', at: 31, bio: 'Mostly fluff. Possibly weather.', say: ['Pfff.', 'I might rain later.', 'Light as air. Nearly.'] },
  { id: 'olive', name: 'Olive', fur: '#6f6a62', dark: '#4b473f', belly: '#cfc8b8', pat: 'tux', eye: 'dot', acc: 'scarf', enter: 'sneak', at: 34, bio: 'Reads mysteries backwards so she always knows who did it.', say: ['A clue!', 'Interesting...', 'I suspected as much.'] },
  { id: 'truffle', name: 'Truffle', fur: '#6b4a45', dark: '#4a302d', belly: '#a98077', pat: 'spots', eye: 'big', acc: 'flower', enter: 'bounce', at: 38, bio: 'Picks one flower a day and gives it to somebody.', say: ['For you!', 'Smells pink.', 'Hugs?'] },
  { id: 'gizmo', name: 'Gizmo', fur: '#f0b7a0', dark: '#c97f66', belly: '#ffe9df', pat: 'patches', eye: 'mono', enter: 'zoom', at: 43, bio: 'Invented a machine that opens tins. Only opens tins of buttons.', say: ['It works! Mostly.', 'Do not press that.', 'Eureka!'] },
  { id: 'luna', name: 'Luna', fur: '#ffe79a', dark: '#f2c553', belly: '#fff8d8', pat: 'craters', eye: 'sleepy', enter: 'float', at: 50, bio: 'The biggest, roundest, brightest cat of all.', say: ['Thank you for finding me.', 'Goodnight, little loaf.', 'Purrrrrr.'] },
];
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));

function catSVG(id, o = {}) {
  const c = typeof id === 'string' ? CAT[id] : id, L = '#3a2434', D = c.dark, F = c.fur;
  const eyeInk = c.id === 'bean' || c.id === 'wobbles' ? '#fff4c9' : L;
  const S = `stroke="${L}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const body = 'M50 17C61 16 68 19 73 24C79 31 80 39 81 46C93 54 98 68 95 80C92 93 74 97 50 97C26 97 8 93 5 80C2 68 7 54 19 46C20 39 21 31 27 24C32 19 39 16 50 17Z';
  const ear = c.pat === 'points' ? D : F;
  let h = `<g class="tail"><path d="M88 86C100 88 103 74 95 69" fill="none" stroke="${L}" stroke-width="11" stroke-linecap="round"/><path d="M88 86C100 88 103 74 95 69" fill="none" stroke="${D}" stroke-width="6.4" stroke-linecap="round"/></g>`;
  h += `<path d="M25 33C22 20 23 11 26 8C32 9 40 14 44 20Z" fill="${ear}" ${S}/><path d="M75 33C78 20 77 11 74 8C68 9 60 14 56 20Z" fill="${ear}" ${S}/>`;
  h += `<path d="M29 24C28 18 28 15 29 13C33 15 36 17 38 20Z M71 24C72 18 72 15 71 13C67 15 64 17 62 20Z" fill="#ff9fa8"/>`;
  h += `<path d="${body}" fill="${F}"/>`;
  if (c.pat === 'patches') h += `<path d="M50 17C61 16 68 19 73 24C78 30 80 38 81 45C70 46 58 36 50 17Z" fill="${D}"/><path d="M6 72C8 62 13 54 20 52C30 60 26 78 8 85C5 82 4 77 6 72Z" fill="#5a4a55"/>`;
  if (c.pat === 'points') h += `<ellipse cx="50" cy="45" rx="17" ry="13" fill="${D}" opacity=".55"/>`;
  h += `<path d="M81 46C93 54 98 68 95 80C92 93 74 97 50 97C70 93 84 84 85 70C86 60 84 52 81 46Z" fill="${D}" opacity=".45"/>`;
  h += c.pat === 'tux' ? `<path d="M50 40C60 52 76 60 76 78C76 92 62 96 50 96C38 96 24 92 24 78C24 60 40 52 50 40Z" fill="${c.belly}"/><ellipse cx="50" cy="48" rx="12" ry="8" fill="${c.belly}"/>` : `<ellipse cx="50" cy="77" rx="28" ry="18" fill="${c.belly}"/>`;
  if (c.pat === 'stripes') h += `<path d="M50 19V27M42 20L43 26M58 20L57 26M8 66L18 68M6 76L16 77M92 66L82 68M94 76L84 77" stroke="${D}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  if (c.pat === 'spots') h += `<g fill="${D}"><circle cx="36" cy="25" r="3.5"/><circle cx="62" cy="23" r="4"/><circle cx="15" cy="66" r="4.5"/><circle cx="87" cy="70" r="4"/><circle cx="14" cy="80" r="3"/></g>`;
  if (c.pat === 'craters') h += `<g fill="${D}" opacity=".6"><circle cx="35" cy="25" r="3.5"/><circle cx="64" cy="24" r="5"/><circle cx="14" cy="68" r="5.5"/><circle cx="87" cy="66" r="4"/><circle cx="62" cy="84" r="5"/><circle cx="40" cy="74" r="3.5"/></g>`;
  if (c.pat === 'swirl') h += `<path d="M12 62C20 60 22 70 15 72M88 62C80 60 78 70 85 72M44 21C48 27 54 27 58 21" stroke="${D}" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
  if (c.pat === 'fluff') h += `<path d="M26 56C32 63 38 57 41 63C46 68 54 68 59 63C62 57 68 63 74 56" stroke="${D}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  h += `<path d="${body}" fill="none" ${S}/>`;
  h += `<path d="M10 64C12 58 15 54 20 51" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>`;
  h += `<ellipse cx="35" cy="95" rx="9" ry="4.6" fill="${c.pat === 'points' ? D : c.belly}" ${S}/><ellipse cx="65" cy="95" rx="9" ry="4.6" fill="${c.pat === 'points' ? D : c.belly}" ${S}/>`;
  // face
  const e = o.sleep ? 'closed' : c.eye;
  const two = f => f(37, 1) + f(63, -1);
  let ey = '';
  if (e === 'closed') ey = two(x => `<path d="M${x - 5} 40Q${x} 45 ${x + 5} 40" fill="none" stroke="${eyeInk}" stroke-width="2.8" stroke-linecap="round"/>`);
  else if (e === 'big' || e === 'lash' || e === 'blue') ey = two((x, d) => `<circle cx="${x}" cy="40" r="6.4" fill="${e === 'blue' ? '#3f8fd0' : c.id === 'bean' ? '#fff4c9' : L}"/>${c.id === 'bean' || e === 'blue' ? `<circle cx="${x}" cy="40" r="3.8" fill="${L}"/>` : ''}<circle cx="${x + 2}" cy="37.5" r="2.2" fill="#fff"/>` + (e === 'lash' ? `<path d="M${x - d * 6} 37l${-d * 4}-2.5" stroke="${L}" stroke-width="2.2" stroke-linecap="round"/>` : ''));
  else if (e === 'sleepy') ey = two(x => `<path d="M${x - 5.5} 41Q${x} 36 ${x + 5.5} 41A5.5 4.5 0 0 1 ${x - 5.5} 41Z" fill="${L}"/><path d="M${x - 7} 42Q${x} 34.5 ${x + 7} 42" fill="none" stroke="${L}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x + 1.5}" cy="41" r="1.4" fill="#fff"/>`);
  else if (e === 'grump') ey = two((x, d) => `<circle cx="${x}" cy="41" r="4.6" fill="#ffe39a"/><circle cx="${x}" cy="41.5" r="2.6" fill="${L}"/><path d="M${x - d * 6.5} 34l${d * 13} 4.5" stroke="${L}" stroke-width="3.2" stroke-linecap="round"/>`);
  else if (e === 'star') ey = two(x => `<circle cx="${x}" cy="40" r="6.6" fill="${L}"/><path d="M${x} 35l1.4 3.4 3.6.3-2.8 2.3.9 3.6-3.1-2-3.1 2 .9-3.6-2.8-2.3 3.6-.3z" fill="#ffe27a"/>`);
  else if (e === 'wink') ey = `<circle cx="37" cy="40" r="5" fill="${L}"/><circle cx="38.6" cy="38.2" r="1.7" fill="#fff"/><path d="M58 41Q63 36 68 41" fill="none" stroke="${L}" stroke-width="2.8" stroke-linecap="round"/>`;
  else ey = two(x => `<circle cx="${x}" cy="40" r="4.8" fill="${eyeInk}"/><circle cx="${x + 1.5}" cy="38.2" r="1.6" fill="${eyeInk === L ? '#fff' : L}"/>`);
  if (e === 'mono') ey += `<circle cx="63" cy="40" r="9" fill="#bfe6f5" fill-opacity=".35" stroke="#c9942e" stroke-width="2.6"/><path d="M71 45L78 56" stroke="#c9942e" stroke-width="2"/>`;
  h += `<g class="eyes">${ey}</g>`;
  h += `<g fill="#ff8a94" opacity=".5"><ellipse cx="28" cy="48" rx="5" ry="3"/><ellipse cx="72" cy="48" rx="5" ry="3"/></g>`;
  const mouthInk = ['bean', 'truffle'].includes(c.id) ? '#fff1dc' : L;
  h += `<path d="M46.8 45.5H53.2L50 49.2Z" fill="#ff7f8c" stroke="${L}" stroke-width="1.4" stroke-linejoin="round"/><path d="${c.id === 'meatball' ? 'M44 54Q50 49 56 54' : 'M43 50.5Q46.5 55 50 50Q53.5 55 57 50.5'}" fill="none" stroke="${mouthInk}" stroke-width="2.2" stroke-linecap="round"/>`;
  h += `<path d="M24 45L13 43M24 49L13 51M76 45L87 43M76 49L87 51" stroke="${L}" stroke-width="1.5" stroke-linecap="round" opacity=".55"/>`;
  const A = {
    glasses: `<g fill="#fff" fill-opacity=".25" stroke="#35506b" stroke-width="2.8"><circle cx="37" cy="40" r="9"/><circle cx="63" cy="40" r="9"/><path d="M46 39Q50 36 54 39" fill="none"/></g>`,
    bow: `<path d="M50 61L35 54V69ZM50 61L65 54V69Z" fill="#ef5b6c" ${S}/><circle cx="50" cy="61" r="4" fill="#ffd05c" ${S}/>`,
    chef: `<path d="M34 20C24 16 27 3 38 5C41 -3 59 -3 62 5C73 3 76 16 66 20V26H34Z" fill="#fff" ${S}/><path d="M36 20H64" stroke="#e5d3c5" stroke-width="2.4"/>`,
    beanie: `<path d="M27 25C28 5 72 5 73 25Z" fill="#3fa39b" ${S}/><path d="M25 26Q50 18 75 26" fill="none" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M25 26Q50 18 75 26" fill="none" stroke="#ffd97a" stroke-width="5.6" stroke-linecap="round"/><circle cx="50" cy="7" r="5" fill="#ffd97a" ${S}/>`,
    captain: `<path d="M30 18C28 4 72 4 70 18Z" fill="#fff" ${S}/><path d="M28 18H72V24Q50 30 28 24Z" fill="#274b6d" ${S}/><circle cx="50" cy="14" r="3.4" fill="#ffc94d"/>`,
    crown: `<path d="M34 21L31 5L42 12L50 2L58 12L69 5L66 21Q50 25 34 21Z" fill="#ffcf4a" ${S}/><circle cx="50" cy="15" r="3" fill="#ef5b6c"/>`,
    bandana: `<path d="M24 55Q50 66 76 55L52 79Q50 81 48 79Z" fill="#ef5b6c" ${S}/><g fill="#fff"><circle cx="42" cy="64" r="2"/><circle cx="58" cy="64" r="2"/><circle cx="50" cy="71" r="2"/></g>`,
    phones: `<path d="M22 40C18 2 82 2 78 40" fill="none" stroke="${L}" stroke-width="8"/><path d="M22 40C18 2 82 2 78 40" fill="none" stroke="#4fd0c5" stroke-width="3.6"/><rect x="14" y="33" width="11" height="17" rx="5" fill="#4fd0c5" ${S}/><rect x="75" y="33" width="11" height="17" rx="5" fill="#4fd0c5" ${S}/>`,
    scarf: `<path d="M23 55Q50 68 77 55L78 63Q50 77 22 63Z" fill="#e6a23c" ${S}/><path d="M62 66L70 84L60 87L54 69Z" fill="#e6a23c" ${S}/>`,
    flower: `<g ${S}><g fill="#ff9fc0"><circle cx="70" cy="14" r="5"/><circle cx="79" cy="18" r="5"/><circle cx="76" cy="27" r="5"/><circle cx="66" cy="26" r="5"/><circle cx="62" cy="18" r="5"/></g><circle cx="71" cy="20" r="4" fill="#ffdf6b"/></g>`,
  };
  h += A[c.acc] || '';
  return `<svg class="cat" viewBox="-2 -6 106 108" aria-hidden="true">${h}</svg>`;
}
