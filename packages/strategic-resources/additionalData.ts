import { held, knows, used } from '@civ-clone/core-resource/holdings';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerTile from '@civ-clone/core-player-world/PlayerTile';
import { deposits } from '@civ-clone/core-resource/Deposit';
import { neededFor } from './sites';
import { strategicResources } from '@civ-clone/base-strategic-resources/Resources';

/**
 * What a player is told of a deposit: its resource's class name, how much it has, and the class name of the improvement
 *  it supplies nothing without, whether or not that's there.
 */
export type DepositData = {
  resource: string;
  amount: number;
  needs: string | null;
};

/** What a player has of each resource they know, by its class name: what their deposits hold, and what's in use. */
export type ResourcesData = {
  [resource: string]: { held: number; used: number };
};

/** What a player has of each resource they know, in the order the resources come into use. */
export const resourcesOf = (game: Game, player: Player): ResourcesData =>
  Object.fromEntries(
    strategicResources
      .filter((ResourceType) => knows(game, player, ResourceType))
      .map((ResourceType) => [
        ResourceType.name,
        {
          held: held(game, player, ResourceType),
          used: used(game, player, ResourceType),
        },
      ])
  );

/**
 * What a client is sent of the add-on:
 *  - `deposit` with each tile a player knows: what's in the ground there, or `null`, which is also all a player who
 *    doesn't know the resource yet is told. It goes with the player's own copy of the tile, as each may know more or less
 *    than the next;
 *  - `resources` with a player: what they have of each they know.
 */
export const resourceAdditionalData = (game: Game): AdditionalData[] => [
  new AdditionalData(
    PlayerTile,
    'deposit',
    (playerTile: PlayerTile): DepositData | null => {
      const deposit = game.extension(deposits).getByTile(playerTile.tile());

      return deposit !== null &&
        knows(game, playerTile.player(), deposit.resource())
        ? {
            resource: deposit.resource().name,
            amount: deposit.amount(),
            needs: neededFor(deposit.resource())?.name ?? null,
          }
        : null;
    }
  ),
  new AdditionalData(
    Player,
    'resources',
    (player: Player): ResourcesData => resourcesOf(game, player)
  ),
];

export default resourceAdditionalData;
