import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
/** How much of `ResourceType` `player` is lending. */
export declare const lentBy: (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
) => number;
/** How much of `ResourceType` `player` is borrowing. */
export declare const borrowedBy: (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
) => number;
/**
 * How much more of `ResourceType` `player` could lend: what their own deposits supply, less what they use and what they
 *  lend already. What they borrow can't be lent on.
 */
export declare const spare: (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
) => number;
