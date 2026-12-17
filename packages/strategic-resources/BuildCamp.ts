import { BusyContext } from '@civ-clone/core-unit/BusyRegistry';
import { BuildingCamp } from './busy';
import { Camp } from './improvements';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import Unit from '@civ-clone/core-unit/Unit';
import registerDelayedAction from '@civ-clone/core-unit/registerDelayedAction';

export const COMPLETE = 'strategic-resources:build-camp:complete';

/** A worker builds a Camp on its tile. */
export class BuildCamp extends DelayedAction {
  perform(): void {
    const [turns]: number[] = this.ruleRegistry()
      .process(MovementCost, this.unit(), this)
      .sort((a: number, b: number): number => b - a);

    super.perform(turns || 0, COMPLETE, BuildingCamp);

    this.ruleRegistry().process(Moved, this.unit(), this);
  }
}

registerDelayedAction({
  BusyRule: BuildingCamp,
  handler: COMPLETE,
  // Built from the game the unit is loaded into, as the sets' own are.
  action: (unit: Unit, context: BusyContext) =>
    new BuildCamp(
      unit.tile(),
      unit.tile(),
      unit,
      context.rules,
      context.turn,
      context.pendingEffects
    ),
  complete: (unit: Unit, pendingEffect, action) => {
    new Camp(unit.tile(), action.ruleRegistry());
  },
});

export default BuildCamp;
