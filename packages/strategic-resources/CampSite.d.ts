import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
/**
 * Whether a tile has animals of its set's own to camp by, such as Game: one rule saying so is enough. A tile with horses
 *  the player knows of is always one, and isn't asked about.
 */
export declare class CampSite extends Rule<[Tile], boolean> {
}
export default CampSite;
