// Draws this package's sprites for Civilization II's imported set, as its own are drawn: a tile 64 by 32,
//  shaded with the grain its art has (`shading.js`). Original art, drawn here in code, MIT licensed with the package;
//  nothing is taken from the game's. Run it with node from anywhere; it writes `art/civ2`.
const fs = require('fs'),
  path = require('path');
const { Art, R, smooth } = require('./shading');
const out = path.join(__dirname, '..', 'art', 'civ2');
fs.mkdirSync(out, { recursive: true });
const f = (n) => path.join(out, n + '.png');
// A deposit, and the same one with a mine on it, so the two can be told apart: the mine's way in, in front of it.
const mined = (a, name) => {
  a.diamond();
  a.save(f(name));
  a.poly(
    [
      [12, 14],
      [24, 14],
      [27, 25],
      [10, 25],
    ],
    'rock',
    (u, y) => 0.75 - u * 0.4 - (y - 14) * 0.015,
    0.1
  );
  a.poly(
    [
      [15, 17],
      [22, 17],
      [22, 25],
      [15, 25],
    ],
    'dark',
    () => 0.05
  );
  a.line(14, 17, 14, 25, ['#c79f67', '#9f731f', '#8b5f17']);
  a.line(15, 17, 15, 25, '#4b2b0b');
  a.line(22, 17, 22, 25, ['#af8327', '#8b5f17']);
  a.line(23, 17, 23, 25, '#4b2b0b');
  a.line(12, 15, 25, 15, ['#c79f67', '#af8327', '#8b5f17']);
  a.line(12, 16, 25, 16, '#6b3f13');
  a.line(17, 24, 17, 26, '#979797').line(20, 24, 20, 26, '#979797');
  a.diamond();
  a.save(f(`${name}mined`));
};
{
  // Two horses, one behind the other.
  const a = new Art(64, 32);
  // Each four fifths the size it's laid out at here, so both stand inside the tile.
  const S = 0.8;
  const horse = (X, Y, c, mane) => {
    const at = (x, y) => [X + x * S, Y + y * S],
      line = (x1, y1, x2, y2, colour) =>
        a.line(...at(x1, y1), ...at(x2, y2), colour),
      dark = c === 'grey' ? 0.1 : 0.15;
    [
      [4, 12, 3, 20],
      [7, 13, 8, 20],
      [16, 12, 15, 20],
      [19, 12, 20, 19.5],
    ].forEach(([x1, y1, x2, y2], i) => {
      const [x, y] = at(x2, y2).map(Math.round);
      line(x1, y1, x2, y2, R[c][i % 2 ? 2 : 4]);
      line(x1 + 1.25, y1, x2 + 1.25, y2 - 1, R[c][i % 2 ? 1 : 3]);
      a.px(x, y, '#0b0b0b').px(x + 1, y, '#0b0b0b');
    });
    const coat = (u, v) => 0.6 - dark - v * 0.4 - u * 0.1;
    a.ell(...at(11, 9.5), 9.5 * S, 4.4 * S, c, coat);
    a.ell(...at(5, 9), 4.5 * S, 4.3 * S, c, coat);
    a.poly(
      [at(14, 9), at(19, 1), at(22, 1), at(21, 10), at(18, 13)],
      c,
      (u) => 0.85 - dark - u * 0.35
    );
    a.poly(
      [at(19, 0), at(22, 0), at(27, 4), at(26, 6.5), at(24, 6.5), at(20, 4.5)],
      c,
      (u) => 0.8 - dark - u * 0.1
    );
    a.px(...at(20, -1), R[c][4]);
    a.px(...at(22.5, 2), '#000000').px(...at(26, 5), '#131313');
    line(19, -0.5, 14, 7, mane);
    line(18, 0.5, 13, 7, mane);
    line(1, 7, -0.5, 14, mane);
    line(2, 7, 0.5, 13, mane);
  };
  horse(25, 3, 'brown', '#0b0b0b');
  a.shadow(37, 19.5, 9, 1.4);
  horse(15.5, 8.5, 'grey', '#434343');
  a.shadow(25, 24.5, 8, 1.2);
  a.diamond();
  a.save(f('horses'));
}
{
  // Iron: ingots in a stack.
  const a = new Art(64, 32);
  const bar = (x, y) => {
    a.poly(
      [
        [x, y + 3],
        [x + 3, y],
        [x + 14, y],
        [x + 11, y + 3],
      ],
      'steel',
      (u) => 0.74 - u * 0.22,
      0.06
    );
    a.poly(
      [
        [x, y + 3],
        [x + 11, y + 3],
        [x + 12, y + 8],
        [x - 1, y + 8],
      ],
      'steel',
      (u, yy) => 0.46 - u * 0.14 - (yy - y - 3) * 0.05,
      0.05
    );
    a.poly(
      [
        [x + 11, y + 3],
        [x + 14, y],
        [x + 15, y + 5],
        [x + 12, y + 8],
      ],
      'steel',
      () => 0.22,
      0.06
    );
    a.line(x, y + 3, x + 10, y + 3, ['#f7f7f7', '#b7b7b7', '#7b7b7b']);
    a.px(x + 3, y + 6, '#a75f23')
      .px(x + 4, y + 6, '#774717')
      .px(x + 8, y + 5, '#774717');
  };
  a.shadow(33, 23, 17, 2.2);
  bar(18, 15);
  bar(33, 15);
  bar(25.5, 8);
  mined(a, 'iron');
}
{
  // Coal: a pit's cart, heaped.
  const a = new Art(64, 32);
  a.line(19, 24, 44, 24, '#5b5b5b');
  a.line(20, 25, 43, 25, '#1b1b1b');
  for (let x = 22; x < 42; x += 5) a.line(x, 25, x + 2, 26, '#4b2b0b');
  for (let y = 3; y < 13; y++)
    for (let x = 19; x < 46; x++) {
      const t = 1 - Math.abs(x - 32) / 14;
      if (y > 11 - t * 8 + (smooth(x / 2, 0, 71) - 0.5) * 4)
        a.px(
          x,
          y,
          a.tone(
            'dark',
            0.15 + smooth(x / 1.8, y / 1.8, 72) * 0.75 - (x - 19) * 0.008,
            x,
            y,
            0.15
          )
        );
    }
  [
    [24, 8],
    [29, 5],
    [34, 7],
    [38, 9],
    [31, 9],
  ].forEach(([x, y]) => a.px(x, y, '#979797').px(x + 1, y, '#5b5b5b'));
  a.poly(
    [
      [18, 11],
      [46, 11],
      [42, 21],
      [22, 21],
    ],
    'wood',
    (u, y) => 0.9 - u * 0.55 - ((y - 11) % 4 === 3 ? 0.3 : 0),
    0.06
  );
  a.line(18, 11, 45, 11, ['#979797', '#5b5b5b', '#333333']);
  a.line(25, 12, 26, 20, '#434343');
  a.line(38, 12, 37, 20, '#232323');
  [
    [25, 22],
    [38, 22],
  ].forEach(([x, y]) => {
    a.ell(
      x + 0.5,
      y + 0.5,
      3,
      3,
      'steel',
      (u, v) => (Math.hypot(u, v) < 0.35 ? 0.75 : 0.3 - u * 0.12),
      0.04
    );
  });
  mined(a, 'coal');
}
{
  // Oil: a seep, welling up black out of the ground. The derrick comes with an Oil Well.
  const a = new Art(64, 32);
  for (const [x, y, rx, ry] of [
    [32, 20, 14, 5.2],
    [22, 21, 6, 2.6],
    [43, 17, 6, 2.4],
  ])
    a.ell(
      x,
      y,
      rx,
      ry,
      'dark',
      (u, v, px, py) => 0.08 + smooth(px / 2.4, py / 1.3, 81) * 0.42 - v * 0.08,
      0.08
    );
  // What wells up in the middle, and the light on it.
  a.ell(32, 15, 4, 4.6, 'dark', (u, v) => 0.42 - u * 0.3 - v * 0.2, 0.06);
  a.ell(32, 11, 2, 3, 'dark', (u) => 0.45 - u * 0.3, 0.06);
  for (const [x, y, c] of [
    [30, 10, '#979797'],
    [30, 11, '#7b7b7b'],
    [29, 13, '#b7b7b7'],
    [29, 14, '#979797'],
    [30, 13, '#5b5b7b'],
    [24, 20, '#7b7b97'],
    [25, 20, '#5b5b7b'],
    [37, 21, '#7b7b97'],
    [38, 21, '#979797'],
    [39, 21, '#5b5b7b'],
    [44, 16, '#7b7b97'],
    [45, 16, '#5b5b7b'],
  ])
    a.px(x, y, c);
  a.diamond();
  a.save(f('oil'));
}
{
  // Uranium: green crystals out of dark rock.
  const a = new Art(64, 32);
  a.shadow(33, 23.5, 14, 2.8);
  for (const [x, y, rx, ry] of [
    [26, 22, 7, 3.6],
    [38, 22, 7.5, 4],
    [32, 23, 9, 3.6],
  ])
    a.ell(
      x,
      y,
      rx,
      ry,
      'rock',
      (u, v, X, Y) =>
        0.4 - u * 0.25 - v * 0.3 + (smooth(X / 2, Y / 2, 91) - 0.5) * 0.4,
      0.1
    );
  const c = (x, y, w, h, k) => {
    a.poly(
      [
        [x, y + 3],
        [x + w * 0.4, y],
        [x + w, y + 2.5],
        [x + w + k, y + h],
        [x + k, y + h],
      ],
      'glow',
      (u) => (u < 0.3 ? 0.98 : u < 0.62 ? 0.72 : 0.3),
      0.05
    );
  };
  c(35, 7, 5, 15, 1);
  c(23, 10, 4, 12, -0.5);
  c(28, 2, 6, 20, 0.5);
  c(41, 13, 4, 9, 1);
  c(20, 16, 3, 6, -0.5);
  mined(a, 'uranium');
}
// Rails between posts, for a Camp, its near side lit and its foot in shade.
const rails = (a, points) =>
  points.slice(1).forEach(([x2, y2], i) => {
    const [x1, y1] = points[i],
      posts = Math.max(1, Math.round(Math.abs(x2 - x1) / 6));

    [5, 2].forEach((up) => {
      a.line(x1, y1 - up, x2, y2 - up, ['#9f731f', '#8b5f17', '#af8327']);
      a.line(x1, y1 - up + 1, x2, y2 - up + 1, '#4b2b0b');
    });
    for (let post = 0; post <= posts; post++) {
      const x = Math.round(x1 + ((x2 - x1) * post) / posts),
        y = Math.round(y1 + ((y2 - y1) * post) / posts);

      a.line(x, y - 7, x, y, ['#af8327', '#8b5f17', '#6b3f13']);
      a.line(x + 1, y - 6, x + 1, y, '#2b1b00');
      a.px(x + 2, y, '#131313');
    }
  });
{
  // The Camp: rails round the diamond's edge, its animals in the middle, and a hide tent in its left corner.
  const a = new Art(64, 32);
  rails(a, [
    [20, 11],
    [31, 6],
  ]);
  rails(a, [
    [42, 10],
    [56, 17],
  ]);
  a.shadow(14, 19.5, 9, 1.4);
  a.poly(
    [
      [13, 8],
      [15, 8],
      [22, 19],
      [6, 19],
    ],
    'sand',
    (u, y) => 1.02 - u * 0.65 - y * 0.012
  );
  a.poly(
    [
      [13.5, 13],
      [15, 13],
      [17, 19],
      [11, 19],
    ],
    'dark',
    () => 0.15
  );
  a.line(12, 7, 15, 10, '#4b2b0b').line(16, 7, 13, 10, '#6b3f13');
  for (let x = 10; x < 19; x++)
    if (x < 13 || x > 15) a.px(x, 14, x % 2 ? '#970000' : '#c79f67');
  rails(a, [
    [31, 30],
    [56, 17],
  ]);
  a.diamond();
  a.save(f('camp'));
}
{
  // The Oil Well: a lattice derrick, its engine house beside it.
  const a = new Art(64, 32),
    top = 2,
    foot = 24,
    side = (y) => 1.5 + ((y - top) / (foot - top)) * 7;
  a.shadow(35, 25, 16, 2.6);
  a.poly(
    [
      [20, 24],
      [44, 24],
      [46, 27],
      [18, 27],
    ],
    'wood',
    (u, y) => 0.85 - u * 0.4 - (y - 24) * 0.12
  );
  [
    [2, 8],
    [8, 13],
    [13, 18],
    [18, 24],
  ].forEach(([y1, y2]) => {
    a.line(32 - side(y1), y1, 32 + side(y2), y2, '#4b4b4b');
    a.line(32 + side(y1), y1, 32 - side(y2), y2, '#636363');
    a.line(32 - side(y2), y2, 32 + side(y2), y2, ['#b7b7b7', '#7b7b7b']);
  });
  for (let y = top; y <= foot; y++) {
    a.px(32 - side(y), y, '#d7d7d7').px(33 - side(y), y, '#7b7b7b');
    a.px(31 + side(y), y, '#636363').px(32 + side(y), y, '#333333');
  }
  a.line(29, 1, 35, 1, ['#d7d7d7', '#979797', '#4b4b4b']);
  a.line(30, 0, 34, 0, '#636363');
  a.line(32, 2, 32, 15, '#232323').px(32, 16, '#ef9f07').px(32, 17, '#9f731f');
  // The engine house.
  a.poly(
    [
      [42, 18],
      [51, 18],
      [51, 24],
      [42, 24],
    ],
    'ochre',
    (u) => 0.75 - u * 0.4
  );
  a.poly(
    [
      [43, 15],
      [50, 15],
      [53, 18],
      [41, 18],
    ],
    'steel',
    (u) => 0.75 - u * 0.4
  );
  a.line(45, 21, 45, 23, '#131313').line(46, 21, 46, 23, '#131313');
  a.diamond();
  a.save(f('oilwell'));
}
