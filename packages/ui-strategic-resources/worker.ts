import {
  mayShow,
  neededBy,
  shownWith,
} from '@civ-clone/strategic-resources/needs';
import Advance from '@civ-clone/core-science/Advance';
import Game from '@civ-clone/core-game/Game';
import Notification from '@civ-clone/ui-protocol/Notification';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Tile from '@civ-clone/core-world/Tile';
import { contribute } from '@civ-clone/ui-worker-client/contributions';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { deposits } from '@civ-clone/core-resource/Deposit';
import { resourcesOf } from '@civ-clone/strategic-resources/additionalData';
import { strategicResources } from '@civ-clone/base-strategic-resources/Resources';

// The resources each player was short of when last told, so each shortage is told once, as it starts. Not saved, so a
//  game loaded tells of those it has again, at its first turn's start.
const shortOf = new WeakMap<object, Set<string>>();

// Strategic resources' worker part, in a game that has the add-on:
//  - what the player has of each resource (`resources`) goes whenever it changes, whatever changed it: a city taken, a
//    unit lost, a Factory sold;
//  - the deposits an advance shows its player go as they learn it;
//  - a player is told as their turn starts when they've become short of a resource, as their units that need it then
//    fight at half strength;
//  - each resource has a page in the Civilopedia, linked to the advance that shows it and to all that needs it.
contribute('@civ-clone/ui-strategic-resources', {
  playerKeys: ['resources'],
  tilesChangedBy: [
    [
      'player:research-complete',
      (viewer, playerResearch: PlayerResearch, advance: Advance): Tile[] =>
        // Not `owns`: whoever watches the whole map is sent what one player knows, and owns nobody.
        viewer.knowsAs(playerResearch.player())
          ? strategicResources
              .filter((ResourceType) =>
                mayShow(
                  defaultGame,
                  advance.constructor as typeof Advance,
                  ResourceType
                )
              )
              .flatMap((ResourceType) =>
                defaultGame.extension(deposits).getByResource(ResourceType)
              )
              .map((deposit) => deposit.tile())
              .filter((tile) => viewer.seen(tile.x(), tile.y()))
          : [],
    ],
  ],
  civilopedia: (game: Game) =>
    strategicResources.map((ResourceType) => {
      const shown = shownWith(ResourceType);

      return {
        Item: ResourceType,
        kind: 'strategic-resource',
        links: [
          ...(shown === null ? [] : [shown]),
          ...neededBy(game, ResourceType),
        ],
      };
    }),
  notifications: [
    [
      'player:turn-start',
      (ctx, player: Player | null) => {
        if (!player || !ctx.view.owns(player)) {
          return null;
        }

        const now = Object.entries(resourcesOf(defaultGame, player)).filter(
            ([, { held, used }]) => used > held
          ),
          before = shortOf.get(player);

        shortOf.set(player, new Set(now.map(([resource]) => resource)));

        return now
          .filter(([resource]) => before?.has(resource) !== true)
          .map(
            ([resource, { held, used }]) =>
              new Notification(
                'StrategicResources.short',
                { resource, held, used },
                true
              )
          );
      },
    ],
  ],
});
