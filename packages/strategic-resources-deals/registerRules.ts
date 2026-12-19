import { borrowedBy, lentBy, spare } from './lending';
import { choosing, kindIs, termIs } from '@civ-clone/core-deal/criteria';
import Agreement from '@civ-clone/core-agreement/Agreement';
import { AgreementEnding } from '@civ-clone/core-agreement/agreeing';
import AgreementEnds from '@civ-clone/core-agreement/Rules/AgreementEnds';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
import { ResourceLent } from '@civ-clone/core-resource/Rules';
import ResourceTerm from './ResourceTerm';
import Term from '@civ-clone/core-deal/Term';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import TermValue from '@civ-clone/core-deal/Rules/TermValue';
import valueTo from './value';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { strategicResources } from '@civ-clone/base-strategic-resources/Resources';
import { free, supplied } from '@civ-clone/core-resource/holdings';

/** Lending a strategic resource as a term of a deal in `game`. */
export const register = (game: Game): void => {
  game.classes.register(ResourceTerm);

  game.rules.register(
    new TermInRules(
      'strategic-resources-deals:in-rules',
      kindIs(ResourceTerm),
      new Effect((): boolean => true)
    ),
    new TermChoices(
      'strategic-resources-deals:choices',
      choosing(ResourceTerm),
      // All that each could spare. Less may be put down.
      new Effect((from: Player, to: Player): Term[] =>
        strategicResources
          .map(
            (ResourceType) =>
              new ResourceTerm(
                from,
                to,
                ResourceType,
                spare(game, from, ResourceType)
              )
          )
          .filter((term) => term.amount() > 0)
      )
    ),
    new TermValid(
      'strategic-resources-deals:valid',
      termIs(ResourceTerm),
      new Effect((term: Term): boolean => {
        const lent = term as ResourceTerm,
          amount = lent.amount();

        return (
          Number.isInteger(amount) &&
          amount > 0 &&
          amount <= spare(game, lent.from(), lent.resource())
        );
      })
    ),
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
    ),
    // What their deposits supply no longer covers what they lend, or leaves them short themselves: one was lost, or its
    //  mine pillaged. Nobody is blamed. They can't end it by building, as that takes one that is free.
    new AgreementEnds(
      'strategic-resources-deals:agreement/ends/uncovered',
      new Effect(
        (agreement: Agreement, giver: Player): AgreementEnding | null =>
          agreement
            .running(giver)
            .some(
              (term) =>
                term instanceof ResourceTerm &&
                (lentBy(game, giver, term.resource()) >
                  supplied(game, giver, term.resource()) ||
                  free(game, giver, term.resource()) < 0)
            )
            ? { brokenBy: null, reason: 'uncovered' }
            : null
      )
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
