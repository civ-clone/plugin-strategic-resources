import { IBuildable as Buildable } from '@civ-clone/core-city-build/Buildable';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Game from '@civ-clone/core-game/Game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Resource from '@civ-clone/core-resource/Resource';
/** What uses one of a resource while it exists: a unit's type or a city improvement's, and the resource. */
export type NeedRow = [Item: IConstructor, ResourceType: typeof Resource];
/**
 * `rows` in `game`: each item uses one of its resource for as long as it exists. A city can't start one with none free,
 *  and one finished with none free waits. A player knows a resource once their advances allow anything that needs it, as
 *  well as by what the add-on says. `owner` starts each rule's id.
 */
export declare const registerNeeds: (
  game: Game,
  owner: string,
  rows: NeedRow[]
) => void;
/** Whether what `cityBuild` would build has to wait for a resource. */
export declare const waitsForResource: (
  game: Game,
  cityBuild: CityBuild,
  Item: Buildable
) => boolean;
export default registerNeeds;
