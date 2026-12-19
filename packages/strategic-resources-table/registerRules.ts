import TermAsked, { Asked } from '@civ-clone/deals/Rules/TermAsked';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import ResourceTerm from '@civ-clone/strategic-resources-deals/ResourceTerm';
import { TermType } from '@civ-clone/core-deal/Term';
import { choicesOf } from '@civ-clone/core-deal/terms';
import { choosing } from '@civ-clone/core-deal/criteria';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { hasEmbassy } from '@civ-clone/base-diplomacy/lib/embassy';
import { knows } from '@civ-clone/core-resource/holdings';
import { strategicResources } from '@civ-clone/base-strategic-resources/Resources';

/** Asking another player to lend a strategic resource, on `game`'s table. */
export const register = (game: Game): void =>
  game.rules.register(
    new TermAsked(
      'strategic-resources-table:asked',
      choosing(ResourceTerm) as any,
      // With an embassy, what the other could spare, and how much of it. Without one, any resource the player knows of,
      //  as they can't tell what the other has.
      new Effect((from: Player, to: Player, kind: TermType): Asked[] =>
        hasEmbassy(
          { interactionRegistry: game.interactions, ruleRegistry: game.rules },
          to,
          from
        )
          ? choicesOf(from, to, kind, game.rules).map((term) => ({
              term,
              most: (term as ResourceTerm).amount(),
            }))
          : strategicResources
              .filter((ResourceType) => knows(game, to, ResourceType))
              .map((ResourceType) => ({
                term: new ResourceTerm(from, to, ResourceType, 1),
                most: null,
              }))
      )
    )
  );

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
