import Advance from '@civ-clone/core-science/Advance';
import Game from '@civ-clone/core-game/Game';
import Resource from '@civ-clone/core-resource/Resource';
/** The advance that shows each resource's deposits: `null` for one seen from the start. */
export declare const shownBy: [typeof Resource, typeof Advance | null][];
/** What's left of a unit's strength while its player is short of what it needs. */
export declare const SHORT_STRENGTH: number;
export declare const WAITING_FOR_RESOURCE =
  'strategic-resources:city/hold/waiting-for-resource';
/**
 * Strategic resources in `game`: deposits as the world is made, who knows of them, what waits for one, and what being
 *  short does. What needs what is each rule set's (`registerNeeds`).
 */
export declare const register: (game: Game) => void;
export default register;
