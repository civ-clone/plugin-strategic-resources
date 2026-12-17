"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OilWell = exports.Camp = void 0;
const TileImprovement_1 = __importDefault(require("@civ-clone/core-tile-improvement/TileImprovement"));
/** Where people keep and follow animals: it gives food, and supplies the horses on its tile, if there are any. */
class Camp extends TileImprovement_1.default {
}
exports.Camp = Camp;
/** Brings up the oil under its tile, whatever the terrain. */
class OilWell extends TileImprovement_1.default {
}
exports.OilWell = OilWell;
//# sourceMappingURL=improvements.js.map