import * as assert from 'assert';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import HasEmbassy from '@civ-clone/base-diplomacy/Rules/HasEmbassy';
import {
  HorsesResource,
  IronResource,
} from '@civ-clone/base-strategic-resources/Resources';
import Player from '@civ-clone/core-player/Player';
import { ResourceKnown } from '@civ-clone/core-resource/Rules';
import Resource from '@civ-clone/core-resource/Resource';
import ResourceTerm from '@civ-clone/strategic-resources-deals/ResourceTerm';
import Term from '@civ-clone/core-deal/Term';
import TermAsked from '@civ-clone/deals/Rules/TermAsked';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import TermOffered from '@civ-clone/base-diplomacy/Rules/TermOffered';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import { choosing } from '@civ-clone/core-deal/criteria';
import register from '../registerRules';

describe('asking for a resource', () => {
  const setUp = (known: (typeof Resource)[]) => {
    const game = new Game(),
      [a, b] = [new Player(game.rules), new Player(game.rules)];

    game.players.register(a, b);
    game.rules.register(
      new ResourceKnown(
        new Effect(
          (player: Player, ResourceType: typeof Resource) =>
            player === a && known.includes(ResourceType)
        )
      ),
      // What the other could spare.
      new TermChoices(
        choosing(ResourceTerm),
        new Effect((from: Player, to: Player) =>
          from === b ? [new ResourceTerm(from, to, IronResource, 3)] : []
        )
      )
    );
    game.rules.register(new TermInRules(new Effect((): boolean => true)));
    register(game);

    return {
      a,
      asked: (kind: any = ResourceTerm) =>
        game.rules
          .process(TermAsked, b, a, kind)
          .flat()
          .map(({ term, most }) => [
            (term as ResourceTerm).resource(),
            (term as ResourceTerm).amount(),
            term.from() === b && term.to() === a,
            most,
          ]),
      b,
      game,
    };
  };

  it('can be of any the player knows, not how much there is, without an embassy', () => {
    assert.deepStrictEqual(setUp([HorsesResource]).asked(), [
      [HorsesResource, 1, true, null],
    ]);
    assert.deepStrictEqual(setUp([]).asked(), []);
  });

  it('is of what the other could spare, and up to how much, with one', () => {
    const { a, asked, b, game } = setUp([HorsesResource, IronResource]),
      unknowing = setUp([HorsesResource]);

    game.rules.register(
      new HasEmbassy(
        new Effect(
          (player: Player, other: Player) => player === a && other === b
        )
      )
    );
    assert.deepStrictEqual(asked(), [[IronResource, 3, true, 3]]);

    // Nothing is said of one they haven't discovered.
    unknowing.game.rules.register(new HasEmbassy(new Effect(() => true)));
    assert.deepStrictEqual(unknowing.asked(), []);
  });

  it('says nothing of other kinds of term', () => {
    assert.deepStrictEqual(setUp([HorsesResource]).asked(Term), []);
  });

  it('can be offered by one person to another, and no other kind is for this to say', () => {
    const { a, b, game } = setUp([IronResource]),
      offered = (term: Term) =>
        game.rules.process(TermOffered, term, null as any, null as any);

    assert.deepStrictEqual(offered(new ResourceTerm(a, b, IronResource, 1)), [
      true,
    ]);
    assert.deepStrictEqual(offered(new Term(a, b)), []);
  });
});
