import { held, knows, used } from '@civ-clone/core-resource/holdings';
import Deal from '@civ-clone/core-deal/Deal';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
import ResourceTerm from './ResourceTerm';
import { lengthOf } from '@civ-clone/core-agreement/agreeing';

/** What one of a resource is worth each turn, in gold, to a player who uses more than they hold. */
export const SHORT = 8;

/** What the first is worth to a player who holds none, and so can build nothing that needs it. */
export const FIRST = 4;

/** What one more is worth to a player with enough for now. */
export const SPARE = 1;

/** What one of a resource is worth each turn to its lender, who can lend only what they have no use for. */
export const LENT = 1;

/**
 * What their last one is: without it they can build nothing that needs it. It is below `FIRST` less what a lender might
 *  stop giving, so one who is really short can still borrow it, but nobody lends theirs only to borrow another's.
 */
export const LENT_LAST = 3;

/**
 * What `term` is worth to `player`, in gold, over as long as it would be lent. To whoever borrows it, the most if they
 *  are short of it, and nothing if they don't know what it is yet. To its lender, a little, as they give up what they
 *  might have used it for, and more if it leaves them with none.
 */
export const valueTo = (
  game: Game,
  term: ResourceTerm,
  player: Player
): number => {
  const amount = term.amount(),
    resource = term.resource() as typeof Resource,
    turns = lengthOf(game, new Deal(term.from(), term.to(), term));

  if (player === term.from()) {
    const last = held(game, player, resource) <= amount;

    return -(amount * LENT + (last ? LENT_LAST - LENT : 0)) * turns;
  }

  if (player !== term.to() || !knows(game, player, resource)) {
    return 0;
  }

  const has = held(game, player, resource),
    missing = Math.min(amount, Math.max(0, used(game, player, resource) - has)),
    first = has <= 0 && missing === 0 ? Math.min(1, amount) : 0;

  return (
    (missing * SHORT + first * FIRST + (amount - missing - first) * SPARE) *
    turns
  );
};

export default valueTo;
