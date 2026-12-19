import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import ResourceTerm from './ResourceTerm';
/** What one of a resource is worth each turn, in gold, to a player who uses more than they hold. */
export declare const SHORT = 8;
/** What the first is worth to a player who holds none, and so can build nothing that needs it. */
export declare const FIRST = 4;
/** What one more is worth to a player with enough for now. */
export declare const SPARE = 1;
/** What one of a resource is worth each turn to its lender, who can lend only what they have no use for. */
export declare const LENT = 1;
/**
 * What their last one is: without it they can build nothing that needs it. It is below `FIRST` less what a lender might
 *  stop giving, so one who is really short can still borrow it, but nobody lends theirs only to borrow another's.
 */
export declare const LENT_LAST = 3;
/**
 * What `term` is worth to `player`, in gold, over as long as it would be lent. To whoever borrows it, the most if they
 *  are short of it, and nothing if they don't know what it is yet. To its lender, a little, as they give up what they
 *  might have used it for, and more if it leaves them with none.
 */
export declare const valueTo: (
  game: Game,
  term: ResourceTerm,
  player: Player
) => number;
export default valueTo;
