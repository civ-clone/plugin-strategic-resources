import * as assert from 'assert';
import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import Deposit, { deposits } from '@civ-clone/core-resource/Deposit';
import {
  HorsesResource,
  IronResource,
} from '@civ-clone/base-strategic-resources/Resources';
import { mayShow, neededBy, usersOf } from '../needs';
import registerNeeds from '../registerNeeds';
import { register, WAITING_FOR_RESOURCE } from '../registerRules';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Build from '@civ-clone/core-city-build/Rules/Build';
import BuildingHeld from '@civ-clone/core-city-build/Rules/BuildingHeld';
import Game from '@civ-clone/core-game/Game';
import Hold from '@civ-clone/core-city-build/Rules/Hold';
import IronWorking from '@civ-clone/base-science-advance-ironworking/IronWorking';
import Refining from '@civ-clone/base-science-advance-refining/Refining';
import { Requirement } from '@civ-clone/core-requirement/Requirement';
import SteamEngine from '@civ-clone/base-science-advance-steamengine/SteamEngine';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Unit from '@civ-clone/core-unit/Unit';
import { knows } from '@civ-clone/core-resource/holdings';
import Player from '@civ-clone/core-player/Player';
import PlayerTile from '@civ-clone/core-player-world/PlayerTile';
import { mayUpgrade } from '@civ-clone/base-unit-upgrade/lib/mayUpgrade';

class Rider extends Unit {}
class HeavyRider extends Unit {}
class Walker extends Unit {}
class Smith extends Unit {}

describe("the add-on's rules", () => {
  // A game with the add-on and a table of its own, and one city, whose area has a deposit of `amount` horses. What the
  //  rules read of a player, a city and its build are stand-ins.
  const setUp = (amount = 1) => {
    const game = new Game(),
      known = new Set<unknown>(),
      playerOf = (civilization: object = {}): any => ({
        civilization: () => civilization,
      }),
      player = playerOf(),
      rival = playerOf(),
      barbarians = playerOf(Object.create(Barbarian.prototype)),
      tile: any = { x: () => 1, y: () => 1, distanceFrom: () => 0 },
      units: [any, any][] = [],
      builds = new Map<any, any>(),
      clients: any[] = [],
      city: any = {
        destroyed: () => false,
        player: () => player,
        tile: () => tile,
        tiles: () => [tile],
      },
      unitOf = (Type: any, owner: any = player): any => {
        const unit = Object.create(Type.prototype);

        unit.player = () => owner;

        return unit;
      },
      building = { item: null as any },
      cancelled: string[] = [],
      cityBuild: any = {
        auto: () => false,
        building: () =>
          building.item === null ? null : { item: () => building.item },
        cancel: (reason: string) => cancelled.push(reason),
        city: () => city,
      };

    builds.set(city, cityBuild);
    Object.assign(game as any, {
      cities: {
        entries: () => [city],
        getByPlayer: (owner: any) => (owner === player ? [city] : []),
        // The horses are under the city, so they need no Camp.
        getByTile: (of: any) => (of === tile ? city : null),
      },
      cityBuilds: { getByCity: (of: any) => builds.get(of) },
      cityImprovements: { getByCity: () => [] },
      clients: { getBy: () => clients },
      playerResearch: {
        getByPlayer: (owner: any) => {
          assert.notStrictEqual(
            owner,
            barbarians,
            'barbarians research nothing'
          );

          return { completed: (Advance: unknown) => known.has(Advance) };
        },
      },
      units: {
        getByPlayer: (owner: any) =>
          units.filter(([of]) => of === owner).map(([, unit]) => unit),
      },
      workedTiles: { getByTile: () => null },
    });
    register(game);
    registerNeeds(game, 'test', [
      [Rider as any, HorsesResource],
      [HeavyRider as any, HorsesResource],
      [Smith as any, IronResource],
    ]);
    game
      .extension(deposits)
      .register(new Deposit(tile, HorsesResource, amount));

    return {
      barbarians,
      building,
      cancelled,
      city,
      cityBuild,
      clients,
      game,
      known,
      player,
      rival,
      unitOf,
      own: (Type: any, owner: any = player) =>
        units.push([owner, unitOf(Type, owner)]),
      canStart: (Type: any): boolean =>
        game.rules
          .process(Build, city, Type)
          .every((criterion: any) => criterion.validate()),
      waits: (Type: any): boolean =>
        game.rules
          .get(Hold)
          .some(
            (rule: any) =>
              rule.id() === WAITING_FOR_RESOURCE &&
              rule.validate(cityBuild, Type)
          ),
      fight: (attacker: any, defender: any): number[] => {
        const attack = new Attack(4),
          defence = new Defence(2);

        game.rules.process(Strength, attacker, defender, attack, defence);

        return [attack.value(), defence.value()];
      },
    };
  };

  it('let a city start what it has the resource for, and not once none is free', () => {
    const { canStart, own } = setUp(1);

    assert.strictEqual(canStart(Rider), true);
    own(Rider);
    assert.strictEqual(canStart(Rider), false);
    assert.strictEqual(canStart(Walker), true);
  });

  it('leave a city the item it is building, which waits for the resource', () => {
    const { building, canStart, own, waits } = setUp(1);

    building.item = Rider;
    assert.strictEqual(waits(Rider), false);
    // Another city finishes first.
    own(Rider);
    assert.strictEqual(canStart(Rider), true);
    assert.strictEqual(canStart(HeavyRider), false);
    assert.strictEqual(waits(Rider), true);
    assert.strictEqual(waits(Walker), false);
  });

  it('have a computer player, or a city on Auto, choose again for a build that waits, and not a person', () => {
    const { cancelled, cityBuild, clients, game } = setUp(),
      turn = (held = [WAITING_FOR_RESOURCE]) =>
        game.rules.process(BuildingHeld, cityBuild, Rider as any, held);

    clients.push({});
    turn();
    assert.deepStrictEqual(cancelled, []);
    cityBuild.auto = () => true;
    turn();
    assert.deepStrictEqual(cancelled, ['unavailable']);
    cityBuild.auto = () => false;
    clients[0] = Object.create(AIClient.prototype);
    turn();
    assert.strictEqual(cancelled.length, 2);
    // Held for another reason, which isn't this one's business.
    turn(['another:hold']);
    assert.strictEqual(cancelled.length, 2);
  });

  it('halve the strength of units a player is short of the resource for, attacking or defending', () => {
    const { fight, own, rival, unitOf } = setUp(1),
      rider = unitOf(Rider),
      walker = unitOf(Walker, rival);

    own(Rider);
    assert.deepStrictEqual(fight(rider, walker), [4, 2]);
    own(Rider);
    assert.deepStrictEqual(fight(rider, walker), [2, 2]);
    assert.deepStrictEqual(fight(walker, rider), [4, 1]);
    assert.deepStrictEqual(fight(unitOf(Walker), walker), [4, 2]);
  });

  it('ask nothing of barbarians', () => {
    const { barbarians, fight, game, own, rival, unitOf } = setUp(1);

    own(Rider, barbarians);
    assert.deepStrictEqual(
      fight(unitOf(Rider, barbarians), unitOf(Walker, rival)),
      [4, 2]
    );
    assert.strictEqual(
      mayUpgrade(unitOf(Walker, barbarians), Rider, game.rules),
      true
    );
  });

  it('refuse an upgrade to a unit whose resource isn’t free, counting what the unit uses already', () => {
    const { game, own, unitOf } = setUp(1),
      may = (From: any, To: any) => mayUpgrade(unitOf(From), To, game.rules);

    assert.strictEqual(may(Walker, Rider), true);
    own(Rider);
    assert.strictEqual(may(Walker, Rider), false);
    assert.strictEqual(may(Rider, HeavyRider), true);
    assert.strictEqual(may(Rider, Smith), false);
    assert.strictEqual(may(Rider, Walker), true);
  });

  it('show a resource with its advance, or with any that allows something that needs it', () => {
    const { game, known, player } = setUp(),
      advances = (Item: any) =>
        game.requirements.register(
          new Requirement({
            id: `test:needs-advance/${Item.name}`,
            subject: Item,
            relation: 'requires',
            targets: [IronWorking],
          })
        );

    advances(Smith);
    assert.strictEqual(knows(game, player, HorsesResource), true);
    assert.strictEqual(knows(game, player, IronResource), false);
    known.add(IronWorking);
    assert.strictEqual(knows(game, player, IronResource), true);
  });

  it('say what needs a resource, and which advances may show it', () => {
    const { game } = setUp();

    game.requirements.register(
      new Requirement({
        id: 'test:needs-advance/Smith',
        subject: Smith as any,
        relation: 'requires',
        targets: [Refining],
      })
    );
    assert.deepStrictEqual(neededBy(game, HorsesResource), [Rider, HeavyRider]);
    assert.deepStrictEqual(neededBy(game, IronResource), [Smith]);
    assert.deepStrictEqual(
      [IronWorking, Refining, SteamEngine].map((AdvanceType) =>
        mayShow(game, AdvanceType, IronResource)
      ),
      [true, true, false]
    );
  });

  it('count the units and the buildings that use a resource apart', () => {
    const { city, game, own, player, rival, unitOf } = setUp();

    own(Rider);
    own(HeavyRider);
    own(Walker);
    own(Smith);
    own(Rider, rival);
    // Anything a city has that uses one counts as a building.
    (game as any).cityImprovements.getByCity = (of: any) =>
      of === city ? [unitOf(Smith), unitOf(Walker)] : [];

    assert.deepStrictEqual(usersOf(game, player, HorsesResource), {
      units: 2,
      buildings: 0,
    });
    assert.deepStrictEqual(usersOf(game, player, IronResource), {
      units: 1,
      buildings: 1,
    });
  });

  it('tell each player only of the deposits and resources they know', () => {
    const { game, known, own, player, rival } = setUp(3),
      iron: any = { x: () => 5, y: () => 5, distanceFrom: () => 4 },
      told = (of: any, key: string, value: any) =>
        game.additionalData
          .getByType(of)
          .find((data) => data.key() === key)!
          .data(value),
      depositAt = (tile: any, owner: any = player) =>
        told(PlayerTile, 'deposit', { tile: () => tile, player: () => owner }),
      [horses] = game.extension(deposits).entries();

    // Iron needs its advance, and nothing without one needs it.
    game.requirements.register(
      new Requirement({
        id: 'test:needs-advance/Smith',
        subject: Smith as any,
        relation: 'requires',
        targets: [IronWorking],
      })
    );
    game.extension(deposits).register(new Deposit(iron, IronResource, 2));

    assert.deepStrictEqual(depositAt(horses.tile()), {
      resource: 'HorsesResource',
      amount: 3,
      needs: 'Camp',
    });
    assert.strictEqual(depositAt(iron), null);
    assert.strictEqual(depositAt({}), null);

    own(Rider);
    assert.deepStrictEqual(told(Player, 'resources', player), {
      HorsesResource: { held: 3, used: 1 },
    });
    assert.deepStrictEqual(told(Player, 'resources', rival), {
      HorsesResource: { held: 0, used: 0 },
    });

    known.add(IronWorking);
    assert.deepStrictEqual(depositAt(iron), {
      resource: 'IronResource',
      amount: 2,
      needs: 'Mine',
    });
    assert.deepStrictEqual(Object.keys(told(Player, 'resources', player)), [
      'HorsesResource',
      'IronResource',
    ]);
  });
});
