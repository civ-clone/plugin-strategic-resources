"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildOilWell = exports.COMPLETE = void 0;
const busy_1 = require("./busy");
const improvements_1 = require("./improvements");
const DelayedAction_1 = __importDefault(require("@civ-clone/core-unit/DelayedAction"));
const Moved_1 = __importDefault(require("@civ-clone/core-unit/Rules/Moved"));
const MovementCost_1 = __importDefault(require("@civ-clone/core-unit/Rules/MovementCost"));
const registerDelayedAction_1 = __importDefault(require("@civ-clone/core-unit/registerDelayedAction"));
exports.COMPLETE = 'strategic-resources:build-oil-well:complete';
/** A worker builds an Oil Well on its tile. */
class BuildOilWell extends DelayedAction_1.default {
    perform() {
        const [turns] = this.ruleRegistry()
            .process(MovementCost_1.default, this.unit(), this)
            .sort((a, b) => b - a);
        super.perform(turns || 0, exports.COMPLETE, busy_1.BuildingOilWell);
        this.ruleRegistry().process(Moved_1.default, this.unit(), this);
    }
}
exports.BuildOilWell = BuildOilWell;
(0, registerDelayedAction_1.default)({
    BusyRule: busy_1.BuildingOilWell,
    handler: exports.COMPLETE,
    // Built from the game the unit is loaded into, as the sets' own are.
    action: (unit, context) => new BuildOilWell(unit.tile(), unit.tile(), unit, context.rules, context.turn, context.pendingEffects),
    complete: (unit, pendingEffect, action) => {
        new improvements_1.OilWell(unit.tile(), action.ruleRegistry());
    },
});
exports.default = BuildOilWell;
//# sourceMappingURL=BuildOilWell.js.map