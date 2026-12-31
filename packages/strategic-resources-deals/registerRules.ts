import { borrowedBy, lentBy, spare } from './lending';
import { termIs } from '@civ-clone/core-deal/criteria';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
import { ResourceLent } from '@civ-clone/core-resource/Rules';
import ResourceTerm from './ResourceTerm';
import Term from '@civ-clone/core-deal/Term';
import TermValue from '@civ-clone/core-deal/Rules/TermValue';
import { lendingRules } from '@civ-clone/base-deal-term-resource/lendingRules';
import { register as registerTerm } from '@civ-clone/base-deal-term-resource/registerRules';
import valueTo from './value';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { strategicResources } from '@civ-clone/base-strategic-resources/Resources';
import { free, supplied } from '@civ-clone/core-resource/holdings';

/** Lending a strategic resource as a term of a deal in `game`. */
export const register = (game: Game): void => {
  registerTerm(game);

  game.rules.register(
    ...lendingRules('strategic-resources-deals', {
      resources: strategicResources,
      spare: (from, to, resource) =>
        spare(game, from, resource as typeof Resource),
      // Not once a deposit was lost, or its mine pillaged, so that there is less than they lend, or than they use besides.
      //  They can't end it by building, as that takes one that is free.
      isCovered: (loan) => {
        const giver = loan.from(),
          resource = loan.resource() as typeof Resource;

        return (
          lentBy(game, giver, resource) <= supplied(game, giver, resource) &&
          free(game, giver, resource) >= 0
        );
      },
    }),
    new TermValue(
      'strategic-resources-deals:value',
      termIs(ResourceTerm),
      new Effect((term: Term, player: Player): number =>
        valueTo(game, term as ResourceTerm, player)
      )
    ),
    new ResourceLent(
      'strategic-resources-deals:lent',
      new Effect(
        (player: Player, ResourceType: typeof Resource): number =>
          borrowedBy(game, player, ResourceType) -
          lentBy(game, player, ResourceType)
      )
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
