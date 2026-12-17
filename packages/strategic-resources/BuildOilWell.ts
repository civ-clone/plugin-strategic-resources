import { BusyContext } from '@civ-clone/core-unit/BusyRegistry';
import { BuildingOilWell } from './busy';
import { OilWell } from './improvements';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import Unit from '@civ-clone/core-unit/Unit';
import registerDelayedAction from '@civ-clone/core-unit/registerDelayedAction';

export const COMPLETE = 'strategic-resources:build-oil-well:complete';

/** A worker builds an Oil Well on its tile. */
export class BuildOilWell extends DelayedAction {
  perform(): void {
    const [turns]: number[] = this.ruleRegistry()
      .process(MovementCost, this.unit(), this)
      .sort((a: number, b: number): number => b - a);

    super.perform(turns || 0, COMPLETE, BuildingOilWell);

    this.ruleRegistry().process(Moved, this.unit(), this);
  }
}

registerDelayedAction({
  BusyRule: BuildingOilWell,
  handler: COMPLETE,
  // Built from the game the unit is loaded into, as the sets' own are.
  action: (unit: Unit, context: BusyContext) =>
    new BuildOilWell(
      unit.tile(),
      unit.tile(),
      unit,
      context.rules,
      context.turn,
      context.pendingEffects
    ),
  complete: (unit: Unit, pendingEffect, action) => {
    new OilWell(unit.tile(), action.ruleRegistry());
  },
});

export default BuildOilWell;
