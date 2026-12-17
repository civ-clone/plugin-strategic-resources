import DelayedAction from '@civ-clone/core-unit/DelayedAction';
export declare const COMPLETE = "strategic-resources:build-camp:complete";
/** A worker builds a Camp on its tile. */
export declare class BuildCamp extends DelayedAction {
    perform(): void;
}
export default BuildCamp;
