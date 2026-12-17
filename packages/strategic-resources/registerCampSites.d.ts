import Game from '@civ-clone/core-game/Game';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
/** Lets a Camp go by any of `animals`, a set's own specials. `owner` starts the rule's id. */
export declare const registerCampSites: (
  game: Game,
  owner: string,
  animals: (typeof TerrainFeature)[]
) => void;
export default registerCampSites;
