import { supplied, used } from '@civ-clone/core-resource/holdings';
import { agreements } from '@civ-clone/core-agreement/Agreement';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
import ResourceTerm from './ResourceTerm';

/** Every loan of `ResourceType` to or from `player` that is running. */
const loansOf = (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
): ResourceTerm[] =>
  game
    .extension(agreements)
    .getByPlayer(player)
    .flatMap((agreement) => agreement.running())
    .filter(
      (term): term is ResourceTerm =>
        term instanceof ResourceTerm && term.resource() === ResourceType
    );

const total = (terms: ResourceTerm[]): number =>
  terms.reduce((sum, term) => sum + term.amount(), 0);

/** How much of `ResourceType` `player` is lending. */
export const lentBy = (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
): number =>
  total(
    loansOf(game, player, ResourceType).filter((term) => term.from() === player)
  );

/** How much of `ResourceType` `player` is borrowing. */
export const borrowedBy = (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
): number =>
  total(
    loansOf(game, player, ResourceType).filter((term) => term.to() === player)
  );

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
