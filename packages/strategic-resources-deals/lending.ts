import { supplied, used } from '@civ-clone/core-resource/holdings';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
import { lentBy } from '@civ-clone/base-deal-term-resource/lending';

export { borrowedBy, lentBy } from '@civ-clone/base-deal-term-resource/lending';

/**
 * How much more of `ResourceType` `player` could lend: what their own deposits supply, less what they use and what they
 *  lend already. What they borrow can't be lent on.
 */
export const spare = (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
): number =>
  Math.max(
    0,
    supplied(game, player, ResourceType) -
      used(game, player, ResourceType) -
      lentBy(game, player, ResourceType)
  );
