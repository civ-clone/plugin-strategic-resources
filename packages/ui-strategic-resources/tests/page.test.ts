import * as assert from 'assert';
import { depositOf, holdingOf, stillNeeds } from '../resourceData';
import * as fs from 'fs';
import * as path from 'path';
import * as zlib from 'zlib';
import {
  SIZE,
  depositSpecials,
  depositSprite,
  depositSprites,
  drawResource,
  pictures,
  spriteOf,
} from '../icons';
import { WAITING_FOR_RESOURCE } from '@civ-clone/strategic-resources/registerRules';
import { conditionFor } from '@civ-clone/strategic-resources/needs';
import { depositSources } from '@civ-clone/base-strategic-resources/sources';
import i18next from 'i18next';
import { shortage } from '../shortage';
import {
  CoalResource,
  HorsesResource,
  IronResource,
  OilResource,
  UraniumResource,
  strategicResources,
} from '@civ-clone/base-strategic-resources/Resources';

const names = strategicResources.map(({ name }) => name);

describe('ui-strategic-resources', () => {
  before(async (): Promise<void> => {
    await i18next.init({
      lng: 'en',
      defaultNS: 'default',
      resources: {},
    });
    // As the page loads them, once i18next is set up.
    require('../translations/en');
  });

  it('has a picture for each resource, every letter of it a colour, and draws it within its box', () => {
    assert.deepStrictEqual(Object.keys(pictures), names);

    names.forEach((resource) => {
      const { colours, rows } = pictures[resource],
        boxes: number[][] = [];

      assert.strictEqual(rows.length, 10, resource);
      rows.forEach((row) => {
        assert.strictEqual(row.length, 10, `${resource}: ${row}`);
        [...row].forEach((letter) =>
          assert.ok(letter === '.' || letter in colours, `${resource}: ${row}`)
        );
      });
      drawResource(
        { fillRect: (...box: number[]) => boxes.push(box) } as any,
        resource
      );
      assert.ok(boxes.length > SIZE);
      boxes.forEach(([x, y]) =>
        assert.ok(x >= 0 && y >= 0 && x < 1 && y < 1, resource)
      );
    });

    assert.strictEqual(new Set(names.map(spriteOf)).size, names.length);
  });

  it('has a picture of each deposit for Civilization’s and Civilization II’s imported sets, the size of their specials', () => {
    const root = path.join(__dirname, '..'),
      page = fs.readFileSync(path.join(root, 'page.ts'), 'utf8');

    assert.strictEqual(new Set(names.map(depositSprite)).size, names.length);
    (
      [
        ['civ1', 15, 15],
        ['civ2', 64, 32],
      ] as const
    ).forEach(([set, width, height]) => {
      const listed = page.match(new RegExp(`\\b${set}: \\{([^}]*)\\}`))?.[1];

      names.forEach((resource) => {
        const file = resource.replace(/Resource$/, '').toLowerCase(),
          png = fs.readFileSync(path.join(root, 'art', set, `${file}.png`)),
          image = listed?.match(new RegExp(`${resource}: (\\w+),`))?.[1];

        assert.deepStrictEqual(
          [png.readUInt32BE(16), png.readUInt32BE(20)],
          [width, height],
          `${set}/${file}`
        );
        assert.ok(
          page.includes(`import ${image} from './art/${set}/${file}.png';`),
          `${set}/${file}`
        );
      });
    });
  });

  it('has a picture of each deposit for the pixel-art packs, its own or the pack’s special, and never their derrick for oil', () => {
    const root = path.join(__dirname, '..'),
      page = fs.readFileSync(path.join(root, 'page.ts'), 'utf8');

    names.forEach((resource) =>
      assert.strictEqual(depositSprites(resource)[0], depositSprite(resource))
    );
    assert.deepStrictEqual(
      names.filter((resource) => depositSprites(resource).length === 1),
      [OilResource, UraniumResource].map(({ name }) => name)
    );
    assert.deepStrictEqual(
      [CoalResource, HorsesResource, IronResource].map(
        ({ name }) => depositSprites(name)[1]
      ),
      ['terrain/coal', 'terrain/horse', 'terrain/iron']
    );

    (
      [
        ['civ1-pixelart', '', 32, 32],
        ['hex-pixelart', 'hex/', 32, 36],
        ['iso-pixelart', 'iso/', 64, 32],
      ] as const
    ).forEach(([pack, dir, width, height]) => {
      const listed = page.match(
        new RegExp(`'${pack}': \\{\\s*(OilResource[^}]*)\\}`)
      )?.[1];

      [OilResource, UraniumResource].forEach(({ name }) => {
        const file = name.replace(/Resource$/, '').toLowerCase(),
          png = fs.readFileSync(path.join(root, 'art', dir, `${file}.png`)),
          image = listed?.match(new RegExp(`${name}: (\\w+),`))?.[1];

        assert.deepStrictEqual(
          [png.readUInt32BE(16), png.readUInt32BE(20)],
          [width, height],
          `${pack}: ${file}`
        );
        assert.ok(
          page.includes(`import ${image} from './art/${dir}${file}.png';`),
          `${pack}: ${file}`
        );
      });
    });
  });

  it('draws every deposit as a special on the 3D map, so each is seen with the icons hidden', () => {
    const listed =
      fs
        .readFileSync(path.join(__dirname, '..', 'page.ts'), 'utf8')
        .match(/const modelOf[^;]*;/)?.[0] ?? '';

    names.forEach((resource) =>
      assert.ok(listed.includes(`${resource}: '`), resource)
    );
  });

  it('draws nothing of Civilization II’s outside its tile, where the tiles beside it would cover it', () =>
    names.forEach((resource) => {
      const file = resource.replace(/Resource$/, '').toLowerCase(),
        png = fs.readFileSync(
          path.join(__dirname, '..', 'art', 'civ2', `${file}.png`)
        ),
        data: Buffer[] = [];

      for (let at = 8; at < png.length; ) {
        const length = png.readUInt32BE(at);

        if (png.toString('ascii', at + 4, at + 8) === 'IDAT') {
          data.push(png.subarray(at + 8, at + 8 + length));
        }

        at += 12 + length;
      }

      // RGBA, each row unfiltered, as `tools/writeSprite.js` writes it.
      const raw = zlib.inflateSync(Buffer.concat(data)),
        drawn = Array.from({ length: 64 * 32 }, (_, index) => [
          index % 64,
          Math.floor(index / 64),
        ]).filter(([x, y]) => raw[y * (64 * 4 + 1) + 1 + x * 4 + 3] > 0);

      assert.ok(drawn.length > 100, file);
      assert.deepStrictEqual(
        drawn.filter(
          ([x, y]) =>
            Math.abs(x + 0.5 - 32) / 32 + Math.abs(y + 0.5 - 16) / 16 > 1
        ),
        [],
        file
      );
    }));

  it('has a picture with a mine on it for each deposit a mine supplies, which its own would hide', () => {
    const root = path.join(__dirname, '..'),
      page = fs.readFileSync(path.join(root, 'page.ts'), 'utf8'),
      listed = page.match(/const minedArt[^;]*;/)?.[0] ?? '';

    ['civ1', 'civ2'].forEach((set) =>
      [CoalResource, IronResource, UraniumResource].forEach(({ name }) => {
        const file = name.replace(/Resource$/, '').toLowerCase(),
          image = `${set}${name.replace(/Resource$/, '')}Mined`,
          [plain, mined] = [file, `${file}mined`].map((picture) =>
            fs.readFileSync(path.join(root, 'art', set, `${picture}.png`))
          );

        assert.deepStrictEqual(
          [mined.readUInt32BE(16), mined.readUInt32BE(20)],
          [plain.readUInt32BE(16), plain.readUInt32BE(20)]
        );
        assert.ok(!mined.equals(plain), `${set}/${file}`);
        assert.ok(listed.includes(`${name}: ${image},`), image);
        assert.ok(
          page.includes(`import ${image} from './art/${set}/${file}mined.png';`)
        );
      })
    );
  });

  it('has a Camp and an Oil Well for every pack, the size of its tiles', () => {
    const root = path.join(__dirname, '..'),
      page = fs.readFileSync(path.join(root, 'page.ts'), 'utf8');

    (
      [
        ['civ1-pixelart', '', 32, 32],
        ['hex-pixelart', 'hex/', 32, 36],
        ['iso-pixelart', 'iso/', 64, 32],
        ['civ1', 'civ1/', 16, 16],
        ['civ2', 'civ2/', 64, 32],
      ] as const
    ).forEach(([pack, dir, width, height]) => {
      const [, listed] =
        page.match(
          new RegExp(`\\b${pack}'?: \\{\\s*('improvements/camp'[^}]*)\\}`)
        ) ?? [];

      ['camp', 'oilwell'].forEach((name) => {
        const png = fs.readFileSync(path.join(root, 'art', dir, `${name}.png`)),
          image = listed?.match(
            new RegExp(`'improvements/${name}': (\\w+),`)
          )?.[1];

        assert.deepStrictEqual(
          [png.readUInt32BE(16), png.readUInt32BE(20)],
          [width, height],
          `${pack}: ${name}`
        );
        assert.ok(
          page.includes(`import ${image} from './art/${dir}${name}.png';`),
          `${pack}: ${name}`
        );
      });
    });
  });

  it('has words for a Camp, an Oil Well and their orders', () =>
    [
      ...['Camp', 'OilWell'].flatMap((name) => [
        [`Civilopedia.name.${name}`, 'default'],
        [`Civilopedia.text.${name}`, 'default'],
        [`Improvement.${name}.name`, 'world'],
        [`Action.Build${name}.name`, 'unit'],
      ]),
      ['StrategicResources.needs', 'default'],
    ].forEach(([key, ns]) => assert.ok(i18next.exists(key, { ns }), key)));

  it('draws a deposit in place of each special it can lie on', () =>
    depositSources.forEach(({ resource, features }) =>
      assert.deepStrictEqual(
        [...(depositSpecials[resource.name] ?? [])],
        features.map(({ name }) => name),
        resource.name
      )
    ));

  it('has words for each resource wherever the game names it', () => {
    const exists = (key: string, ns = 'default') =>
      assert.ok(i18next.exists(key, { ns }), key);

    names.forEach((resource, index) => {
      exists(`Civilopedia.name.${resource}`);
      exists(`Civilopedia.text.${resource}`);
      exists(`StrategicResources.inSentence.${resource}`);
      // As the Civilopedia, and a build that's refused, ask for it.
      exists(
        `Civilopedia.condition.${conditionFor(
          strategicResources[index]
        ).replace(/:/g, '.')}`
      );
    });

    ['waiting', 'cannot-complete', 'purchase'].forEach((kind) =>
      exists(
        `City.Build.Held.${kind}.${WAITING_FOR_RESOURCE.replace(/[:/]/g, '.')}`
      )
    );
    ['name', 'description'].forEach((key) =>
      exists(`strategic-resources.${key}`, 'addon')
    );
    assert.strictEqual(
      i18next.t('StrategicResources.short.title', {
        ns: 'notification',
        resource: 'IronResource',
      }),
      'Short of iron'
    );
  });

  it('says what is short of a resource: units, buildings or both, one or more', () => {
    const says = (resource: string, held: number, units = 0, buildings = 0) =>
        ['title', 'body'].map((part) =>
          i18next.t(`StrategicResources.short.${part}`, {
            ...shortage(resource, held, { units, buildings }),
            ns: 'notification',
            skipOnVariables: false,
          })
        ),
      fight =
        'Until we find more, units that need this resource fight at half strength.',
      build =
        'Until we find more, we can’t build anything else that needs this resource.';

    assert.deepStrictEqual(
      [
        says('HorsesResource', 0, 1),
        says('HorsesResource', 1, 3),
        says('CoalResource', 0, 0, 1),
        says('CoalResource', 2, 1, 2),
      ],
      [
        [
          'Short of horses',
          `We have 1 unit that needs horses, and hold none. ${fight}`,
        ],
        [
          'Short of horses',
          `We have 3 units that need horses, and hold only 1. ${fight}`,
        ],
        [
          'Short of coal',
          `We have 1 building that needs coal, and hold none. ${build}`,
        ],
        [
          'Short of coal',
          `We have 1 unit and 2 buildings that need coal, and hold only 2. ${fight}`,
        ],
      ]
    );
  });

  it('reads what it is sent, and nothing where it is sent nothing', () => {
    assert.strictEqual(depositOf({}), null);
    assert.strictEqual(depositOf({ deposit: null }), null);
    assert.deepStrictEqual(
      depositOf({ deposit: { resource: 'IronResource', amount: 2 } }),
      { resource: 'IronResource', amount: 2 }
    );

    const iron = { resource: 'IronResource', amount: 2, needs: 'Mine' };

    assert.strictEqual(stillNeeds({}), null);
    assert.strictEqual(stillNeeds({ deposit: iron, improvements: [] }), 'Mine');
    assert.strictEqual(
      stillNeeds({ deposit: iron, city: null, improvements: [{ _: 'Road' }] }),
      'Mine'
    );
    assert.strictEqual(
      stillNeeds({ deposit: iron, improvements: [{ _: 'Mine' }] }),
      null
    );
    assert.strictEqual(
      stillNeeds({ deposit: iron, city: {}, improvements: [] }),
      null
    );

    const player = {
      resources: {
        HorsesResource: { held: 0, used: 0 },
        IronResource: { held: 0, used: 1 },
      },
    };

    assert.strictEqual(holdingOf({}, 'IronResource'), null);
    assert.strictEqual(holdingOf(player, 'CoalResource'), null);
    assert.strictEqual(holdingOf(player, 'HorsesResource'), null);
    assert.deepStrictEqual(holdingOf(player, 'IronResource'), {
      resource: 'IronResource',
      held: 0,
      used: 1,
    });
  });
});
