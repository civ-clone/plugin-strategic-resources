import DelayedAction from '@civ-clone/core-unit/DelayedAction';
export declare const COMPLETE = "strategic-resources:build-oil-well:complete";
/** A worker builds an Oil Well on its tile. */
export declare class BuildOilWell extends DelayedAction {
    perform(): void;
}
export default BuildOilWell;
