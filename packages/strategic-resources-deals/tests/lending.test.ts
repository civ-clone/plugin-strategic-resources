import * as assert from 'assert';
import Deposit, { deposits } from '@civ-clone/core-resource/Deposit';
import {
  HorsesResource,
  IronResource,
} from '@civ-clone/base-strategic-resources/Resources';
import { ResourceKnown, ResourceNeed } from '@civ-clone/core-resource/Rules';
import { borrowedBy, lentBy, spare } from '../lending';
import Agreement, { agreements } from '@civ-clone/core-agreement/Agreement';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Criterion from '@civ-clone/core-rule/Criterion';
import Deal from '@civ-clone/core-deal/Deal';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import ResourceTerm from '../ResourceTerm';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { brokenAgreements } from '@civ-clone/core-agreement/BrokenAgreement';
import { carryOut } from '@civ-clone/core-deal/carryOut';
import { checkDeal } from '@civ-clone/core-deal/settle';
import { choicesOf, valueOf } from '@civ-clone/core-deal/terms';
import { held } from '@civ-clone/core-resource/holdings';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';
import { strategicResources } from '@civ-clone/base-strategic-resources/Resources';
import register from '../registerRules';
import { register as registerAgreements } from '@civ-clone/core-agreement/registerRules';

class Rider {}
class Greek extends Civilization {}
class English extends Civilization {}

describe('lending a resource', () => {
  // `a` holds and knows horses: one deposit for each amount, and as many riders as `riders`. `b` and `c` have nothing,
  //  and don't know what a horse is.
  const setUp = (amounts: number[], riders = 0) => {
    const game = new Game(),
      [a, b, c] = [1, 2, 3].map(() => new Player(game.rules)),
      knowing = new Set([a]),
      // Who has how many riders, where it isn't as set up.
      others = new Map<Player, number>(),
      tiles = amounts.map((_, x) => ({
        x: () => x,
        y: () => 0,
        distanceFrom: () => 0,
      })),
      city = {
        destroyed: () => false,
        player: () => a,
        tile: () => tiles[0],
        tiles: () => tiles,
      },
      found = tiles.map(
        (tile, i) => new Deposit(tile as any, HorsesResource, amounts[i])
      );

    Object.assign(game as any, {
      cities: {
        entries: () => [city],
        getByPlayer: (player: Player) => (player === a ? [city] : []),
      },
      cityImprovements: { getByCity: () => [] },
      units: {
        getByPlayer: (player: Player) =>
          Array.from(
            {
              length: others.get(player) ?? (player === a ? riders : 0),
            },
            () => new Rider()
          ),
      },
      workedTiles: { getByTile: () => null },
    });
    game.extension(deposits).register(...found);
    game.rules.register(
      new ResourceKnown(new Effect((player: Player) => knowing.has(player))),
      new ResourceNeed(
        new Criterion((Item: unknown) => Item === Rider),
        new Effect((): any => [[HorsesResource, 1]])
      )
    );
    registerAgreements(game);
    register(game);

    const lend = (
      from: Player,
      to: Player,
      amount: number,
      Type = HorsesResource
    ) => new Deal(from, to, new ResourceTerm(from, to, Type, amount));

    return {
      a,
      b,
      c,
      found,
      game,
      knowing,
      others,
      has: (...players: Player[]) =>
        players.map((player) => held(game, player, HorsesResource)),
      lend,
      lent: async (from: Player, to: Player, amount: number) => {
        const deal = lend(from, to, amount);

        assert.strictEqual(checkDeal(deal, game.rules), null);
        await carryOut(deal, game.rules);
      },
      valid: (from: Player, to: Player, amount: number, Type?: any) =>
        checkDeal(lend(from, to, amount, Type), game.rules) === null,
    };
  };

  it('counts for the borrower at once, known or not, and against the lender', async () => {
    const { a, b, game, has, lent } = setUp([3]);

    await lent(a, b, 2);

    assert.deepStrictEqual(has(a, b), [1, 2]);
    assert.deepStrictEqual(
      [lentBy(game, a, HorsesResource), borrowedBy(game, b, HorsesResource)],
      [2, 2]
    );
  });

  it('can be only what the lender has spare: not what they use, lend already or borrow', async () => {
    const { a, b, c, game, lent, valid } = setUp([2, 2], 1);

    assert.deepStrictEqual([valid(a, b, 3), valid(a, b, 4)], [true, false]);
    await lent(a, b, 2);
    assert.strictEqual(spare(game, a, HorsesResource), 1);
    assert.deepStrictEqual([valid(a, c, 1), valid(a, c, 2)], [true, false]);
    assert.strictEqual(valid(b, c, 1), false);
    assert.strictEqual(valid(a, b, 1, IronResource), false);
    [0, -1, 0.5, NaN].forEach((amount) =>
      assert.strictEqual(valid(a, c, amount), false)
    );
  });

  it('is offered as all that could be spared of each resource', () => {
    const { a, b, game } = setUp([2, 2], 1);

    assert.deepStrictEqual(
      (choicesOf(a, b, ResourceTerm, game.rules) as ResourceTerm[]).map(
        (term) => [term.resource(), term.amount()]
      ),
      [[HorsesResource, 3]]
    );
    assert.deepStrictEqual(choicesOf(b, a, ResourceTerm, game.rules), []);
  });

  it('goes on a deal once for each resource', () => {
    const { a, b, game } = setUp([4]),
      horses = () => new ResourceTerm(a, b, HorsesResource, 2);

    assert.strictEqual(
      checkDeal(new Deal(a, b, horses(), horses()), game.rules)?.reason,
      'repeated'
    );
  });

  it('is counted for each resource apart', async () => {
    const { a, b, game, lent } = setUp([3]);

    game
      .extension(agreements)
      .register(
        new Agreement(a, b, [new ResourceTerm(a, b, IronResource, 1)], 30, 1)
      );
    await lent(a, b, 2);
    assert.deepStrictEqual(
      [HorsesResource, IronResource].map((Type) => [
        lentBy(game, a, Type),
        borrowedBy(game, b, Type),
      ]),
      [
        [2, 2],
        [1, 1],
      ]
    );
  });

  it('is worth the most to a player short of it, and nothing to one who doesn’t know it', () => {
    const { a, b, game, knowing, others } = setUp([6]),
      worth = (player: Player) =>
        valueOf(new ResourceTerm(a, b, HorsesResource, 3), player, game.rules) /
        30;

    assert.deepStrictEqual([worth(a), worth(b)], [-3, 0]);
    knowing.add(b);
    // One to build with, and two over.
    assert.strictEqual(worth(b), 4 + 2);
    others.set(b, 2);
    assert.strictEqual(worth(b), 2 * 8 + 1);
  });

  it('is worth less to a player who has some already', async () => {
    const { a, b, game, knowing, lent, others } = setUp([6]),
      worth = () =>
        valueOf(new ResourceTerm(a, b, HorsesResource, 3), b, game.rules) / 30;

    knowing.add(b);
    others.set(b, 2);
    await lent(a, b, 1);
    assert.strictEqual(worth(), 1 * 8 + 2);
  });

  it('goes back after 30 of the lender’s turns', async () => {
    const { a, b, game, has, lent } = setUp([2]);

    await lent(a, b, 1);

    for (let turn = 1; turn < 30; turn++) {
      game.rules.process(TurnStart, a);
      game.rules.process(TurnStart, b);
    }

    assert.deepStrictEqual(has(a, b), [1, 1]);
    game.rules.process(TurnStart, a);
    assert.deepStrictEqual(has(a, b), [2, 0]);
  });

  it('ends newest first, with nobody blamed, when the lender’s deposits no longer cover it', async () => {
    const { a, b, c, found, game, has, lent } = setUp([1, 1]);

    await lent(a, b, 1);
    await lent(a, c, 1);
    game.extension(deposits).unregister(found[1]);

    // The borrowers have it until the lender's turn.
    assert.deepStrictEqual(has(a, b, c), [-1, 1, 1]);
    game.rules.process(TurnStart, a);
    assert.deepStrictEqual(has(a, b, c), [0, 1, 0]);
    assert.deepStrictEqual(game.extension(brokenAgreements).entries(), []);

    // A lender who still covers what they lend keeps it.
    game.rules.process(TurnStart, a);
    assert.deepStrictEqual(
      game
        .extension(agreements)
        .entries()
        .map((agreement: Agreement) => agreement.other()),
      [b]
    );
  });

  it('ends when a lost deposit leaves the lender short of what they use', async () => {
    const { a, b, found, game, has, lent } = setUp([2, 2], 2);

    await lent(a, b, 2);
    game.rules.process(TurnStart, a);
    assert.deepStrictEqual(has(a, b), [2, 2]);

    // What is left would cover the loan, or their riders, not both.
    game.extension(deposits).unregister(found[1]);
    game.rules.process(TurnStart, a);
    assert.deepStrictEqual(has(a, b), [2, 0]);
    assert.deepStrictEqual(game.extension(brokenAgreements).entries(), []);
  });

  it('ends when what the lender has left is only what they borrow', async () => {
    const { a, b, c, found, game, has, lent } = setUp([1]);

    await lent(a, b, 1);
    // What they're lent isn't theirs to lend on, though it would cover the loan.
    game
      .extension(agreements)
      .register(
        new Agreement(c, a, [new ResourceTerm(c, a, HorsesResource, 1)], 30, 1)
      );
    game.extension(deposits).unregister(found[0]);
    assert.deepStrictEqual(has(a, b), [0, 1]);

    game.rules.process(TurnStart, a);
    assert.deepStrictEqual(has(a, b), [1, 0]);
    assert.deepStrictEqual(game.extension(brokenAgreements).entries(), []);
  });

  it('costs the lender more where it is the last they have, but less than one who is short would pay', () => {
    const { a, b, game, knowing, others } = setUp([3]),
      worth = (player: Player, amount: number) =>
        valueOf(
          new ResourceTerm(a, b, HorsesResource, amount),
          player,
          game.rules
        ) / 30;

    knowing.add(b);
    assert.deepStrictEqual(
      [1, 2, 3].map((amount) => worth(a, amount)),
      [-1, -2, -5]
    );
    // All three leave the borrower only with one to build with and two over: not worth it. Short of them, it is.
    assert.strictEqual(worth(b, 3), 4 + 2);
    others.set(b, 3);
    assert.strictEqual(worth(b, 3), 3 * 8);
  });

  it('is still lent after a save', () => {
    const newGame = () => {
        const game = new Game();

        registerClasses(game);
        game.classes.register(Greek, English, ...strategicResources);
        game.engine.registerPlugins({ '@civ-clone/core-save-game': 'test' });
        registerAgreements(game);
        register(game);

        return game;
      },
      game = newGame(),
      loaded = newGame(),
      [a, b] = [Greek, English].map((Nation) => {
        const player = new Player(game.rules);

        player.setCivilization(new Nation());
        game.players.register(player);

        return player;
      });

    game
      .extension(agreements)
      .register(
        new Agreement(a, b, [new ResourceTerm(a, b, IronResource, 2)], 30, 1)
      );
    hydrate(JSON.parse(JSON.stringify(save(game))), loaded);

    const [agreement] = loaded.extension(agreements).entries(),
      [from, to] = agreement.players();

    assert.deepStrictEqual(
      [held(loaded, from, IronResource), held(loaded, to, IronResource)],
      [-2, 2]
    );
    assert.strictEqual(held(loaded, to, HorsesResource), 0);
  });
});
