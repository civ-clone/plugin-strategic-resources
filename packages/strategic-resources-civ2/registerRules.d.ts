import { NeedRow } from '@civ-clone/strategic-resources/registerNeeds';
import Game from '@civ-clone/core-game/Game';
/**
 * What Civilization II's units and city improvements use. No unit a city is ordinarily defended by, and no transport, needs
 *  anything, and nor do the Catapult and the Artillery, so a player with nothing can still hold on and fight back.
 */
export declare const civ2Needs: NeedRow[];
/** The Strategic resources add-on with Civilization II's units and city improvements. */
export declare const register: (game: Game) => void;
export default register;
