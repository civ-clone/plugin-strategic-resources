"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildingOilWell = exports.BuildingCamp = void 0;
const Busy_1 = __importDefault(require("@civ-clone/core-unit/Rules/Busy"));
/** A worker building a Camp. */
class BuildingCamp extends Busy_1.default {
}
exports.BuildingCamp = BuildingCamp;
/** A worker building an Oil Well. */
class BuildingOilWell extends Busy_1.default {
}
exports.BuildingOilWell = BuildingOilWell;
//# sourceMappingURL=busy.js.map