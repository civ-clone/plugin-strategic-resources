// A small painter for Civilization II's look: shapes shaded along a ramp of colours, with the grain its art has.
const write = require('./writeSprite');
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const R = Object.fromEntries(
  Object.entries({
    brown: '#2b1b00 #3b2307 #4b2b0b #5b330f #6b3f13 #774717 #97571f #a75f23',
    skin: '#774717 #a75f23 #c76f2b #cf9773 #ebb38f #f7cbaf',
    white: '#5b5b5b #7b7b7b #979797 #b7b7b7 #d7d7d7 #e7e7e7 #ffffff',
    cream: '#473f23 #736347 #978367 #bba787 #c7b797 #fff3cf #ffffff',
    blue: '#00005f #0b0b6f #232b87 #37479f #3b4bbf #5367bf #677fd7',
    red: '#3b0000 #5f0000 #870000 #970000 #c70000 #d70000 #e70000',
    gold: '#774717 #9f731f #bf972f #ef9f07 #f3b707 #fbe700 #ffff00',
    wood: '#2b1b00 #4b2b0b #6b3f13 #8b5f17 #9f731f #af8327',
    steel:
      '#1b1b1b #333333 #4b4b4b #636363 #7b7b7b #979797 #b7b7b7 #d7d7d7 #f7f7f7',
    dark: '#000000 #0b0b0b #131313 #232323 #333333 #434343 #5b5b5b',
    rock: '#1b1b1b #332f13 #3f371b #53472f #5f5337 #736347 #877357 #978367 #a79373 #bba787 #c7b797',
    snow: '#4b4b4b #5b5b7b #7b7b97 #979797 #b7b7b7 #c7c7c7 #d7d7d7 #f7f7f7 #ffffff',
    bluerock: '#1b1b2b #2b2b43 #3b3b5b #4b4f73 #5f6787 #777f9b #8f97af #a7afc3',
    lava: '#0b0b0b #131313 #1b1b1b #232323 #2b2b2b #3b3b3b #4b4b4b #5b5b5b #6b6b6b',
    green: '#073b00 #134b0b #1f5b0f #236313 #2f7317 #377b17 #3f8b1f #47931f',
    olive:
      '#1f1f00 #3f371b #474f23 #535b33 #636b37 #6f7737 #7f833b #8b8f3f #9b9b3f',
    sand: '#4b2b0b #5b330f #774717 #975b27 #a7733b #b78b53 #c79f67 #d7b77f',
    ochre: '#3b1700 #5b1f07 #7b2f0b #97430f #b75717 #cb6b23 #db8337 #eb9b4b',
    water:
      '#004367 #074f73 #176f8b #1f7b93 #278fa7 #2f9baf #37afbf #3fbbc7 #87dfd7',
    glow: '#0b3b07 #1f5b0f #2f8b17 #3fb31f #5fd72f #97f34f #dfffa7',
    horse: '#1f1f00 #3b2307 #5b330f #774717 #8b5f17 #a75f23 #b76727 #cf9773',
    grey: '#232323 #434343 #636363 #878787 #a7a7a7 #c7c7c7 #e7e7e7 #ffffff',
  }).map(([k, v]) => [k, v.split(' ').map(rgb)])
);
const hash = (x, y, s = 0) => {
  let n = Math.imul(x * 374761393 + y * 668265263 + s * 982451653, 1);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const smooth = (x, y, s = 0) => {
  const a = Math.floor(x),
    b = Math.floor(y),
    u = x - a,
    v = y - b,
    f = (t) => t * t * (3 - 2 * t),
    m = (p, q, t) => p + (q - p) * t;
  return m(
    m(hash(a, b, s), hash(a + 1, b, s), f(u)),
    m(hash(a, b + 1, s), hash(a + 1, b + 1, s), f(u)),
    f(v)
  );
};
const fbm = (x, y, s = 0) =>
  smooth(x, y, s) * 0.55 +
  smooth(x * 2.1, y * 2.1, s + 7) * 0.3 +
  smooth(x * 4.3, y * 4.3, s + 13) * 0.15;
class Art {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.g = Array.from({ length: h }, () => Array(w).fill(null));
  }
  px(x, y, c) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h)
      this.g[y][x] = c === null ? null : typeof c === 'string' ? rgb(c) : c;
    return this;
  }
  tone(name, t, x, y, grain = 0.12) {
    const r = R[name];
    t += (hash(x, y, 3) - 0.5) * grain * 2;
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  }
  poly(pts, name, shade, grain) {
    for (let y = 0; y < this.h; y++) {
      const cy = y + 0.5,
        X = [];
      pts.forEach(([x1, y1], i) => {
        const [x2, y2] = pts[(i + 1) % pts.length];
        if ((y1 <= cy && y2 > cy) || (y2 <= cy && y1 > cy))
          X.push(x1 + ((cy - y1) / (y2 - y1)) * (x2 - x1));
      });
      X.sort((a, b) => a - b);
      for (let i = 0; i + 1 < X.length; i += 2)
        for (
          let x = Math.round(X[i]);
          x < Math.max(Math.round(X[i + 1]), Math.round(X[i]) + 1);
          x++
        ) {
          const u = (x + 0.5 - X[i]) / Math.max(1, X[i + 1] - X[i]);
          const t = shade ? shade(u, y, x) : 0.8 - u * 0.6;
          this.px(
            x,
            y,
            typeof t === 'number' ? this.tone(name, t, x, y, grain) : t
          );
        }
    }
    return this;
  }
  ell(cx, cy, rx, ry, name, shade, grain) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x + 0.5 - cx) / rx,
          v = (y + 0.5 - cy) / ry;
        if (u * u + v * v <= 1) {
          const t = shade ? shade(u, v, x, y) : 0.62 - u * 0.35 - v * 0.3;
          this.px(
            x,
            y,
            typeof t === 'number' ? this.tone(name, t, x, y, grain) : t
          );
        }
      }
    return this;
  }
  line(x1, y1, x2, y2, c) {
    const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (let i = 0; i <= n; i++)
      this.px(
        Math.round(x1 + ((x2 - x1) * i) / n),
        Math.round(y1 + ((y2 - y1) * i) / n),
        Array.isArray(c) && typeof c[0] === 'string'
          ? c[Math.floor((i / (n + 1)) * c.length)]
          : c
      );
    return this;
  }
  // The ground's shadow: near black, its edge ragged.
  shadow(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x + 0.5 - cx) / rx,
          v = (y + 0.5 - cy) / ry;
        if (u * u + v * v <= 1 - hash(x, y, 9) * 0.35 && !(this.g[y] ?? [])[x])
          this.px(x, y, R.dark[1 + Math.floor(hash(x, y, 5) * 3)]);
      }
    return this;
  }
  rows(x0, y0, map, rows) {
    rows.forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (c !== '.') this.px(x0 + x, y0 + y, map[c]);
      })
    );
    return this;
  }
  // Nothing beside the tile's lower half, nor outside a diamond tile at all where `tile`.
  diamond() {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (
          Math.abs(x + 0.5 - this.w / 2) / (this.w / 2) +
            Math.abs(y + 0.5 - this.h / 2) / (this.h / 2) >
          1
        )
          this.g[y][x] = null;
    return this;
  }
  save(file) {
    const p = { '.': null },
      L = new Map();
    let n = 0x100;
    const rows = this.g.map((r) =>
      r
        .map((c) => {
          if (!c) return '.';
          const k = c.join();
          if (!L.has(k)) {
            const ch = String.fromCharCode(n++);
            L.set(k, ch);
            p[ch] = c;
          }
          return L.get(k);
        })
        .join('')
    );
    write(file, p, rows, this.w, this.h);
  }
}
module.exports = { Art, R, rgb, hash, smooth, fbm };
