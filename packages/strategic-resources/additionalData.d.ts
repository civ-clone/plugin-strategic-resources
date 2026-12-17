import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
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
    [resource: string]: {
        held: number;
        used: number;
    };
};
/** What a player has of each resource they know, in the order the resources come into use. */
export declare const resourcesOf: (game: Game, player: Player) => ResourcesData;
/**
 * What a client is sent of the add-on:
 *  - `deposit` with each tile a player knows: what's in the ground there, or `null`, which is also all a player who
 *    doesn't know the resource yet is told. It goes with the player's own copy of the tile, as each may know more or less
 *    than the next;
 *  - `resources` with a player: what they have of each they know.
 */
export declare const resourceAdditionalData: (game: Game) => AdditionalData[];
export default resourceAdditionalData;
