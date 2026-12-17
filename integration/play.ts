// One game, as a worker plays it, for `run.js`, through the worker's own receivers as the page drives them. Each is a
//  process of its own, as plugins can't be unloaded.
//
//   plain|ticked <file>  play with the add-on unticked or ticked, and save to <file>
//   load <file>          load <file> and play on
//   rules <file>         load <file> and ask each rule what it says as a player runs out
//
// SR_SET, SR_ADDONS (besides this one, comma separated), SR_TURNS, SR_SEED, SR_WIDTH, SR_HEIGHT and SR_SEATS say what is
//  played.
import { readFileSync, writeFileSync } from 'fs';
import Game from '@civ-clone/ui-worker-client/Game';
import SimpleAIClient from '@civ-clone/simple-ai-client/SimpleAIClient';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { deposits } from '@civ-clone/core-resource/Deposit';
import { instance as engine } from '@civ-clone/core-engine/Engine';
import {
  held,
  holderOfDeposit,
  knows,
  needOf,
  needsOf,
  used,
} from '@civ-clone/core-resource/holdings';
import naturalWonderOn from '@civ-clone/core-natural-wonder/lib/naturalWonderOn';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import { mayUpgrade } from '@civ-clone/base-unit-upgrade/lib/mayUpgrade';
import pluginSets from 'web-renderer/src/js/pluginSets';
import { pluginsFrom } from '@civ-clone/ui-worker-client/Plugins';
import {
  HorsesResource,
  strategicResources,
} from '@civ-clone/base-strategic-resources/Resources';
import { Camp, OilWell } from '@civ-clone/strategic-resources/improvements';
import Mine from '@civ-clone/base-tile-improvement-mine/Mine';
import { hasImprovement, isWorked } from '@civ-clone/strategic-resources/sites';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

const [scenario, file] = process.argv.slice(2),
  env = process.env,
  TURNS = Number(env.SR_TURNS ?? 100),
  ticked = scenario !== 'plain',
  nameOf = (thing: any): string => typeNameOf(thing.constructor as never),
  receivers = new Map<string, (data: any, meta?: any) => void>(),
  sent: { channel: string; data: any }[] = [],
  replies: { data: any; id: number }[] = [],
  aiFailures: { [what: string]: number } = {},
  held_: { [what: string]: number } = {},
  history: { [turn: number]: any } = {},
  transport: any = {
    receive: (channel: string, handler: any) => {
      receivers.set(channel, handler);

      return () => {};
    },
    receiveOnce: () => () => {},
    reply: (_: string, data: any, id: number) => replies.push({ data, id }),
    request: () => new Promise(() => {}),
    send: (channel: string, data: any) => {
      if (
        [
          'workerError',
          'loadFailed',
          'requestFailed',
          'saveGame',
          'notification',
        ].includes(channel)
      ) {
        sent.push({ channel, data });

        if (channel === 'saveGame') {
          atSave = state();
        }
      }
    },
  },
  // A game that does nothing for this long is waiting for somebody.
  STALLED = 60_000,
  until = async (done: () => boolean): Promise<void> => {
    let at = turn(),
      since = Date.now();

    while (!done()) {
      if (turn() !== at) {
        at = turn();
        since = Date.now();
      } else if (Date.now() - since > STALLED) {
        report({
          stalled: at,
          scenario,
          set: env.SR_SET,
          seed: env.SR_SEED,
          waiting: players().map((player: any) => ({
            cities: defaultGame.cities.getByPlayer(player).length,
            units: defaultGame.units.getByPlayer(player).length,
            clients: defaultGame.clients.getBy('player', player).map(nameOf),
            mandatory: player.mandatoryActions?.().map(nameOf),
          })),
          errors: sent
            .filter(({ channel }) => channel !== 'notification')
            .map(({ channel, data }) => [
              channel,
              JSON.stringify(data).slice(0, 300),
            ])
            .slice(-3),
          notifications: sent
            .filter(({ channel }) => channel === 'notification')
            .slice(-2)
            .map(({ data }) => JSON.stringify(data).slice(0, 200)),
        });
      }

      await new Promise((resolve) => setTimeout(resolve, 5));
    }
  };

let reach: { [start: string]: any } = {},
  onWonders = 0,
  world: any = null,
  starts: string[] = [],
  over = false,
  // What each player had as the game was saved, and as it was loaded, before anybody played on.
  atSave: any = null,
  atLoad: any = null;

engine.on('game:loaded', () => {
  atLoad = state();
});
engine.on('world:built', (built: any) => {
  world = built;
});
engine.on('game:over', () => {
  over = true;
});
console.error = console.warn = () => {};

for (const method of ['actionFailed', 'actionLimitReached']) {
  const original = (SimpleAIClient.prototype as any)[method];

  (SimpleAIClient.prototype as any)[method] = function (
    action: any,
    ...rest: unknown[]
  ) {
    const what = `${method} ${action ? nameOf(action) : '?'}`;

    aiFailures[what] = (aiFailures[what] ?? 0) + 1;

    return original.call(this, action, ...rest);
  };
}

// Each time a waiting build was given up for something else, and the shields that were left to it.
const chooseAgain: { [what: string]: number } = {};

const turn = (): number => defaultGame.turn.value(),
  players = (): any[] =>
    defaultGame.players.entries().filter((player: any) => !isBarbarian(player)),
  // What a player's cities make of a yield between them.
  yieldOf = (player: any, name: string): number =>
    defaultGame.cities
      .getByPlayer(player)
      .filter((city: any) => !city.destroyed())
      .flatMap((city: any) => city.yields())
      .filter((cityYield: any) => cityYield.constructor.name === name)
      .reduce((total: number, cityYield: any) => total + cityYield.value(), 0),
  // How many of the deposits in their cities' areas are improved, and how many there are.
  improvedOf = (player: any, ResourceType: any): string => {
    const theirs = defaultGame
      .extension(deposits)
      .entries()
      .filter(
        (deposit: any) =>
          deposit.resource() === ResourceType &&
          holderOfDeposit(defaultGame, deposit) === player
      );

    return `${
      theirs.filter((deposit: any) => isWorked(defaultGame, deposit)).length
    }/${theirs.length}`;
  },
  state = (): any =>
    players().map((player) => {
      const units: { [name: string]: number } = {};

      defaultGame.units.getByPlayer(player).forEach((unit: any) => {
        units[nameOf(unit)] = (units[nameOf(unit)] ?? 0) + 1;
      });

      return {
        cities: defaultGame.cities.getByPlayer(player).length,
        units: Object.values(units).reduce((a, b) => a + b, 0),
        production: yieldOf(player, 'Production'),
        food: yieldOf(player, 'Food'),
        advances: defaultGame.playerResearch.getByPlayer(player).complete()
          .length,
        ...(ticked
          ? {
              improvements: Object.fromEntries(
                [Camp, OilWell, Mine].map((Improvement) => [
                  Improvement.name,
                  defaultGame.cities
                    .getByPlayer(player)
                    .flatMap((city: any) => city.tiles().entries())
                    .filter((tile: any) =>
                      hasImprovement(defaultGame, tile, Improvement)
                    ).length,
                ])
              ),
              needing: defaultGame.units
                .getByPlayer(player)
                .filter(
                  (unit: any) =>
                    needsOf(defaultGame, unit.constructor).length > 0
                ).length,
              resources: Object.fromEntries(
                strategicResources.map((ResourceType) => [
                  ResourceType.name.replace('Resource', ''),
                  knows(defaultGame, player, ResourceType)
                    ? `${used(defaultGame, player, ResourceType)}/${held(
                        defaultGame,
                        player,
                        ResourceType
                      )} from ${improvedOf(player, ResourceType)}`
                    : '-',
                ])
              ),
            }
          : {}),
      };
    }),
  report = (what: object): void => {
    process.stdout.write(`\n${JSON.stringify(what)}\n`);
    process.exit(0);
  };

/**
 * What each rule says in a loaded game, for the player with the most horses, as they go from some free, to none, to
 *  short.
 */
const rules = (): any => {
  const game = defaultGame,
    typeNamed = (name: string): any =>
      game.availableCityBuildItems
        .entries()
        .find((Item: any) => Item.name === name),
    Warrior = typeNamed('Warrior'),
    withCities = players().filter(
      (player: any) => game.cities.getByPlayer(player).length > 1
    ),
    // Whichever unit that needs horses a player can build: the Horseman itself may be out of date.
    ridersOf = (player: any): any =>
      game.availableCityBuildItems
        .entries()
        .find(
          (Item: any) =>
            needOf(game, Item, HorsesResource) > 0 &&
            !(
              game.cityBuilds.getByCity(
                game.cities.getByPlayer(player)[0]
              ) as any
            )
              .unavailable()
              .some(({ item }: any) => item === Item)
        ),
    player = withCities
      .filter((player: any) => ridersOf(player) !== undefined)
      .sort(
        (a: any, b: any) =>
          held(game, b, HorsesResource) - held(game, a, HorsesResource)
      )[0];

  if (player === undefined) {
    throw new Error('nobody here can build a unit that needs horses');
  }

  const rival = withCities.find((other: any) => other !== player),
    [city, other]: any[] = game.cities.getByPlayer(player),
    cityBuild: any = game.cityBuilds.getByCity(city),
    Horseman: any = ridersOf(player),
    make = (Type: any, owner: any): any =>
      new Type(null, owner, city.tile(), game.rules),
    // A unit joins the game as it's made, so each made only to ask about is taken out again.
    asking = <T>(
      made: [Type: any, owner: any][],
      ask: (...units: any[]) => T
    ): T => {
      const units = made.map(([Type, owner]) => make(Type, owner));

      units.forEach((unit) => game.units.unregister(unit));

      return ask(...units);
    },
    attackOf = (owner: any, withShortage = true): number =>
      asking(
        [
          [Horseman, owner],
          [Warrior, owner === rival ? player : rival],
        ],
        (attacker, defender) => {
          const attack = attacker.attack(),
            defence = defender.defence();

          game.rules
            .get(Strength)
            .filter(
              (rule: any) =>
                withShortage ||
                rule.id() !==
                  'strategic-resources:unit/strength/short-of-resource'
            )
            .filter((rule: any) =>
              rule.validate(attacker, defender, attack, defence)
            )
            .forEach((rule: any) =>
              rule.process(attacker, defender, attack, defence)
            );

          return attack.value();
        }
      ),
    refused = (build: any): any =>
      build.unavailable().find(({ item }: any) => item === Horseman)
        ?.refusedBy ?? [],
    ask = (): any => ({
      holds: `${used(game, player, HorsesResource)}/${held(
        game,
        player,
        HorsesResource
      )}`,
      refused: refused(cityBuild),
      refusedInAnotherCity: refused(game.cityBuilds.getByCity(other)),
      wouldWait: cityBuild.heldFor(Horseman),
      building: cityBuild.building()?.item()?.name ?? null,
      attack: [attackOf(player), 'otherwise', attackOf(player, false)],
      warriorMayBecomeHorseman: asking([[Warrior, player]], (unit) =>
        mayUpgrade(unit, Horseman, game.rules)
      ),
      horsemanMayStayOne: asking([[Horseman, player]], (unit) =>
        mayUpgrade(unit, Horseman, game.rules)
      ),
    }),
    barbarians = game.players.entries().find((one: any) => isBarbarian(one)),
    result: any = { item: Horseman?.name };

  game.units
    .getByPlayer(player)
    .filter((unit: any) => needsOf(game, unit.constructor).length > 0)
    .forEach((unit: any) => game.units.unregister(unit));
  cityBuild.cancel();
  result.someFree = ask();
  cityBuild.build(Horseman);

  while (
    used(game, player, HorsesResource) < held(game, player, HorsesResource)
  ) {
    make(Horseman, player);
  }

  result.noneFree = ask();
  make(Horseman, player);
  result.short = ask();
  result.barbarians =
    barbarians === undefined
      ? 'none in this game'
      : [attackOf(barbarians), 'otherwise', attackOf(barbarians, false)];

  return result;
};

let last = -1;

const watchChoosingAgain = (): void => {
  const rule: any = defaultGame.rules.getById(
      'strategic-resources:city/building-held/choose-again'
    ),
    process = rule?.process;

  if (rule && !rule.watched) {
    rule.watched = true;
    rule.process = function (cityBuild: any, Item: any, ...rest: any[]) {
      const before = cityBuild.progress().value(),
        result = process.call(this, cityBuild, Item, ...rest),
        what = `${Item.name}: ${
          cityBuild.progress().value() === before ? 'kept' : 'LOST'
        } its shields`;

      chooseAgain[what] = (chooseAgain[what] ?? 0) + 1;

      return result;
    };
  }
};

engine.on('turn:start', () => {
  watchChoosingAgain();

  if (starts.length === 0) {
    starts = [
      ...new Set(
        defaultGame.units
          .entries()
          .map((unit: any) => `${unit.tile().x()},${unit.tile().y()}`)
      ),
    ];

    if (ticked) {
      const all = defaultGame.extension(deposits).entries();

      onWonders = all.filter(
        (deposit) =>
          naturalWonderOn(deposit.tile(), defaultGame.terrainFeatures) !== null
      ).length;
      // How far each start is from the nearest of each resource.
      players().forEach((player: any) => {
        const tile = defaultGame.units.getByPlayer(player)[0]?.tile();

        if (tile !== undefined) {
          reach[`${tile.x()},${tile.y()}`] = strategicResources
            .map((ResourceType) =>
              Math.min(
                ...all
                  .filter((deposit) => deposit.resource() === ResourceType)
                  .map((deposit) => deposit.tile().distanceFrom(tile))
              )
            )
            .map((distance) => Math.round(distance * 10) / 10)
            .join(' ');
        }
      });
    }
  }

  if (turn() !== last) {
    last = turn();

    if (last % 25 === 0) {
      history[last] = state();
    }
  }
});

new Game(transport, pluginsFrom(pluginSets as never));

(async () => {
  receivers.get('setOption')!({ name: 'automateLocalPlayer', value: true });

  const began = Date.now();
  let until_ = TURNS;

  if (scenario === 'load' || scenario === 'rules') {
    receivers.get('load')!({ data: readFileSync(file, 'utf8') });
    await until(
      () => turn() > 1 || sent.some(({ channel }) => channel === 'loadFailed')
    );

    const failed = sent.find(({ channel }) => channel === 'loadFailed');

    if (failed) {
      report({ loadFailed: failed.data });
    }

    if (scenario === 'rules') {
      report(rules());
    }

    until_ = turn() + 10;
  } else {
    const others = (env.SR_ADDONS ?? '').split(',').filter(Boolean);

    receivers.get('choosePluginSet')!(
      {
        id: env.SR_SET ?? 'civ1',
        addOns: ticked ? ['strategic-resources', ...others] : others,
      },
      { id: 1 }
    );
    await until(
      () =>
        replies.some(({ id }) => id === 1) ||
        sent.some(({ channel }) => channel === 'requestFailed')
    );
    Object.entries({
      width: Number(env.SR_WIDTH ?? 60),
      height: Number(env.SR_HEIGHT ?? 40),
      difficulty: 'Chieftain',
      seats: [
        { kind: 'human' },
        ...Array(Number(env.SR_SEATS ?? 5) - 1).fill({ kind: 'computer' }),
      ],
    }).forEach(([name, value]) => receivers.get('setOption')!({ name, value }));
    defaultGame.rng.restore(Number(env.SR_SEED ?? 1), 0);
    receivers.get('start')!(null);
  }

  await until(() => over || turn() >= until_);

  const all = ticked ? defaultGame.extension(deposits).entries() : [],
    by = (name: string) =>
      all.filter((deposit: any) => deposit.resource().name === name);

  receivers.get('save')!({ name: 'integration' });
  await until(() => sent.some(({ channel }) => channel === 'saveGame'));

  const saved = [...sent]
    .reverse()
    .find(({ channel }) => channel === 'saveGame')!.data.data;

  if (scenario !== 'load') {
    writeFileSync(file, saved);
  }

  report({
    scenario,
    set: env.SR_SET,
    seed: env.SR_SEED,
    turn: turn(),
    over,
    seconds: Math.round((Date.now() - began) / 1000),
    starts,
    reach,
    onWonders,
    deposits: Object.fromEntries(
      strategicResources.map(({ name }) => [
        name.replace('Resource', ''),
        `${by(name).length} (${by(name).reduce(
          (total: number, deposit: any) => total + deposit.amount(),
          0
        )}), held ${
          by(name).filter(
            (deposit: any) => holderOfDeposit(defaultGame, deposit) !== null
          ).length
        }`,
      ])
    ),
    mentionsInSave: (saved.match(/core-resource|strategic-resources/g) ?? [])
      .length,
    atLoad,
    history,
    atSave,
    end: state(),
    chooseAgain,
    // Builds waiting as the game ends, by whose they are.
    waiting: defaultGame.cityBuilds
      .entries()
      .filter(
        (cityBuild: any) =>
          cityBuild
            .held()
            .includes('strategic-resources:city/hold/waiting-for-resource') &&
          cityBuild.remaining() <= 0
      )
      .map((cityBuild: any) => [
        players().indexOf(cityBuild.city().player()),
        cityBuild.building()?.item()?.name,
      ]),
    aiFailures,
    errors: sent
      .filter(
        ({ channel }) =>
          channel === 'workerError' || channel === 'requestFailed'
      )
      .map(({ data }) => data)
      .slice(0, 3),
  });
})().catch((error) => report({ error: String(error?.stack ?? error) }));
