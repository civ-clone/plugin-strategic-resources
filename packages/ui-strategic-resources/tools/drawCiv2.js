// Draws this package's sprites for Civilization II's imported set, as its own are drawn: a tile 64 by 32,
//  shaded with the grain its art has (`shading.js`). Original art, drawn here in code, MIT licensed with the package;
//  nothing is taken from the game's. Run it with node from anywhere; it writes `art/civ2`.
const fs = require('fs'),
  path = require('path');
const { Art, R, smooth } = require('./shading');
const out = path.join(__dirname, '..', 'art', 'civ2');
fs.mkdirSync(out, { recursive: true });
const f = (n) => path.join(out, n + '.png');
{
  // Two horses, one behind the other.
  const a = new Art(64, 32);
  const horse = (X, Y, c, mane) => {
    const p = (l) => l.map(([x, y]) => [x + X, y + Y]);
    [
      [3, 12, 2, 20],
      [6, 13, 7, 20],
      [16, 12, 15, 20],
      [18, 12, 20, 19],
    ].forEach(([x1, y1, x2, y2], i) => {
      a.line(X + x1, Y + y1, X + x2, Y + y2, R[c][i % 2 ? 2 : 4]);
      a.line(X + x1 + 1, Y + y1, X + x2 + 1, Y + y2 - 1, R[c][i % 2 ? 1 : 3]);
      a.px(X + x2 + 0, Y + y2, '#0b0b0b');
      a.px(X + x2 + 1, Y + y2, '#0b0b0b');
    });
    a.ell(
      X + 11,
      Y + 9.5,
      9.5,
      4.4,
      c,
      (u, v) => (c === 'grey' ? 0.48 : 0.58) - v * 0.4 - u * 0.1
    );
    a.ell(
      X + 5,
      Y + 9,
      4.5,
      4.3,
      c,
      (u, v) => (c === 'grey' ? 0.5 : 0.6) - v * 0.4 - u * 0.1
    );
    a.poly(
      p([
        [14, 9],
        [19, 1],
        [22, 1],
        [21, 10],
        [18, 13],
      ]),
      c,
      (u, y) => (c === 'grey' ? 0.72 : 0.85) - u * 0.35
    );
    a.poly(
      p([
        [19, 0],
        [22, 0],
        [27, 4],
        [26, 6],
        [24, 6],
        [20, 4],
      ]),
      c,
      (u, y) => (c === 'grey' ? 0.75 : 0.85) - u * 0.1 - (y - Y) * 0.05
    );
    a.px(X + 20, Y - 1, R[c][4]).px(X + 21, Y - 1, R[c][2]);
    a.px(X + 22, Y + 2, '#000000').px(X + 26, Y + 5, '#131313');
    a.line(X + 19, Y - 1, X + 14, Y + 7, mane);
    a.line(X + 18, Y, X + 13, Y + 7, mane);
    a.line(X + 1, Y + 7, X - 1, Y + 14, mane);
    a.line(X + 2, Y + 7, X, Y + 13, mane);
  };
  horse(28, 2, 'horse', '#131313');
  a.shadow(39, 22.5, 12, 1.6);
  horse(11, 9, 'grey', '#434343');
  a.shadow(22, 29.5, 13, 1.7);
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
  a.shadow(33, 27, 18, 2.6);
  bar(18, 19);
  bar(33, 19);
  bar(25.5, 12);
  a.save(f('iron'));
}
{
  // Coal: a pit's cart, heaped.
  const a = new Art(64, 32);
  a.line(14, 28, 50, 28, '#5b5b5b');
  a.line(14, 29, 50, 29, '#1b1b1b');
  for (let x = 16; x < 50; x += 5) a.line(x, 29, x + 2, 30, '#4b2b0b');
  for (let y = 7; y < 17; y++)
    for (let x = 19; x < 46; x++) {
      const t = 1 - Math.abs(x - 32) / 14;
      if (y > 15 - t * 8 + (smooth(x / 2, 0, 71) - 0.5) * 4)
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
    [24, 12],
    [29, 9],
    [34, 11],
    [38, 13],
    [31, 13],
  ].forEach(([x, y]) => a.px(x, y, '#979797').px(x + 1, y, '#5b5b5b'));
  a.poly(
    [
      [18, 15],
      [46, 15],
      [42, 25],
      [22, 25],
    ],
    'wood',
    (u, y) => 0.9 - u * 0.55 - ((y - 15) % 4 === 3 ? 0.3 : 0),
    0.06
  );
  a.line(18, 15, 45, 15, ['#979797', '#5b5b5b', '#333333']);
  a.line(25, 16, 26, 24, '#434343');
  a.line(38, 16, 37, 24, '#232323');
  [
    [25, 26],
    [38, 26],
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
  a.save(f('coal'));
}
{
  // Oil: a wooden derrick over a black pool.
  const a = new Art(64, 32);
  a.ell(
    32,
    27,
    13,
    3.2,
    'dark',
    (u, v, x, y) => 0.12 + smooth(x / 2, y, 81) * 0.4,
    0.1
  );
  a.px(26, 26, '#5b5b5b')
    .px(27, 26, '#979797')
    .px(28, 26, '#5b5b5b')
    .px(38, 28, '#4b4b5b');
  const w = (x1, y1, x2, y2, c) => a.line(x1, y1, x2, y2, c);
  for (let i = 0, y = 25; i < 5; i++) {
    const y2 = y - 4.6,
      s = (q) => 2 + (q - 2) * 0.3;
    w(32 - s(y), y, 32 + s(y2), y2, '#4b2b0b');
    w(32 + s(y), y, 32 - s(y2), y2, '#6b3f13');
    w(32 - s(y), y, 32 + s(y), y, ['#af8327', '#6b3f13']);
    y = y2;
  }
  w(32, 2, 32, 26, '#333333');
  w(30, 2, 23, 27, ['#bf972f', '#8b5f17']);
  w(34, 2, 41, 27, ['#6b3f13', '#4b2b0b']);
  w(31, 2, 24, 27, '#4b2b0b');
  w(29, 2, 35, 2, '#9f731f');
  w(30, 1, 34, 1, '#4b2b0b');
  w(31, 0, 33, 0, '#333333');
  a.save(f('oil'));
}
{
  // Uranium: green crystals out of dark rock.
  const a = new Art(64, 32);
  a.shadow(33, 26, 16, 3.5);
  for (const [x, y, rx, ry] of [
    [26, 24, 7, 4],
    [38, 24, 8, 4.5],
    [32, 25, 9, 4],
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
  c(35, 9, 5, 15, 1);
  c(23, 12, 4, 12, -1.5 + 1);
  c(28, 4, 6, 20, 0.5);
  c(41, 15, 4, 9, 1);
  c(20, 18, 3, 6, -0.5);
  a.save(f('uranium'));
}
