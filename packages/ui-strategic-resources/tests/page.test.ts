import * as assert from 'assert';
import { depositOf, holdingOf } from '../resourceData';
import { SIZE, drawResource, pictures, spriteOf } from '../icons';
import { WAITING_FOR_RESOURCE } from '@civ-clone/strategic-resources/registerRules';
import { conditionFor } from '@civ-clone/strategic-resources/needs';
import i18next from 'i18next';
import { strategicResources } from '@civ-clone/base-strategic-resources/Resources';

const names = strategicResources.map(({ name }) => name);

describe('ui-strategic-resources', () => {
  before(async (): Promise<void> => {
    await i18next.init({
      lng: 'en',
      defaultNS: 'default',
      keySeparator: false,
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

  it('reads what it is sent, and nothing where it is sent nothing', () => {
    assert.strictEqual(depositOf({}), null);
    assert.strictEqual(depositOf({ deposit: null }), null);
    assert.deepStrictEqual(
      depositOf({ deposit: { resource: 'IronResource', amount: 2 } }),
      { resource: 'IronResource', amount: 2 }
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
