// Draws a deposit of uranium, and of oil, for the pixel-art packs: over the tile's land, the size of the packs' own coal
//  and iron and where those lie, outlined and lit as they are. The packs' own horse, coal and iron are used as they
//  come; they've no uranium, and their oil is a derrick, which here comes with an Oil Well, so oil is a seep. Original
//  art, drawn here in code, MIT licensed with the package. Run it with node from anywhere.
const path = require('path');
const { Art } = require('./shading');

const K = '#141018'; // outline, as the packs'

const deposits = {
  // Crystals, glowing green, out of grey rock.
  uranium: {
    colours: {
      k: K,
      w: '#e4ffb0',
      l: '#a4ec4c',
      g: '#58b424',
      d: '#2c6c18',
      f: '#8a8c98',
      c: '#6c6e78',
      b: '#4a4c54',
      s: '#2c2e34',
    },
    rows: [
      '.......kk........',
      '......kwlk.......',
      '......kwlgk......',
      '..kk..kwlgk......',
      '.kwlk.kwlgk.kk...',
      '.kwlgkkwlgkkwlk..',
      '.kklgdkwlgdkwlgk.',
      '..klgdklgdkklgdk.',
      '.kkkgdkkgdklgdkk.',
      'kcfbkkkcbkkkgkcbk',
      'kcbbskcfbbskkcbsk',
      'kbbsskbbbssskbssk',
      '.kkkkkkkkkkkkkkk.',
    ],
  },
  // A black pool welling up, with small ones by it, and a sheen on it.
  oil: {
    colours: {
      k: '#08060c',
      d: '#1c1824',
      m: '#3a3450',
      l: '#7a74a0',
      w: '#c4c0dc',
      e: '#4a3620',
    },
    rows: [
      '.......eeee......',
      '...eeeekkkkeee...',
      '..ekkkkkdmdkkke..',
      '.ekkdlwmdkkkkkke.',
      'ekkdlmdkkkkkddkke',
      'ekkkkkkkkkdmldkke',
      '.ekkkkkkkkddkkke.',
      '..eekkkkkkkkkee..',
      '.e..eeeeeeeee.ee.',
      'ekke.........ekke',
      '.ee...........ee.',
    ],
  },
};

// Each pack's tile, and the foot of what lies on it, with its left edge.
const packs = {
  '': { size: [32, 32], foot: 30, left: 14 },
  hex: { size: [32, 36], foot: 31, left: 12 },
  iso: { size: [64, 32], foot: 25, left: 29 },
};

Object.entries(packs).forEach(([dir, { size, foot, left }]) =>
  Object.entries(deposits).forEach(([name, { colours, rows }]) =>
    new Art(...size)
      .rows(left, foot - rows.length, colours, rows)
      .save(path.join(__dirname, '..', 'art', dir, `${name}.png`))
  )
);
