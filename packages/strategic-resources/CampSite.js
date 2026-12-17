"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampSite = void 0;
const Rule_1 = __importDefault(require("@civ-clone/core-rule/Rule"));
/**
 * Whether a tile has animals of its set's own to camp by, such as Game: one rule saying so is enough. A tile with horses
 *  the player knows of is always one, and isn't asked about.
 */
class CampSite extends Rule_1.default {
}
exports.CampSite = CampSite;
exports.default = CampSite;
//# sourceMappingURL=CampSite.js.map