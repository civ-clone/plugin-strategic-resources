// The resources' icons, drawn in code as pixel art, so every pack has them and nothing is taken from any game's art. Each
//  is a badge, a pale disc with a dark rim, so it's told from the land on any terrain, with a picture of the resource.

/** Goes up when a drawing changes, so the 3D map draws it again. */
export const VERSION = 1;

export const SIZE = 16;

const RIM = '#2a2118',
  DISC = '#efe3c4';

/** A picture, 10 pixels square, a row a string: each letter a colour of its own, `.` clear. */
type Picture = { colours: { [letter: string]: string }; rows: string[] };

/** Each resource's picture, by its class name. */
export const pictures: { [resource: string]: Picture } = {
  // A horse's head, with its mane.
  HorsesResource: {
    colours: { B: '#8a4b1f', D: '#43230e' },
    rows: [
      '....D.D...',
      '...DDBB...',
      '..DDBBBB..',
      '..DBBDBBB.',
      '.DDBBBBBBB',
      '.DDBBBBBBB',
      '.DDBBB.BB.',
      '.DBBBB....',
      '.DBBBBB...',
      '.DBBBBB...',
    ],
  },
  // Three ingots, stacked.
  IronResource: {
    colours: { L: '#a9b8c6', M: '#6d7f90', K: '#34404c' },
    rows: [
      '..........',
      '...LLLL...',
      '..LMMMMK..',
      '..MMMMMK..',
      '..KKKKKK..',
      '.LLL..LLL.',
      'LMMMKLMMMK',
      'MMMMKMMMMK',
      'KKKKKKKKKK',
      '..........',
    ],
  },
  // A lump, its faces catching the light.
  CoalResource: {
    colours: { K: '#15161a', G: '#3b3e47', L: '#7b808c' },
    rows: [
      '..........',
      '...KKKK...',
      '..KLGGKK..',
      '.KLGGKKKK.',
      '.KGGKKGGK.',
      'KKGKKGLGKK',
      'KKKKKKGGKK',
      'KGKKKKKKKK',
      '.KKKGGKKK.',
      '..........',
    ],
  },
  // A drop.
  OilResource: {
    colours: { K: '#17131f', L: '#8d86a8' },
    rows: [
      '....KK....',
      '....KK....',
      '...KKKK...',
      '...KKKK...',
      '..KKKKKK..',
      '..KLKKKK..',
      '.KKLKKKKK.',
      '.KKLLKKKK.',
      '..KKKKKK..',
      '...KKKK...',
    ],
  },
  // Three blades about a middle, in green.
  UraniumResource: {
    colours: { G: '#2f8f2c', K: '#174d16' },
    rows: [
      '..........',
      '.GG....GG.',
      'GGGG..GGGG',
      'GGGG..GGGG',
      '.GGG..GGG.',
      '....KK....',
      '....KK....',
      '...GGGG...',
      '..GGGGGG..',
      '...GGGG...',
    ],
  },
};

/** The sprite a resource's icon is drawn as, by its class name: `resources/iron`. */
export const spriteOf = (resource: string): string =>
  `resources/${resource.replace(/Resource$/, '').toLowerCase()}`;

/** Draws a resource's icon in a box one unit across, from its top left. Nothing for one with no picture. */
export const drawResource = (
  context: CanvasRenderingContext2D,
  resource: string
): void => {
  const picture = pictures[resource];

  if (picture === undefined) {
    return;
  }

  const pixel = 1 / SIZE,
    // A hair over a pixel, so no line of the land shows between two at a size that isn't a whole number of pixels.
    side = pixel * 1.04,
    put = (x: number, y: number, colour: string): void => {
      context.fillStyle = colour;
      context.fillRect(x * pixel, y * pixel, side, side);
    };

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const distance = Math.hypot(x + 0.5 - SIZE / 2, y + 0.5 - SIZE / 2);

      if (distance <= SIZE / 2) {
        put(x, y, distance > SIZE / 2 - 1.1 ? RIM : DISC);
      }
    }
  }

  picture.rows.forEach((row, y) =>
    [...row].forEach((letter, x) => {
      const colour = picture.colours[letter];

      if (colour !== undefined) {
        put(3 + x, 3 + y, colour);
      }
    })
  );
};

/** A resource's icon, `SIZE` pixels square, on a canvas of its own. */
export const drawIcon = (resource: string): HTMLCanvasElement => {
  const canvas = document.createElement('canvas'),
    context = canvas.getContext('2d')!;

  canvas.width = SIZE;
  canvas.height = SIZE;
  context.scale(SIZE, SIZE);
  drawResource(context, resource);

  return canvas;
};

/** The name of a deposit's picture over its whole tile, in the packs it's drawn for (`page.ts`), by its resource's class name. */
export const depositSprite = (resource: string): string =>
  `terrain/deposit${resource.replace(/Resource$/, '').toLowerCase()}`;

// The special of a pack's own that's a picture of the deposit as it is, for a pack this package has none for. Not oil's, a
//  derrick, which comes with an Oil Well; and no pack has uranium.
const packSprite: { [resource: string]: string } = {
  CoalResource: 'terrain/coal',
  HorsesResource: 'terrain/horse',
  IronResource: 'terrain/iron',
};

/** The sprites a deposit may be drawn with, by its resource's class name: the first a pack has is the one. */
export const depositSprites = (resource: string): string[] => [
  depositSprite(resource),
  ...(resource in packSprite ? [packSprite[resource]] : []),
];

/** The same picture with the mine that supplies it, as the picture would cover the pack's own mine. */
export const minedSprite = (resource: string): string =>
  `${depositSprite(resource)}mined`;

/** The specials a resource's deposit can lie on, whose own picture it's drawn in place of, by their class names. */
export const depositSpecials: { [resource: string]: readonly string[] } = {
  CoalResource: ['Coal'],
  HorsesResource: ['Horse'],
  IronResource: ['Iron'],
  OilResource: ['Oil'],
};
