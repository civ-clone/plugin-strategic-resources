import Game from '@civ-clone/core-game/Game';
/** What a resource its player knows of adds to its tile, with nothing built. */
export declare const DEPOSIT_PRODUCTION = 1;
/** What a mine adds where it's only the resource that lets it be there, as the set's own adds nothing on that terrain. */
export declare const MINE_PRODUCTION = 1;
export declare const CAMP_FOOD = 1;
export declare const OIL_WELL_PRODUCTION = 2;
export declare const CAMP_TURNS = 3;
export declare const OIL_WELL_TURNS = 10;
export declare const MINE_TURNS = 10;
/**
 * What's built on deposits in `game`, and what they give: a resource is worth something to its tile only to a player
 *  who knows of it, and supplies them only with its improvement on it, or a city.
 */
export declare const registerImprovements: (game: Game) => void;
export default registerImprovements;
