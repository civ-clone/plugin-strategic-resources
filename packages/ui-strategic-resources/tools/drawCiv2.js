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
  a.diamond();
  a.save(f('iron'));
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
  a.diamond();
  a.save(f('coal'));
}
{
  // Oil: a wooden derrick over a black pool.
  const a = new Art(64, 32);
  a.ell(
    32,
    25.5,
    11,
    2.8,
    'dark',
    (u, v, x, y) => 0.12 + smooth(x / 2, y, 81) * 0.4,
    0.1
  );
  a.px(27, 26, '#5b5b5b').px(28, 26, '#979797').px(29, 26, '#5b5b5b');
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
  w(30, 2, 23, 25, ['#bf972f', '#8b5f17']);
  w(34, 2, 41, 25, ['#6b3f13', '#4b2b0b']);
  w(31, 2, 24, 25, '#4b2b0b');
  w(29, 2, 35, 2, '#9f731f');
  w(30, 1, 34, 1, '#4b2b0b');
  w(31, 0, 32, 0, '#333333');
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
  a.diamond();
  a.save(f('uranium'));
}
