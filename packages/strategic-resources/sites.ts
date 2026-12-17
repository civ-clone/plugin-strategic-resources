import { Camp, OilWell } from './improvements';
import {
  CoalResource,
  HorsesResource,
  IronResource,
  OilResource,
  UraniumResource,
} from '@civ-clone/base-strategic-resources/Resources';
import Deposit, { deposits } from '@civ-clone/core-resource/Deposit';
import { CampSite } from './CampSite';
import Game from '@civ-clone/core-game/Game';
import Mine from '@civ-clone/base-tile-improvement-mine/Mine';
import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { knows } from '@civ-clone/core-resource/holdings';

/** The improvement a deposit of each resource needs before it supplies anything. */
export const improvementFor: [typeof Resource, typeof TileImprovement][] = [
  [HorsesResource, Camp],
  [IronResource, Mine],
  [CoalResource, Mine],
  [OilResource, OilWell],
  [UraniumResource, Mine],
];

/** What a deposit of `ResourceType` needs, or `null` for one that needs nothing. */
export const neededFor = (
  ResourceType: typeof Resource
): typeof TileImprovement | null =>
  improvementFor.find(([Needing]) => Needing === ResourceType)?.[1] ?? null;

export const hasImprovement = (
  game: Game,
  tile: Tile,
  Improvement: typeof TileImprovement
): boolean =>
  game.tileImprovements
    .getByTile(tile)
    .some((improvement) => improvement instanceof Improvement);

/** The deposit on `tile`, where `player` knows its resource. */
export const knownDeposit = (
  game: Game,
  tile: Tile,
  player: Player | null | undefined
): Deposit | null => {
  // Asked of every tile whose yields are worked out, so of the tile first: few have one.
  const deposit = game.extension(deposits).getByTile(tile);

  return deposit !== null &&
    player !== null &&
    player !== undefined &&
    knows(game, player, deposit.resource())
    ? deposit
    : null;
};

/** Whether `deposit` can be used: its improvement is on its tile, or a city is. */
export const isWorked = (game: Game, deposit: Deposit): boolean => {
  const Improvement = neededFor(deposit.resource());

  return (
    Improvement === null ||
    hasImprovement(game, deposit.tile(), Improvement) ||
    game.cities.getByTile(deposit.tile()) !== null
  );
};

/** Whether `tile` has animals of the set's own on it (`CampSite`). */
export const hasAnimals = (game: Game, tile: Tile): boolean =>
  game.rules.process(CampSite, tile).some(Boolean);

/**
 * Whether `player` may have `Improvement` built on `tile` by what the add-on adds: a mine or an Oil Well where they know
 *  of something for it to work, whatever the terrain, and a Camp by horses, or once they know of horses anywhere, by
 *  any animals.
 */
export const maySite = (
  game: Game,
  tile: Tile,
  Improvement: typeof TileImprovement,
  player: Player | null | undefined
): boolean => {
  if (!tile.isLand() || player === null || player === undefined) {
    return false;
  }

  const deposit = knownDeposit(game, tile, player);

  return (
    (deposit !== null && neededFor(deposit.resource()) === Improvement) ||
    (Improvement === Camp &&
      hasAnimals(game, tile) &&
      knows(game, player, HorsesResource))
  );
};
