import {
  Condition,
  Requirement,
} from '@civ-clone/core-requirement/Requirement';
import Advance from '@civ-clone/core-science/Advance';
import Game from '@civ-clone/core-game/Game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Resource from '@civ-clone/core-resource/Resource';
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
