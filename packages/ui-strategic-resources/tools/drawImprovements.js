// Draws the Camp and the Oil Well for the pixel-art packs and Civilization's imported set: a pack's tile each, drawn over
//  the square's terrain and whatever lies on it, as its mine is. So the Camp is a corral, its rails round the tile's
//  edge and a tent in a corner, with its animals seen in the middle, and the Oil Well is a derrick, narrow enough to see
//  the land round it. Original art, drawn here in code, MIT licensed with the package; nothing is taken from any game's.
//  Civilization II's are in `drawCiv2.js`, shaded as its own are. Run it with node from anywhere.
const fs = require('fs'),
  path = require('path');
const { Art } = require('./shading');

const art = (dir, name) => {
  const to = path.join(__dirname, '..', 'art', dir);

  fs.mkdirSync(to, { recursive: true });

  return path.join(to, `${name}.png`);
};

const K = '#1a1410', // outline
  WOOD = '#a06a34',
  WOOD_DARK = '#5e3a1a',
  STEEL = '#8a93a0',
  STEEL_LIGHT = '#c6ccd4',
  STEEL_DARK = '#4a525e';

const tent = {
  colours: {
    k: K,
    p: WOOD_DARK,
    L: '#ecc98c',
    s: '#c8975a',
    S: '#8f6234',
    o: '#2c1d12',
    r: '#b0402c',
  },
  rows: [
    '....p...p....',
    '.....pkp.....',
    '.....kLk.....',
    '....kLLsk....',
    '....kLLsk....',
    '...kLLLsSk...',
    '...krrrrrk...',
    '..kLLLksSSk..',
    '..kLLkoksSk..',
    '.kLLLkoksSSk.',
    '.kLLkoooksSk.',
    'kLLLkoooksSSk',
    'kkkkkkkkkkkkk',
  ],
};

// Rails between posts, from point to point along `points`, each post standing `height` over its foot.
const fence = (a, points, height = 5, gap = 5) => {
  points.slice(1).forEach(([x2, y2], i) => {
    const [x1, y1] = points[i],
      length = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)),
      posts = Math.max(1, Math.round(length / gap)),
      at = (t) => [
        Math.round(x1 + (x2 - x1) * t),
        Math.round(y1 + (y2 - y1) * t),
      ];

    [height - 1, Math.floor(height / 2) - 1].forEach((up) => {
      a.line(x1, y1 - up, x2, y2 - up, WOOD);
      a.line(x1, y1 - up + 1, x2, y2 - up + 1, K);
    });

    for (let post = 0; post <= posts; post++) {
      const [x, y] = at(post / posts);

      a.line(x, y - height, x, y, WOOD_DARK);
      a.px(x, y - height, WOOD);
      a.px(x + 1, y, K);
    }
  });
};

// A lattice tower, its feet `half` either side of `cx` at `foot`, up to `top`, on a plank floor.
const derrick = (a, cx, top, foot, half) => {
  const tall = foot - top,
    side = (y) => Math.max(1, Math.round(half * ((y - top) / tall)));

  // Its floor.
  for (let x = cx - half - 2; x <= cx + half + 2; x++) {
    a.px(x, foot, WOOD)
      .px(x, foot + 1, WOOD_DARK)
      .px(x, foot + 2, K);
  }

  // Braces, each stage crossed, then the legs over them.
  const stages = Math.max(2, Math.round(tall / 6));

  for (let stage = 0; stage < stages; stage++) {
    const y1 = Math.round(top + (tall * stage) / stages),
      y2 = Math.round(top + (tall * (stage + 1)) / stages);

    a.line(cx - side(y1), y1, cx + side(y2), y2, STEEL_DARK);
    a.line(cx + side(y1), y1, cx - side(y2), y2, STEEL_DARK);
    a.line(cx - side(y2), y2, cx + side(y2), y2, STEEL);
  }

  for (let y = top; y <= foot; y++) {
    a.px(cx - side(y) - 1, y, K).px(cx + side(y) + 1, y, K);
    a.px(cx - side(y), y, STEEL_LIGHT).px(cx + side(y), y, STEEL);
  }

  // The crown at its top, and what it hangs from it.
  for (let x = cx - 2; x <= cx + 2; x++) {
    a.px(x, top - 1, x === cx - 2 || x === cx + 2 ? K : STEEL_LIGHT);
    a.px(x, top - 2, K);
  }
  a.line(cx, top, cx, top + Math.round(tall * 0.55), K);
  a.px(cx, top + Math.round(tall * 0.55) + 1, '#e0a030');
};

const packs = {
  '': {
    size: [32, 32],
    camp: (a) => {
      fence(a, [
        [2, 8],
        [17, 8],
      ]);
      fence(a, [
        [30, 17],
        [30, 30],
      ]);
      fence(a, [
        [18, 30],
        [30, 30],
      ]);
      a.rows(18, 1, tent.colours, tent.rows);
    },
    oilwell: (a) => derrick(a, 18, 4, 26, 6),
  },
  hex: {
    size: [32, 36],
    camp: (a) => {
      fence(a, [
        [3, 14],
        [10, 10],
      ]);
      fence(a, [
        [16, 33],
        [29, 26],
      ]);
      fence(a, [
        [30, 18],
        [30, 26],
      ]);
      a.rows(11, 2, tent.colours, tent.rows);
    },
    oilwell: (a) => derrick(a, 17, 7, 28, 6),
  },
  iso: {
    size: [64, 32],
    camp: (a) => {
      fence(a, [
        [33, 30],
        [60, 17],
      ]);
      fence(a, [
        [6, 17],
        [17, 12],
      ]);
      fence(a, [
        [43, 10],
        [60, 17],
      ]);
      a.rows(23, 1, tent.colours, tent.rows);
    },
    oilwell: (a) => derrick(a, 34, 4, 24, 6),
  },
};

Object.entries(packs).forEach(([dir, { size, ...drawings }]) =>
  Object.entries(drawings).forEach(([name, draw]) => {
    const a = new Art(...size);

    draw(a);

    if (dir === 'iso') {
      a.diamond();
    }

    a.save(art(dir, name));
  })
);
