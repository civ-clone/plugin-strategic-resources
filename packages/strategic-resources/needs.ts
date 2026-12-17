import {
  Condition,
  Requirement,
} from '@civ-clone/core-requirement/Requirement';
import Advance from '@civ-clone/core-science/Advance';
import Game from '@civ-clone/core-game/Game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
import { needOf } from '@civ-clone/core-resource/holdings';
import { shownBy } from './shownBy';

/** The id of the condition something that needs `ResourceType` is listed with, as the Civilopedia reads it. */
export const conditionFor = (ResourceType: typeof Resource): string =>
  `strategic-resources:free/${ResourceType.name}`;

/** The units and city improvements that need `ResourceType` under `game`'s rules, in the order they were listed. */
export const neededBy = (
  game: Game,
  ResourceType: typeof Resource
): IConstructor[] =>
  game.requirements
    .entries()
    .filter(({ targets }: Requirement): boolean =>
      targets.some(
        (target) =>
          target instanceof Condition &&
          target.id === conditionFor(ResourceType)
      )
    )
    .map(({ subject }: Requirement): IConstructor => subject);

/** How many of `player`'s units, and how many of their city improvements, use `ResourceType`. */
export const usersOf = (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
): { units: number; buildings: number } => {
  const using = (things: object[]): number =>
    things.filter(
      (thing) =>
        needOf(game, thing.constructor as IConstructor, ResourceType) > 0
    ).length;

  return {
    units: using(game.units.getByPlayer(player)),
    buildings: using(
      game.cities
        .getByPlayer(player)
        .flatMap((city) => game.cityImprovements.getByCity(city))
    ),
  };
};

/** The advance that shows `ResourceType`'s deposits, or `null` for a resource that isn't one of the add-on's. */
export const shownWith = (
  ResourceType: typeof Resource
): typeof Advance | null =>
  shownBy.find(([Shown]) => Shown === ResourceType)?.[1] ?? null;

/** Whether learning `AdvanceType` can be what lets a player know `ResourceType`: it shows it, or allows what needs it. */
export const mayShow = (
  game: Game,
  AdvanceType: typeof Advance,
  ResourceType: typeof Resource
): boolean =>
  shownWith(ResourceType) === AdvanceType ||
  neededBy(game, ResourceType).some((Item) =>
    game.requirements
      .for(Item, 'requires')
      .some(({ targets }: Requirement): boolean =>
        (targets as unknown[]).includes(AdvanceType)
      )
  );
