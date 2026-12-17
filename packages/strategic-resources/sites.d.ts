import Deposit from '@civ-clone/core-resource/Deposit';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
/** The improvement a deposit of each resource needs before it supplies anything. */
export declare const improvementFor: [
  typeof Resource,
  typeof TileImprovement
][];
/** What a deposit of `ResourceType` needs, or `null` for one that needs nothing. */
export declare const neededFor: (
  ResourceType: typeof Resource
) => typeof TileImprovement | null;
export declare const hasImprovement: (
  game: Game,
  tile: Tile,
  Improvement: typeof TileImprovement
) => boolean;
/** The deposit on `tile`, where `player` knows its resource. */
export declare const knownDeposit: (
  game: Game,
  tile: Tile,
  player: Player | null | undefined
) => Deposit | null;
/** Whether `deposit` can be used: its improvement is on its tile, or a city is. */
export declare const isWorked: (game: Game, deposit: Deposit) => boolean;
/** Whether `tile` has animals of the set's own on it (`CampSite`). */
export declare const hasAnimals: (game: Game, tile: Tile) => boolean;
/**
 * Whether `player` may have `Improvement` built on `tile` by what the add-on adds: a mine or an Oil Well where they know
 *  of something for it to work, whatever the terrain, and a Camp by horses, or once they know of horses anywhere, by
 *  any animals.
 */
export declare const maySite: (
  game: Game,
  tile: Tile,
  Improvement: typeof TileImprovement,
  player: Player | null | undefined
) => boolean;
