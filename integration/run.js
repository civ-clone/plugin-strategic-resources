#!/usr/bin/env node
// Plays the add-on in a checkout of civ-clone/web-renderer, in each rule set, and fails if anything is wrong:
//
//   node integration/run.js <web-renderer checkout>
//
// The checkout must be installed (`pnpm install`); nothing of it is committed. Each game is a process of its own
//  (`play.ts`), one at a time, and seeded (`SR_SEED`, 2 by default).
const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const webRenderer = path.resolve(process.argv[2] ?? '');

if (!fs.existsSync(path.join(webRenderer, 'buildPluginList.js'))) {
  process.stderr.write(
    'usage: node integration/run.js <web-renderer checkout>\n'
  );
  process.exit(2);
}

const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'resources-')),
  bundle = path.join(directory, 'play.js'),
  failures = [],
  check = (name, test) => {
    try {
      test();
      process.stdout.write(`ok    ${name}\n`);
    } catch (error) {
      failures.push(name);
      process.stdout.write(`FAIL  ${name}\n      ${error.message}\n`);
    }
  },
  play = (scenario, file, env = {}) => {
    const lines = execFileSync(process.execPath, [bundle, scenario, file], {
        encoding: 'utf8',
        env: { SR_SEED: '2', SR_TURNS: '200', ...process.env, ...env },
        maxBuffer: 1 << 28,
        stdio: ['ignore', 'pipe', 'ignore'],
      })
        .trim()
        .split('\n'),
      result = JSON.parse(lines[lines.length - 1]);

    ['error', 'loadFailed', 'stalled'].forEach((bad) =>
      assert.strictEqual(
        result[bad],
        undefined,
        `${scenario}: ${bad}: ${JSON.stringify(result[bad])}`
      )
    );

    return result;
  };

process.stdout.write(`games and saves in ${directory}\n`);

const main = async () => {
  await require('./build')(webRenderer, bundle);

  check(
    'the UI package imports only what the renderer’s packages export',
    () => {
      try {
        // The check looks for the files the renderer generates, which a fresh checkout hasn't got.
        execFileSync('node', ['buildTranslationList.js'], { cwd: webRenderer });
        execFileSync('npm', ['run', '--silent', 'test:packages'], {
          cwd: webRenderer,
          encoding: 'utf8',
        });
      } catch (error) {
        throw new Error(`${error.stdout ?? ''}${error.stderr ?? ''}`);
      }
    }
  );

  ['civ1', 'civ1-enhanced', 'civ2', 'civ2-enhanced'].forEach((set) => {
    const file = (name) => path.join(directory, `${set}-${name}.json`),
      env = { SR_SET: set };
    let plain, ticked;

    check(`${set}: a game without the add-on has nothing of it`, () => {
      plain = play('plain', file('plain'), env);
      assert.deepStrictEqual(plain.errors, []);
      assert.strictEqual(plain.mentionsInSave, 0);
    });
    // Not from the same starts: the specials that are a resource are hidden, so a start is chosen without them.
    check(`${set}: one with it has deposits, and they are improved`, () => {
      ticked = play('ticked', file('ticked'), env);
      assert.deepStrictEqual(ticked.errors, []);
      assert.deepStrictEqual(ticked.aiFailures, {});
      Object.entries(ticked.deposits).forEach(([resource, found]) =>
        assert.ok(parseInt(found, 10) > 0, `no ${resource}`)
      );
      ['Camp', 'Mine'].forEach((improvement) =>
        assert.ok(
          ticked.end.some(({ improvements }) => improvements[improvement] > 0),
          `no ${improvement}`
        )
      );
      assert.deepStrictEqual(
        Object.keys(ticked.chooseAgain).filter((what) => what.includes('LOST')),
        []
      );
    });
    check(`${set}: a saved game loads with what each player held`, () => {
      const loaded = play('load', file('ticked'), env);

      assert.deepStrictEqual(loaded.errors, []);
      assert.deepStrictEqual(loaded.atLoad, ticked.atSave);
    });
    check(
      `${set}: the rules say what they should as a resource runs out`,
      () => {
        const { someFree, noneFree, short, barbarians } = play(
            'rules',
            file('ticked'),
            env
          ),
          waits = ['strategic-resources:city/hold/waiting-for-resource'];

        assert.deepStrictEqual(someFree.refusedInAnotherCity, []);
        assert.deepStrictEqual(someFree.wouldWait, []);
        assert.strictEqual(someFree.warriorMayBecomeHorseman, true);
        [noneFree, short].forEach((asked) => {
          assert.deepStrictEqual(asked.refused, []);
          assert.strictEqual(asked.refusedInAnotherCity.length, 1);
          assert.deepStrictEqual(asked.wouldWait, waits);
          assert.strictEqual(asked.warriorMayBecomeHorseman, false);
          assert.strictEqual(asked.horsemanMayStayOne, true);
        });

        const ratio = ([attack, , otherwise]) => attack / otherwise;

        assert.strictEqual(ratio(someFree.attack), 1);
        assert.strictEqual(ratio(noneFree.attack), 1);
        assert.strictEqual(ratio(short.attack), 0.5);

        if (Array.isArray(barbarians)) {
          assert.strictEqual(ratio(barbarians), 1);
        }
      }
    );
  });

  if (failures.length > 0) {
    process.stdout.write(`${failures.length} failed\n`);
    process.exit(1);
  }

  process.stdout.write('all passed\n');
};

main();
