// Draws this package's sprites for Civilization's imported set, as its own are drawn: a special 15 by 15, in flat
//  colours. Original art, drawn here a letter a pixel, MIT licensed with the package; nothing is taken from the game's.
//  Run it with node from anywhere; it writes `art/civ1`.
const fs = require('fs'),
  path = require('path'),
  write = require('./writeSprite');
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// The colours, by letter; the second part are the land's.
const P = Object.fromEntries(
  Object.entries({
    k: '#000000',
    d: '#4c4c4c',
    g: '#88888c',
    w: '#e8e8e8',
    b: '#8c5828',
    s: '#c89860',
    r: '#802014',
    B: '#304cb0',
    t: '#00a8a8',
    c: '#0ce0e8',
    y: '#fcfc94',
    G: '#2c7800',
    L: '#60e064',
    p: '#788cfc',
    // the land's
    n: '#202020',
    e: '#343434',
    f: '#606060',
    h: '#a4a4a4',
    H: '#d0d0d0',
    m: '#587020',
    M: '#709030',
    l: '#6cb054',
    o: '#547c18',
    j: '#184400',
    i: '#606cc8',
    O: '#e07820',
    R: '#b04818',
    q: '#5c2010',
    z: '#bcb454',
    P: '#d86088',
    u: '#9048a8',
  }).map(([a, b]) => [a, hex(b)])
);
P['.'] = null;
const out = path.join(__dirname, '..', 'art', 'civ1');
fs.mkdirSync(out, { recursive: true });
const put = (name, rows, w, h = w) =>
  write(path.join(out, name + '.png'), P, rows, w, h);
const res = (name, rows) => put(name, rows, 15);
// A deposit a mine is on, so it can be told from one without: the same picture, the mine's way in over its corner.
const ADIT = [
  '..kkkk..',
  '.kssssk.',
  'kssbbssk',
  'ksbkkbsk',
  'ksbkkbsk',
  'ksbkkbsk',
  'kkkkkkkk',
];
const mined = (name, rows) => {
  res(name, rows);
  res(
    `${name}mined`,
    rows.map((row, y) =>
      [...row]
        .map((letter, x) => {
          const over = ADIT[y - 8]?.[x] ?? '.';

          return over === '.' ? letter : over;
        })
        .join('')
    )
  );
};
res('horses', [
  '...............',
  '..........k.k..',
  '.........wkww..',
  '........dwwkww.',
  '.......ddwwwwww',
  '.d....dddww.ww.',
  'dd.wwwwwdww....',
  'd.wwwwwwwww....',
  'd.wwwwwwwwg....',
  '..wwwwwwwgg....',
  '.ww.ggg..ww....',
  '.w..g.g...ww...',
  'ww.g...g...w...',
  'g..d...d...gg..',
  '...............',
]);
mined('iron', [
  '...............',
  '...............',
  '.....wwwww.....',
  '....whhhhgk....',
  '....hgggggk....',
  '....ggggggk....',
  '....kkkkkkk....',
  '.wwwww.wwwww...',
  'whhhhgwhhhhgk..',
  'hgggggkgggggk..',
  'ggggggkgggggk..',
  'kkkkkkkkkkkkk..',
  '...............',
  '...............',
  '...............',
]);
mined('coal', [
  '...............',
  '...............',
  '.....kkk.......',
  '...kkgdkkkk....',
  '..kkgkkkkgdkk..',
  '.kkkkkgkkkkkkk.',
  '.kbbbbbbbbbbbk.',
  '.kbsbbbsbbbskk.',
  '.kkbsbbsbbsbk..',
  '..kbbbbbbbbbk..',
  '..kkkkkkkkkkk..',
  '...kgk...kgk...',
  '...kkk...kkk...',
  'gggggggggggggg.',
  '...............',
]);
// A seep in the ground: the derrick comes with an Oil Well.
res('oil', [
  '...............',
  '...............',
  '.......k.......',
  '......kk.......',
  '......kgk......',
  '.....kgkk......',
  '.....kkkk......',
  '......kk...k...',
  '...kkkkkkkkk...',
  '.kkkkgddkkkkkk.',
  '.kkkgdkkkkdkkk.',
  'kkkkkkkkkkgdkk.',
  '..kkkkkkkkkkk..',
  '....kkkk.kk....',
  '...............',
]);
mined('uranium', [
  '...............',
  '......k........',
  '.....kLk.......',
  '.....kLk..k....',
  '....kyLGk.kk...',
  '....kyLGkkLk...',
  '..k.kyLGkyLGk..',
  '.kLkkyLGkyLGk..',
  '.kyLkyLGkyLGk..',
  '.kyLGkLGkyLGk..',
  'kkyLGkLGkLGkdk.',
  'kdkLGkLGkGkddk.',
  '.kddkkkkkkddk..',
  '..kkkkkkkkkk...',
  '...............',
]);
// Built over the square, as its mine is: the Camp's rails round the edge with its animals in the middle, and a tent.
const sq = (name, rows) => put(name, rows, 16);
sq('camp', [
  '...k............',
  '..ksk.....b..b..',
  '..ksk.ssssssssss',
  '.ksswk....b..b..',
  '.ksksk..........',
  'kskkssk.........',
  'kkkkkkk.........',
  '................',
  '...............b',
  'b..............s',
  's..............b',
  'b..............s',
  's...b..b..b..b.b',
  'bssssssssssssssb',
  'b...b..b..b..b.b',
  '................',
]);
sq('oilwell', [
  '......kkkk......',
  '......khhk......',
  '......k..k......',
  '.....khkkhk.....',
  '.....kh.hgk.....',
  '.....khkkgk.....',
  '....kh.kk.gk....',
  '....khk..kgk....',
  '....khhhhhgk....',
  '...kh.k..k.gk...',
  '...kh..kk..gk...',
  '...khkk..kkgk...',
  '..khhhhhhhhhgk..',
  '..kbbbbbbbbbbk..',
  '..kkkkkkkkkkkkk.',
  '............kkk.',
]);
