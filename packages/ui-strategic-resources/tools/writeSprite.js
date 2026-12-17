// Writes a sprite drawn as rows of letters, each letter a colour of `palette` ('.' none), as an RGBA PNG: what the
//  scripts that draw this package's art share. No dependencies: node's own zlib.
const fs = require('fs');
const zlib = require('zlib');

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;

  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }

  return c >>> 0;
});

const crc = (buffer) => {
  let c = 0xffffffff;

  for (const byte of buffer) {
    c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  }

  return (c ^ 0xffffffff) >>> 0;
};

const chunk = (type, data) => {
  const length = Buffer.alloc(4),
    sum = Buffer.alloc(4),
    body = Buffer.concat([Buffer.from(type, 'ascii'), data]);

  length.writeUInt32BE(data.length);
  sum.writeUInt32BE(crc(body));

  return Buffer.concat([length, body, sum]);
};

/**
 * Writes `rows` to `file`, refusing a sprite that isn't `width` by `height` (`width` by `width` where `height` isn't
 *  given) or a letter with no colour.
 */
module.exports = (file, palette, rows, width, height = width) => {
  if (rows.length !== height || rows.some((row) => row.length !== width)) {
    throw new Error(`${file} must be ${width} by ${height}`);
  }

  const raw = Buffer.concat(
    rows.map((row) =>
      Buffer.concat([
        Buffer.from([0]),
        ...[...row].map((cell) => {
          if (!(cell in palette)) {
            throw new Error(`no colour for ${cell}`);
          }

          const colour = palette[cell];

          return Buffer.from(colour === null ? [0, 0, 0, 0] : [...colour, 255]);
        }),
      ])
    )
  );

  const header = Buffer.alloc(13);

  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.writeUInt8(8, 8); // bit depth
  header.writeUInt8(6, 9); // RGBA

  fs.writeFileSync(
    file,
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk('IHDR', header),
      chunk('IDAT', zlib.deflateSync(raw)),
      chunk('IEND', Buffer.alloc(0)),
    ])
  );
};
