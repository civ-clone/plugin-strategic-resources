import { BuildCamp } from './BuildCamp';
import { BuildOilWell } from './BuildOilWell';
import { BuildingCamp, BuildingOilWell } from './busy';
import { CampSite } from './CampSite';
import { Camp, OilWell } from './improvements';
import { High, Low } from '@civ-clone/core-rule/Priorities';
import {
  hasImprovement,
  isWorked,
  knownDeposit,
  maySite,
  neededFor,
} from './sites';
import Action from '@civ-clone/core-unit/Action';
import Advance from '@civ-clone/core-science/Advance';
import Available from '@civ-clone/core-tile-improvement/Rules/Available';
import BuildMine from '@civ-clone/base-unit-action-build-mine/BuildMine';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import City from '@civ-clone/core-city/City';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Criterion from '@civ-clone/core-rule/Criterion';
import Deposit, { deposits } from '@civ-clone/core-resource/Deposit';
import { DepositUsable } from '@civ-clone/core-resource/Rules';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Farmland from '@civ-clone/base-tile-improvement-farmland/Farmland';
import Food from '@civ-clone/base-terrain-yield-food/Food';
import Founded from '@civ-clone/core-city/Rules/Created';
import Game from '@civ-clone/core-game/Game';
import Irrigation from '@civ-clone/base-tile-improvement-irrigation/Irrigation';
import { Land } from '@civ-clone/core-terrain/Types';
import Mine from '@civ-clone/base-tile-improvement-mine/Mine';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import PillageTarget from '@civ-clone/base-unit-action-pillage/Rules/PillageTarget';
import Pillageable from '@civ-clone/base-unit-action-pillage/Rules/Pillageable';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import SharedJob from '@civ-clone/core-unit/Rules/SharedJob';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import TerrainJobTiles from '@civ-clone/base-strategy-terrain-work/Rules/TerrainJobTiles';
import TerrainJobs from '@civ-clone/base-strategy-terrain-work/Rules/TerrainJobs';
import TerrainWorkSite, {
  isRouteJob,
} from '@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import TileYield from '@civ-clone/core-world/Rules/Yield';
import Unit from '@civ-clone/core-unit/Unit';
import WorkRate from '@civ-clone/core-unit/Rules/WorkRate';
import WorldBuilt from '@civ-clone/core-world/Rules/Built';
import Yield from '@civ-clone/core-yield/Yield';
import { actionRules } from '@civ-clone/base-unit-action-rules/lib/actionRules';
import { depositSources } from '@civ-clone/base-strategic-resources/sources';
import { holderOfDeposit } from '@civ-clone/core-resource/holdings';

/** What a resource its player knows of adds to its tile, with nothing built. */
export const DEPOSIT_PRODUCTION = 1;
/** What a mine adds where it's only the resource that lets it be there, as the set's own adds nothing on that terrain. */
export const MINE_PRODUCTION = 1;
export const CAMP_FOOD = 1;
export const OIL_WELL_PRODUCTION = 2;

// The turns each takes a worker, with the one the order is given on. A Camp is quick, so the first riders don't wait long.
export const CAMP_TURNS = 3;
export const OIL_WELL_TURNS = 10;
export const MINE_TURNS = 10;

// What each job is worth to a worker choosing one for itself, beside the rule set's own: irrigating Plains is about 2.
const SUPPLY_VALUE = 10;
const FOOD_VALUE = 2;

/** The job each improvement is, as workers choosing for themselves know it (`TerrainJobs`). */
const jobs: [typeof TileImprovement, string, string, number][] = [
  [Camp, 'camp', 'buildCamp', CAMP_TURNS],
  [Mine, 'mine', 'buildMine', MINE_TURNS],
  [OilWell, 'oilWell', 'buildOilWell', OIL_WELL_TURNS],
];

/** What can't share a tile with a Camp or an Oil Well: each takes the place of any other. */
const exclusive: (typeof TileImprovement)[] = [
  Camp,
  Farmland,
  Irrigation,
  Mine,
  OilWell,
];

const isOneOf = (
  improvement: TileImprovement,
  Types: (typeof TileImprovement)[]
): boolean => Types.some((Type) => improvement instanceof Type);

const ours = [Camp, OilWell];

// The sets' own specials that are one of the resources: the deposit stands for each, so a player who doesn't know the
//  resource can't tell it's there, by its picture or by what the tile yields.
const strategicSpecials = depositSources.flatMap(({ features }) => features);

const specialsToTakeOff = (game: Game, terrain: Terrain): TerrainFeature[] =>
  game.terrainFeatures
    .getByTerrain(terrain)
    .filter((feature) =>
      strategicSpecials.some((Special) => feature instanceof Special)
    );

/**
 * What's built on deposits in `game`, and what they give: a resource is worth something to its tile only to a player
 *  who knows of it, and supplies them only with its improvement on it, or a city.
 */
export const registerImprovements = (game: Game): void => {
  const takeOff = (tile: Tile, improvement: TileImprovement): void => {
      // Through the rules, so that the map is told. A rule set without any has it taken off here.
      game.rules.process(Removed, tile, improvement);

      if (game.tileImprovements.includes(improvement)) {
        game.tileImprovements.unregister(improvement);
        tile.clearYieldCache(null);
      }
    },
    takeOffAll = (
      tile: Tile,
      which: (improvement: TileImprovement) => boolean
    ): void =>
      game.tileImprovements
        .getByTile(tile)
        .filter(which)
        .forEach((improvement) => takeOff(tile, improvement)),
    // Whether the rule set's own rules let `terrain` be mined, which is also where its mine adds anything.
    minedByTheSet = (terrain: Terrain): boolean =>
      game.requirements
        .for(Mine, 'requires')
        .some(
          ({ where }) =>
            where === null ||
            where.some((TerrainType) => terrain instanceof TerrainType)
        ),
    // What's left of `turns` of work after the order's own turn, at the worker's rate, as each set charges its jobs.
    workLeft = (turns: number, unit: Unit): number => {
      const [rate = 1] = game.rules
        .process(WorkRate, unit)
        .filter((answer) => Number.isFinite(answer) && answer > 0);

      return Math.max(0, turns - rate);
    },
    jobTurns = (
      name: string,
      ActionType: new (...args: any[]) => Action,
      turns: number,
      ...criteria: Criterion[]
    ): MovementCost =>
      new MovementCost(
        `strategic-resources:unit/movement-cost/${name}`,
        new Criterion(
          (unit: Unit, action: Action): boolean => action instanceof ActionType
        ),
        ...criteria,
        new Effect((unit: Unit): number => workLeft(turns, unit))
      ),
    adds = (
      name: string,
      Improvement: typeof TileImprovement,
      YieldType: typeof Yield,
      value: number,
      ...criteria: Criterion[]
    ): TileYield =>
      new TileYield(
        `strategic-resources:tile/yield/${name}`,
        new Criterion((tile: Tile): boolean =>
          hasImprovement(game, tile, Improvement)
        ),
        ...criteria,
        new Effect((): Yield => new YieldType(value, Improvement.name)),
        // For the Civilopedia. The mine's own entry says what the set's adds.
        ...(criteria.length === 0
          ? [
              new Description({
                type: 'improvement_yield',
                subject: Land,
                yield: YieldType,
                value,
                improvement: Improvement,
              }),
            ]
          : [])
      );

  game.classes.register(Camp, OilWell);
  game.availableTileImprovements.register(Camp, OilWell);

  game.rules.register(
    // After `place-deposits`, which makes each special that's a resource a deposit, up to the spacing. The rest go too.
    new WorldBuilt(
      'strategic-resources:world/built/take-off-specials',
      new Low(),
      new Effect((world): void =>
        world.entries().forEach((tile: Tile): void => {
          const specials = specialsToTakeOff(game, tile.terrain());

          if (specials.length > 0) {
            game.terrainFeatures.unregister(...specials);
            tile.clearYieldCache(null);
          }
        })
      )
    ),
    // Changing the terrain gives a tile the special its new terrain has there: never one of these.
    new TerrainChanged(
      'strategic-resources:tile/terrain-changed/take-off-specials',
      new Low(),
      new Effect((tile: Tile, from: Terrain, to: Terrain): void => {
        const specials = specialsToTakeOff(game, to);

        if (specials.length > 0) {
          game.terrainFeatures.unregister(...specials);
          tile.clearYieldCache(null);
          game.players
            .entries()
            .forEach((player: Player) => tile.clearYieldCache(player));
        }
      })
    ),
    // A Camp goes with its animals: clearing a Forest with Game on it leaves nothing to camp by.
    new TerrainChanged(
      'strategic-resources:tile/terrain-changed/take-off-camp',
      new Low(),
      new Criterion((tile: Tile): boolean => hasImprovement(game, tile, Camp)),
      new Criterion((tile: Tile): boolean => {
        const deposit = game.extension(deposits).getByTile(tile);

        return (
          (deposit === null || neededFor(deposit.resource()) !== Camp) &&
          !game.rules.process(CampSite, tile).some(Boolean)
        );
      }),
      new Effect((tile: Tile): void =>
        takeOffAll(tile, (improvement) => improvement instanceof Camp)
      )
    ),

    // What a player can't use yet isn't theirs to spend.
    new DepositUsable(
      'strategic-resources:deposit/usable/improved',
      new Effect((deposit: Deposit): boolean => isWorked(game, deposit))
    ),

    // Any one rule that allows an improvement is enough, so these are beside the set's own for a Mine.
    ...jobs.map(
      ([Improvement]) =>
        new Available(
          `strategic-resources:tile-improvement/available/${Improvement.name}`,
          new Criterion(
            (tile: Tile, Asked: typeof TileImprovement): boolean =>
              Asked === Improvement
          ),
          // A city works what's under it already.
          new Criterion(
            (tile: Tile): boolean =>
              !hasImprovement(game, tile, Improvement) &&
              game.cities.getByTile(tile) === null
          ),
          new Criterion(
            (
              tile: Tile,
              Asked: typeof TileImprovement,
              player: Player
            ): boolean => maySite(game, tile, Improvement, player)
          )
        )
    ),
    ...actionRules(
      'strategic-resources',
      (
        [
          [Camp, BuildCamp],
          [OilWell, BuildOilWell],
        ] as [typeof TileImprovement, typeof BuildCamp | typeof BuildOilWell][]
      ).map(([Improvement, ActionType]) => ({
        improvement: Improvement,
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): Action =>
          new ActionType(
            from,
            to,
            unit,
            game.rules,
            game.turn,
            game.pendingEffects
          ),
      })),
      { ruleRegistry: game.rules }
    ),
    jobTurns('BuildCamp', BuildCamp, CAMP_TURNS),
    jobTurns('BuildOilWell', BuildOilWell, OIL_WELL_TURNS),
    // Both are terrain work, so workers build them together where the rules have them share it, as they do a mine.
    new SharedJob(
      'strategic-resources:unit/shared-job',
      new Criterion((BusyRule: typeof Busy): boolean =>
        [BuildingCamp, BuildingOilWell].includes(BusyRule)
      ),
      new Effect((): boolean => true)
    ),
    // The set says how long a mine takes only where it lets one be dug: elsewhere it would be there at once.
    jobTurns(
      'BuildMine',
      BuildMine,
      MINE_TURNS,
      new Criterion(
        (unit: Unit): boolean => !minedByTheSet(unit.tile().terrain())
      )
    ),

    // One takes the place of another, as a set's mine and irrigation do.
    new Built(
      'strategic-resources:tile-improvement/built/replace',
      new Low(),
      new Criterion((tile: Tile, improvement: TileImprovement): boolean =>
        isOneOf(improvement, exclusive)
      ),
      // Not one finished under a city, which comes off below: it leaves the city's own irrigation.
      new Criterion(
        (tile: Tile, improvement: TileImprovement): boolean =>
          !isOneOf(improvement, ours) || game.cities.getByTile(tile) === null
      ),
      new Effect((tile: Tile, improvement: TileImprovement): void =>
        takeOffAll(
          tile,
          (other) =>
            other.constructor !== improvement.constructor &&
            isOneOf(other, isOneOf(improvement, ours) ? exclusive : ours)
        )
      )
    ),
    // A city founded on the tile while a worker was part way through one: it has no use for it.
    new Built(
      'strategic-resources:tile-improvement/built/under-a-city',
      new Low(),
      new Criterion(
        (tile: Tile, improvement: TileImprovement): boolean =>
          isOneOf(improvement, ours) && game.cities.getByTile(tile) !== null
      ),
      new Effect((tile: Tile, improvement: TileImprovement): void =>
        takeOff(tile, improvement)
      )
    ),
    new Founded(
      'strategic-resources:city/created/take-off-improvements',
      new Effect((city: City): void =>
        takeOffAll(city.tile(), (improvement) => isOneOf(improvement, ours))
      )
    ),
    new Pillageable(
      'strategic-resources:tile-improvement/pillageable',
      new Criterion((improvement: TileImprovement): boolean =>
        isOneOf(improvement, ours)
      ),
      new Effect((): boolean => true)
    ),
    // Before the roads, as a mine goes before them.
    new PillageTarget(
      'strategic-resources:unit/pillage-target',
      new High(),
      new Criterion(
        (unit: Unit, tile: Tile, candidates: TileImprovement[]): boolean =>
          candidates.some((improvement) => isOneOf(improvement, ours))
      ),
      new Effect((unit: Unit, tile: Tile, candidates: TileImprovement[]) =>
        candidates.find((improvement) => isOneOf(improvement, ours))
      )
    ),

    new TileYield(
      'strategic-resources:tile/yield/deposit',
      new Criterion(
        (tile: Tile, player: Player | null): boolean =>
          knownDeposit(game, tile, player) !== null
      ),
      new Effect(
        (tile: Tile, player: Player | null): Yield =>
          new Production(
            DEPOSIT_PRODUCTION,
            knownDeposit(game, tile, player)!.resource().name
          )
      )
    ),
    adds('camp', Camp, Food, CAMP_FOOD),
    adds('oil-well', OilWell, Production, OIL_WELL_PRODUCTION),
    adds(
      'mine',
      Mine,
      Production,
      MINE_PRODUCTION,
      new Criterion((tile: Tile): boolean => !minedByTheSet(tile.terrain()))
    ),
    // What a player has just learnt of changes what its tiles yield to them.
    new Complete(
      'strategic-resources:research/complete/clear-yields',
      new High(),
      new Effect((playerResearch: PlayerResearch, advance: Advance): void =>
        game
          .extension(deposits)
          .entries()
          .forEach((deposit) =>
            deposit.tile().clearYieldCache(playerResearch.player())
          )
      )
    ),

    // For a computer player's workers, and any player's that are automated.
    new TerrainJobs(
      'strategic-resources:terrain-jobs/resources',
      new Effect((tile: Tile, player: Player) =>
        jobs
          .filter(
            ([Improvement]) =>
              !hasImprovement(game, tile, Improvement) &&
              game.cities.getByTile(tile) === null &&
              maySite(game, tile, Improvement, player)
          )
          .flatMap(([Improvement, improvement, action, turns]) => {
            const deposit = knownDeposit(game, tile, player),
              holder =
                deposit !== null &&
                neededFor(deposit.resource()) === Improvement
                  ? holderOfDeposit(game, deposit)
                  : null,
              supplies = holder === player;

            // Not what would supply somebody else; nor, where it supplies nobody, what would take away something built.
            if (
              !supplies &&
              (holder !== null ||
                game.tileImprovements
                  .getByTile(tile)
                  .some((built) => isOneOf(built, exclusive)))
            ) {
              return [];
            }

            return [
              {
                improvement,
                action,
                value: supplies ? SUPPLY_VALUE : FOOD_VALUE,
                turns,
              },
            ];
          })
      )
    ),
    // Every deposit a player holds is one to send them to, if it's beyond the tiles its cities work: within its borders
    //  alone, say, where cities have them.
    new TerrainJobTiles(
      'strategic-resources:terrain-job-tiles/deposits',
      new Effect((player: Player) =>
        game
          .extension(deposits)
          .entries()
          .filter(
            (deposit) =>
              !isWorked(game, deposit) &&
              knownDeposit(game, deposit.tile(), player) !== null &&
              holderOfDeposit(game, deposit) === player
          )
          .map((deposit) => deposit.tile())
      )
    ),
    // They leave a tile for what it's best for: they'd otherwise irrigate round a Camp, or clear it away, for ever.
    new TerrainWorkSite(
      'strategic-resources:terrain-work-site/keep-resources',
      new Effect((tile: Tile, player: Player, job: string): boolean => {
        if (isRouteJob(job) || job === 'cleanPollution') {
          return true;
        }

        const deposit = knownDeposit(game, tile, player),
          holder = deposit === null ? null : holderOfDeposit(game, deposit);

        // One that's somebody else's isn't worked for them, but the tile can be used otherwise.
        if (deposit !== null && holder !== null && holder !== player) {
          return !jobs.some(
            ([Improvement, improvement]) =>
              Improvement === neededFor(deposit.resource()) &&
              improvement === job
          );
        }

        const Wanted =
          deposit === null
            ? ours.find((Improvement) =>
                hasImprovement(game, tile, Improvement)
              ) ?? null
            : neededFor(deposit.resource());

        return (
          Wanted === null ||
          jobs.some(
            ([Improvement, improvement]) =>
              Improvement === Wanted && improvement === job
          )
        );
      })
    )
  );
};

export default registerImprovements;
