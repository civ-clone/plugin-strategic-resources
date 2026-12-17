import Advance from '@civ-clone/core-science/Advance';
import Game from '@civ-clone/core-game/Game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Resource from '@civ-clone/core-resource/Resource';
/** The id of the condition something that needs `ResourceType` is listed with, as the Civilopedia reads it. */
export declare const conditionFor: (ResourceType: typeof Resource) => string;
/** The units and city improvements that need `ResourceType` under `game`'s rules, in the order they were listed. */
export declare const neededBy: (
  game: Game,
  ResourceType: typeof Resource
) => IConstructor[];
/** The advance that shows `ResourceType`'s deposits, or `null` for a resource that isn't one of the add-on's. */
export declare const shownWith: (
  ResourceType: typeof Resource
) => typeof Advance | null;
/** Whether learning `AdvanceType` can be what lets a player know `ResourceType`: it shows it, or allows what needs it. */
export declare const mayShow: (
  game: Game,
  AdvanceType: typeof Advance,
  ResourceType: typeof Resource
) => boolean;
