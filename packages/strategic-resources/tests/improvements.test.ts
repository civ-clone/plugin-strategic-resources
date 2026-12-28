import * as assert from 'assert';
import { COMPLETE as CAMP_COMPLETE } from '../BuildCamp';
import { COMPLETE as OIL_WELL_COMPLETE } from '../BuildOilWell';
import { Camp, OilWell } from '../improvements';
import {
  CoalResource,
  HorsesResource,
  IronResource,
  OilResource,
  UraniumResource,
} from '@civ-clone/base-strategic-resources/Resources';
import { offered, sets, setUp } from './lib/games';
import AtomicTheory from '@civ-clone/base-science-advance-atomictheory/AtomicTheory';
import Available from '@civ-clone/core-tile-improvement/Rules/Available';
import HorsebackRiding from '@civ-clone/base-science-advance-horsebackriding/HorsebackRiding';
import IronWorking from '@civ-clone/base-science-advance-ironworking/IronWorking';
import Irrigation from '@civ-clone/base-tile-improvement-irrigation/Irrigation';
import Mine from '@civ-clone/base-tile-improvement-mine/Mine';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import PillageTarget from '@civ-clone/base-unit-action-pillage/Rules/PillageTarget';
import Player from '@civ-clone/core-player/Player';
import Refining from '@civ-clone/base-science-advance-refining/Refining';
import Road from '@civ-clone/base-tile-improvement-road/Road';
import SharedWork from '@civ-clone/core-unit/Rules/SharedWork';
import SteamEngine from '@civ-clone/base-science-advance-steamengine/SteamEngine';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainJobTiles from '@civ-clone/base-strategy-terrain-work/Rules/TerrainJobTiles';
import TerrainJobs from '@civ-clone/base-strategy-terrain-work/Rules/TerrainJobs';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import Effect from '@civ-clone/core-rule/Effect';
import { depositSources } from '@civ-clone/base-strategic-resources/sources';
import TileOwner, { tileOwners } from '@civ-clone/core-territory/TileOwner';
import { deposits } from '@civ-clone/core-resource/Deposit';
import { instance as pendingEffects } from '@civ-clone/core-pending-effect/PendingEffectRegistry';
import { hasAnimals } from '../sites';
import { held } from '@civ-clone/core-resource/holdings';
import { mayWorkTerrain } from '@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite';

const strategic = depositSources.flatMap(({ features }) => features);

(['civ1', 'civ2'] as const).forEach((set) =>
  describe(`the resources' improvements, in ${set}`, function () {
    this.timeout(20000);

    const { terrains } = sets[set],
      { Desert, Forest, Grassland, Hills, Mountains, Plains, Swamp } = terrains,
      turnsFor = (
        { game }: Awaited<ReturnType<typeof setUp>>,
        worker: any,
        name: string
      ): number =>
        Math.max(
          ...game.rules.process(
            MovementCost,
            worker,
            worker
              .actions(worker.tile())
              .find((action: any) => action.constructor.name === name)
          )
        );

    it('hide every resource, and the specials that are one, until its advance is known', async () => {
      const mixed = [
          ...Object.values(terrains).filter(
            (TerrainType) =>
              (TerrainType as any).prototype instanceof Terrain &&
              !['Ocean', 'Land', 'Water'].includes(TerrainType.name)
          ),
        ] as (typeof Terrain)[],
        setting = await setUp(
          set,
          (x, y) =>
            mixed[(Math.floor(x / 4) + Math.floor(y / 3) * 3) % mixed.length]
        ),
        { game, learn, player, world, yieldOf } = setting,
        left = world
          .entries()
          .flatMap((tile: Tile) =>
            game.terrainFeatures.getByTerrain(tile.terrain())
          );

      assert.deepStrictEqual(
        left.filter((feature) =>
          strategic.some((Special) => feature instanceof Special)
        ),
        []
      );
      assert.ok(left.length > 0, 'the rest are left alone');

      const placed = game.extension(deposits).entries();

      assert.ok(placed.length > 0);

      const before = placed.map((deposit) =>
        yieldOf(deposit.tile(), 'Production')
      );

      learn(HorsebackRiding, IronWorking, SteamEngine, Refining, AtomicTheory);
      // Worked out afresh, with nothing else having cleared them.
      placed.forEach((deposit, index) =>
        assert.strictEqual(
          deposit.tile().yields(player).length > 0 &&
            yieldOf(deposit.tile(), 'Production'),
          before[index] + 1,
          deposit.resource().name
        )
      );
    });

    it('keep a special that is a resource off a tile whose terrain changes', async () => {
      // To the terrains either set has one of them on.
      for (const To of [Plains, Hills, Mountains, Swamp, Desert]) {
        const { game, world } = await setUp(set, Forest);

        world
          .entries()
          .forEach((tile: Tile) =>
            tile.setTerrain(new To(game.rules) as Terrain)
          );
        assert.deepStrictEqual(
          world
            .entries()
            .flatMap((tile: Tile) =>
              game.terrainFeatures.getByTerrain(tile.terrain())
            )
            .filter((feature) =>
              strategic.some((Special) => feature instanceof Special)
            ),
          [],
          To.name
        );
      }
    });

    it('build a Camp by horses, which supplies them and gives food, in place of irrigation', async () => {
      const setting = await setUp(set, Grassland),
        { at, city, deposit, game, learn, names, player, worker, yieldOf } =
          setting,
        tile = at(5, 5),
        herder = worker(tile);

      city(at(5, 6));
      deposit(tile, HorsesResource);
      assert.ok(!offered(herder).includes('BuildCamp'));
      learn(HorsebackRiding);
      assert.strictEqual(held(game, player, HorsesResource), 0);
      assert.ok(offered(herder).includes('BuildCamp'));
      // Three turns, with the one it's given on.
      assert.strictEqual(turnsFor(setting, herder, 'BuildCamp'), 2);

      const food = yieldOf(tile, 'Food');

      new Road(tile, game.rules);
      new Irrigation(tile, game.rules);
      assert.strictEqual(held(game, player, HorsesResource), 0);
      new Camp(tile, game.rules);
      assert.deepStrictEqual(names(tile), ['Camp', 'Road']);
      assert.strictEqual(yieldOf(tile, 'Food'), food + 1);
      assert.strictEqual(held(game, player, HorsesResource), 2);
      assert.ok(!offered(herder).includes('BuildCamp'));

      new Irrigation(tile, game.rules);
      assert.deepStrictEqual(names(tile), ['Irrigation', 'Road']);
      assert.strictEqual(held(game, player, HorsesResource), 0);
    });

    it('build a Camp by the set’s other animals, which supplies nothing, and nowhere else', async () => {
      const setting = await setUp(set, Forest),
        { game, learn, plain, player, worker, world } = setting,
        wooded = world
          .entries()
          .find((tile: Tile) =>
            game.terrainFeatures
              .getByTerrain(tile.terrain())
              .some(
                (feature) =>
                  feature.constructor.name === 'Game' ||
                  feature.constructor.name === 'Pheasant'
              )
          )!,
        herder = worker(wooded);

      assert.ok(!offered(herder).includes('BuildCamp'));
      learn(HorsebackRiding);
      assert.ok(offered(herder).includes('BuildCamp'));
      assert.ok(!offered(worker(plain())).includes('BuildCamp'));
      new Camp(wooded, game.rules);
      assert.strictEqual(held(game, player, HorsesResource), 0);

      // Cleared, with its animals: nothing is left to camp by.
      wooded.setTerrain(new Grassland(game.rules) as Terrain);
      assert.deepStrictEqual(setting.names(wooded), []);
    });

    // civ-clone/web-renderer#1059
    it('have workers build a Camp or an Oil Well together, where the rules have them share their work', async () => {
      for (const [Terrain, ResourceType, AdvanceType, name] of [
        [Grassland, HorsesResource, HorsebackRiding, 'Camp'],
        [Desert, OilResource, Refining, 'OilWell'],
      ] as const) {
        const { at, deposit, game, learn, names, worker } = await setUp(
            set,
            Terrain
          ),
          tile = at(5, 5),
          workers = [worker(tile), worker(tile)];

        // Where an order says what finishing it does is the packages' own registry, not this game's.
        [CAMP_COMPLETE, OIL_WELL_COMPLETE].forEach((handler) =>
          game.pendingEffects.handler(handler, (effect, action) =>
            pendingEffects.discharge(effect, action)
          )
        );
        game.rules.register(
          new SharedWork(
            new Effect(() => ({
              keepsWork: false,
              takesFrom: (unit: Unit, others: Unit[]): Unit[] => others,
              units: game.units,
            }))
          )
        );
        workers
          .filter((unit) => !game.units.includes(unit))
          .forEach((unit) => game.units.register(unit));
        deposit(tile, ResourceType);
        learn(AdvanceType);
        workers.forEach((unit) =>
          unit.action(
            unit
              .actions(tile)
              .find((action) => action.constructor.name === `Build${name}`)!
          )
        );

        let turns = 0;

        while (workers.some((unit) => unit.busy()) && turns < 20) {
          turns++;
          game.turn.increment();
          workers.forEach((unit) => {
            const busy = unit.busy();

            if (busy?.validate()) {
              busy.process();
            }
          });
        }

        // 3 and 10 turns' work, 2 of it done as they were given the order.
        assert.strictEqual(turns, name === 'Camp' ? 1 : 4, name);
        assert.ok(names(tile).includes(name));
      }
    });

    it('dig a mine on iron, coal and uranium whatever the terrain, in no less than its turns, and on no tile without', async () => {
      const setting = await setUp(set, Forest),
        { at, deposit, game, learn, names, plain, worker, yieldOf } = setting;

      assert.ok(!offered(worker(plain())).includes('BuildMine'));

      (
        [
          [IronResource, IronWorking],
          [CoalResource, SteamEngine],
          [UraniumResource, AtomicTheory],
        ] as const
      ).forEach(([ResourceType, AdvanceType], index) => {
        const tile = at(2 + index * 3, 5),
          miner = worker(tile);

        deposit(tile, ResourceType);
        assert.ok(!offered(miner).includes('BuildMine'));
        learn(AdvanceType);
        assert.ok(offered(miner).includes('BuildMine'));
        assert.strictEqual(turnsFor(setting, miner, 'BuildMine'), 9);

        const production = yieldOf(tile, 'Production');

        new Mine(tile, game.rules);
        assert.strictEqual(yieldOf(tile, 'Production'), production + 1);
        assert.deepStrictEqual(names(tile), ['Mine']);
      });
      assert.ok(!offered(worker(plain())).includes('BuildMine'));
    });

    it('leave a mine where the set allows one as the set has it', async () => {
      const setting = await setUp(set, Hills),
        { at, deposit, game, learn, worker, yieldOf } = setting,
        tile = at(5, 5),
        bare = setting.plain(),
        minedTurns = turnsFor(setting, worker(bare), 'BuildMine'),
        mines = (on: Tile): number => {
          const before = yieldOf(on, 'Production');

          new Mine(on, game.rules);

          return yieldOf(on, 'Production') - before;
        };

      learn(IronWorking);
      deposit(tile, IronResource);
      assert.strictEqual(
        turnsFor(setting, worker(tile), 'BuildMine'),
        minedTurns
      );
      assert.strictEqual(mines(tile), mines(bare));
    });

    it('build an Oil Well on oil whatever the terrain, and take it or a Camp off a tile a city is founded on', async () => {
      const setting = await setUp(set, Swamp),
        { at, city, deposit, game, learn, names, player, worker, yieldOf } =
          setting,
        tile = at(5, 5),
        driller = worker(tile);

      city(at(5, 7));
      deposit(tile, OilResource, 3);
      learn(Refining);
      assert.ok(offered(driller).includes('BuildOilWell'));
      assert.strictEqual(turnsFor(setting, driller, 'BuildOilWell'), 9);
      assert.strictEqual(held(game, player, OilResource), 0);

      const production = yieldOf(tile, 'Production');

      new OilWell(tile, game.rules);
      assert.strictEqual(yieldOf(tile, 'Production'), production + 2);
      assert.strictEqual(held(game, player, OilResource), 3);

      city(tile);
      assert.ok(!names(tile).includes('OilWell'));
      assert.strictEqual(held(game, player, OilResource), 3);
      assert.ok(
        !game.rules
          .get(Available)
          .some((rule) => rule.validate(tile, OilWell, player))
      );
    });

    it('finish what a worker starts', async () => {
      const { at, deposit, game, learn, names, worker } = await setUp(
          set,
          Plains
        ),
        tile = at(5, 5),
        herder = worker(tile);

      deposit(tile, HorsesResource);
      learn(HorsebackRiding);

      const order = (herder.actions(tile) as any[]).find(
        (action) => action.constructor.name === 'BuildCamp'
      );

      order.perform();
      assert.deepStrictEqual(names(tile), []);
      const [work] = game.pendingEffects.entries();

      assert.strictEqual(work.data().endTurn, String(game.turn.value() + 2));
      // Where an order says what finishing it does.
      pendingEffects.discharge(work, order);
      assert.deepStrictEqual(names(tile), ['Camp']);
    });

    it('can be pillaged, before a road', async () => {
      const { at, game, worker } = await setUp(set, Plains),
        tile = at(5, 5);

      new Road(tile, game.rules);
      new Camp(tile, game.rules);
      assert.ok(
        game.rules
          .process(
            PillageTarget,
            worker(tile),
            tile,
            game.tileImprovements.getByTile(tile)
          )
          .find((target) => target !== undefined) instanceof Camp
      );
    });

    it('are work for a computer player, who leaves their tiles for them', async () => {
      const { at, city, deposit, game, learn, player } = await setUp(
          set,
          Plains
        ),
        tile = at(5, 5),
        jobs = () =>
          game.rules
            .process(TerrainJobs, tile, player)
            .flat()
            .map(({ improvement }) => improvement),
        may = (job: string) => mayWorkTerrain(game.rules, tile, player, job);

      city(at(5, 6));
      deposit(tile, HorsesResource);
      assert.deepStrictEqual(jobs(), []);
      assert.ok(may('irrigation'));
      learn(HorsebackRiding);
      assert.deepStrictEqual(jobs(), ['camp']);
      assert.deepStrictEqual(
        ['camp', 'road', 'railroad', 'irrigation', 'mine'].map(may),
        [true, true, true, false, false]
      );
      new Camp(tile, game.rules);
      assert.deepStrictEqual(jobs(), []);
      assert.ok(!may('irrigation'));
    });

    it('are not work that takes something away for a Camp that supplies nothing, or that supplies a rival', async () => {
      const { at, city, deposit, game, learn, player, world } = await setUp(
          set,
          Forest
        ),
        jobsOn = (tile: Tile) =>
          game.rules
            .process(TerrainJobs, tile, player)
            .flat()
            .map(({ improvement }) => improvement),
        wooded = world
          .entries()
          .find(
            (tile: Tile) =>
              game.extension(deposits).getByTile(tile) === null &&
              hasAnimals(game, tile)
          )!,
        tile = at(5, 5);

      learn(HorsebackRiding);
      assert.deepStrictEqual(jobsOn(wooded), ['camp']);
      new Irrigation(wooded, game.rules);
      assert.deepStrictEqual(jobsOn(wooded), []);

      // Its own horses are worth the irrigation.
      const founded = city(at(5, 6));

      deposit(tile, HorsesResource);
      new Irrigation(tile, game.rules);
      assert.deepStrictEqual(jobsOn(tile), ['camp']);

      // A rival's aren't, but the tile can still be used.
      const rival = new Player(game.rules);

      game.players.register(rival);
      game.extension(tileOwners).register(
        new TileOwner(tile, {
          player: () => rival,
          id: () => 'rival',
        } as any)
      );
      assert.ok(founded);
      assert.deepStrictEqual(jobsOn(tile), []);
      assert.ok(mayWorkTerrain(game.rules, tile, player, 'irrigation'));
      assert.ok(!mayWorkTerrain(game.rules, tile, player, 'camp'));
    });

    it('are not left under a city founded while one was being built', async () => {
      const { at, city, game, names } = await setUp(set, Plains),
        tile = at(5, 5);

      city(tile);

      // The city's own irrigation, which a set gives where the land takes it, stays.
      if (!names(tile).includes('Irrigation')) {
        new Irrigation(tile, game.rules);
      }

      new Camp(tile, game.rules);
      new OilWell(tile, game.rules);
      assert.deepStrictEqual(
        names(tile).filter((name) =>
          ['Camp', 'Irrigation', 'OilWell'].includes(name)
        ),
        ['Irrigation']
      );
    });

    it('send a computer player to a deposit in its borders that no city of its works', async () => {
      const { at, city, deposit, game, learn, player } = await setUp(
          set,
          Plains
        ),
        tile = at(2, 2),
        sentTo = () => game.rules.process(TerrainJobTiles, player).flat(),
        founded = city(at(7, 7));

      deposit(tile, HorsesResource);
      learn(HorsebackRiding);
      // Nobody's, with nothing to say whose land is whose.
      assert.ok(!sentTo().includes(tile));

      game.extension(tileOwners).register(new TileOwner(tile, founded));
      assert.ok(sentTo().includes(tile));

      new Camp(tile, game.rules);
      assert.ok(!sentTo().includes(tile));
    });
  })
);
