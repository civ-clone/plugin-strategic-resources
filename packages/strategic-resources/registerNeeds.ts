import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import {
  Condition,
  Requirement,
  Target,
  met,
} from '@civ-clone/core-requirement/Requirement';
import {
  Need,
  ResourceKnown,
  ResourceNeed,
} from '@civ-clone/core-resource/Rules';
import { canSupply, needsOf } from '@civ-clone/core-resource/holdings';
import Advance from '@civ-clone/core-science/Advance';
import { IBuildable as Buildable } from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/** What uses one of a resource while it exists: a unit's type or a city improvement's, and the resource. */
export type NeedRow = [Item: IConstructor, ResourceType: typeof Resource];

const isAdvance = (target: Target): target is typeof Advance =>
  typeof target === 'function' && target.prototype instanceof Advance;

/** Whether `player` has every advance `Item` requires. */
const advancesAllow = (
  game: Game,
  player: Player,
  Item: IConstructor
): boolean =>
  game.requirements
    .for(Item, 'requires')
    .every((entry: Requirement) =>
      met(
        entry,
        (target: Target): boolean =>
          !isAdvance(target) ||
          game.playerResearch.getByPlayer(player).completed(target)
      )
    );

/**
 * `rows` in `game`: each item uses one of its resource for as long as it exists. A city can't start one with none free,
 *  and one finished with none free waits. A player knows a resource once their advances allow anything that needs it, as
 *  well as by what the add-on says. `owner` starts each rule's id.
 */
export const registerNeeds = (
  game: Game,
  owner: string,
  rows: NeedRow[]
): void => {
  const needs = new Map<IConstructor, Need[]>(
      rows.map(([Item, ResourceType]) => [Item, [[ResourceType, 1]]])
    ),
    supplied = (player: Player, Item: IConstructor): boolean =>
      isBarbarian(player) || canSupply(game, player, Item);

  game.rules.register(
    new ResourceNeed(
      `${owner}:resource/need`,
      new Criterion((Item: IConstructor): boolean => needs.has(Item)),
      new Effect((Item: IConstructor): Need[] => needs.get(Item)!)
    ),
    new ResourceKnown(
      `${owner}:resource/known/needed`,
      new Effect((player: Player, ResourceType: typeof Resource): boolean =>
        rows.some(
          ([Item, Needed]) =>
            Needed === ResourceType && advancesAllow(game, player, Item)
        )
      )
    ),
    ...rows.map(
      ([Item]) =>
        new Build(
          `${owner}:city/build/needs-resource/${Item.name}`,
          Item,
          new Criterion(
            (city: City, BuildItem: Buildable): boolean =>
              (BuildItem as unknown) === Item
          ),
          new Effect(
            (city: City): IBuildCriterion =>
              new Criterion(
                (): boolean =>
                  supplied(city.player(), Item) ||
                  // One a city has started stays its choice if the resource runs out meanwhile: it waits (`Hold`).
                  (game.cityBuilds.getByCity(city)?.building()?.item() as
                    | unknown
                    | undefined) === Item
              )
          )
        )
    )
  );

  game.requirements.register(
    ...rows.map(
      ([Item, ResourceType]) =>
        new Requirement({
          id: `${owner}:city/build/needs-resource/${Item.name}`,
          subject: Item,
          relation: 'requires',
          targets: [
            new Condition(`strategic-resources:free/${ResourceType.name}`),
          ],
        })
    )
  );
};

/** Whether what `cityBuild` would build has to wait for a resource. */
export const waitsForResource = (
  game: Game,
  cityBuild: CityBuild,
  Item: Buildable
): boolean =>
  needsOf(game, Item as unknown as IConstructor).length > 0 &&
  !isBarbarian(cityBuild.city().player()) &&
  !canSupply(game, cityBuild.city().player(), Item as unknown as IConstructor);

export default registerNeeds;
