import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
export { borrowedBy, lentBy } from '@civ-clone/base-deal-term-resource/lending';
/**
 * How much more of `ResourceType` `player` could lend: what their own deposits supply, less what they use and what they
 *  lend already. What they borrow can't be lent on.
 */
export declare const spare: (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
) => number;
