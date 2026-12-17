import * as civ1Features from '@civ-clone/civ1-world/TerrainFeatures';
import * as civ1Terrains from '@civ-clone/civ1-world/Terrains';
import * as civ2Features from '@civ-clone/civ2-world/TerrainFeatures';
import * as civ2Terrains from '@civ-clone/civ2-world/Terrains';
import Deposit, { deposits } from '@civ-clone/core-resource/Deposit';
import Advance from '@civ-clone/core-science/Advance';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import Player from '@civ-clone/core-player/Player';
import Monarchy from '@civ-clone/base-government-monarchy/Monarchy';
import PlayerGovernment from '@civ-clone/core-government/PlayerGovernment';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { Requirement } from '@civ-clone/core-requirement/Requirement';
import Resource from '@civ-clone/core-resource/Resource';
import { Settlers as Civ1Settlers } from '@civ-clone/civ1-unit/Units';
import { Settlers as Civ2Settlers } from '@civ-clone/civ2-unit/Units';
import Tiles from '@civ-clone/core-city/Rules/Tiles';
import Tileset from '@civ-clone/core-world/Tileset';
import Effect from '@civ-clone/core-rule/Effect';
import { specialResourceTypes } from '@civ-clone/civ2-world/lib/terrainTable';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import { createRng } from '@civ-clone/core-random/Rng';
import { register } from '../../registerRules';
import {
  civ1Needs,
  register as registerCiv1,
} from '@civ-clone/strategic-resources-civ1/registerRules';
import { register as registerCiv1Units } from '@civ-clone/civ1-unit/registerRules';
import { register as registerCiv1World } from '@civ-clone/civ1-world/registerRules';
import {
  civ2Needs,
  register as registerCiv2,
} from '@civ-clone/strategic-resources-civ2/registerRules';
import { register as registerCiv2Units } from '@civ-clone/civ2-unit/registerRules';
import { register as registerCiv2World } from '@civ-clone/civ2-world/registerRules';

const SIZE = 12;

class NeverLearnt extends Advance {}

class MapGenerator extends Generator {
  #terrain: (x: number, y: number) => typeof Terrain;
  #rules: RuleRegistry;

  constructor(
    terrain: (x: number, y: number) => typeof Terrain,
    rules: RuleRegistry
  ) {
    super(SIZE, SIZE);

    this.#terrain = terrain;
    this.#rules = rules;
  }

  generate(): Promise<Terrain[]> {
    return Promise.resolve(
      new Array(SIZE * SIZE)
        .fill(0)
        .map(
          (_, index) =>
            new (this.#terrain(index % SIZE, Math.floor(index / SIZE)))(
              this.#rules
            )
        )
    );
  }
}

/** Each rule set with the add-on: its terrains and specials, and what its game registers. */
export const sets = {
  civ1: {
    features: civ1Features,
    terrains: civ1Terrains,
    needs: civ1Needs,
    Worker: Civ1Settlers as unknown as typeof Unit,
    // Civilization places its own by position.
    specials: [],
    registers: [registerCiv1World, registerCiv1Units, register, registerCiv1],
  },
  civ2: {
    features: civ2Features,
    terrains: civ2Terrains,
    needs: civ2Needs,
    Worker: Civ2Settlers as unknown as typeof Unit,
    specials: specialResourceTypes,
    registers: [registerCiv2World, registerCiv2Units, register, registerCiv2],
  },
};

/** A game of `set` with the add-on, on a 12 by 12 map of `terrain`, and a player who knows nothing. */
export const setUp = async (
  set: keyof typeof sets,
  terrain: typeof Terrain | ((x: number, y: number) => typeof Terrain),
  seed = 1008
) => {
  const game = new Game({ rng: createRng(seed) }),
    { Worker, needs, registers, specials } = sets[set];

  registers.forEach((registerOn) => registerOn(game));
  game.availableTerrainFeatures.register(...specials);
  // What needs a resource shows it once it's allowed, so the city improvements, whose own packages say with what advance
  //  they come and aren't here, wait for one nobody learns.
  needs
    .map(([Item]) => Item)
    .filter(
      (Item) =>
        !game.requirements
          .for(Item, 'requires')
          .some(({ targets }) =>
            (targets as any[]).some(
              ({ prototype }) => prototype instanceof Advance
            )
          )
    )
    .forEach((Item) =>
      game.requirements.register(
        new Requirement({
          id: `test:needs-advance/${Item.name}`,
          subject: Item,
          relation: 'requires',
          targets: [NeverLearnt],
        })
      )
    );
  // civ1-city and civ2-city have a city's area. Two tiles each way will do here.
  game.rules.register(
    new Tiles(new Effect((city: City) => Tileset.fromSurrounding(city.tile())))
  );

  const world = new World(
    new MapGenerator(
      terrain.prototype instanceof Terrain
        ? () => terrain as typeof Terrain
        : (terrain as (x: number, y: number) => typeof Terrain),
      game.rules
    ),
    game.rules,
    game.landMasses
  );

  await world.build();

  const player = new Player(game.rules),
    research = new PlayerResearch(player, game.advances, game.rules);

  game.players.register(player);
  game.playerResearch.register(research);

  // Despotism would take one back off a tile that gives more than 2.
  const government = new PlayerGovernment(
    player,
    game.availableGovernments,
    game.rules
  );

  government.set(new Monarchy());
  game.playerGovernments.register(government);

  // As base-player's rules do for every player who knows the tile.
  [Built, Removed].forEach((Changed) =>
    game.rules.register(
      new Changed(new Effect((tile: Tile) => tile.clearYieldCache(player)))
    )
  );

  const at = (x: number, y: number): Tile => world.get(x, y),
    yieldOf = (tile: Tile, name: string): number =>
      tile
        .yields(player)
        .filter((tileYield) => tileYield.constructor.name === name)
        .reduce((total, tileYield) => total + tileYield.value(), 0);

  return {
    at,
    game,
    player,
    world,
    city: (tile: Tile): City => {
      const city = new City(player, tile, 'City', game.rules);

      if (!game.cities.includes(city)) {
        game.cities.register(city);
      }

      return city;
    },
    deposit: (tile: Tile, ResourceType: typeof Resource, amount = 2) => {
      const there = game.extension(deposits).getByTile(tile);

      if (there !== null) {
        game.extension(deposits).unregister(there);
      }

      const deposit = new Deposit(tile, ResourceType, amount);

      game.extension(deposits).register(deposit);
      tile.clearYieldCache(null);
      tile.clearYieldCache(player);

      return deposit;
    },
    /** A tile with neither a deposit nor a special on it. */
    plain: (): Tile =>
      world
        .entries()
        .find(
          (tile: Tile) =>
            game.extension(deposits).getByTile(tile) === null &&
            game.terrainFeatures.getByTerrain(tile.terrain()).length === 0
        )!,
    learn: (...advances: (typeof Advance)[]): void =>
      advances.forEach((AdvanceType) => research.addAdvance(AdvanceType)),
    names: (tile: Tile): string[] =>
      game.tileImprovements
        .getByTile(tile)
        .map((improvement) => improvement.constructor.name)
        .sort(),
    yieldOf,
    worker: (tile: Tile): Unit => {
      const unit = new Worker(null, player, tile, game.rules);

      unit.moves().set(1);

      return unit;
    },
  };
};

export const offered = (unit: Unit): string[] =>
  unit.actions(unit.tile()).map((action) => action.constructor.name);
