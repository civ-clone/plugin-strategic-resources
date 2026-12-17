"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCampSites = void 0;
const CampSite_1 = require("./CampSite");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
/** Lets a Camp go by any of `animals`, a set's own specials. `owner` starts the rule's id. */
const registerCampSites = (game, owner, animals) => game.rules.register(new CampSite_1.CampSite(`${owner}:camp-site/animals`, new Criterion_1.default((tile) => game.terrainFeatures
    .getByTerrain(tile.terrain())
    .some((feature) => animals.some((Animal) => feature instanceof Animal))), new Effect_1.default(() => true)));
exports.registerCampSites = registerCampSites;
exports.default = exports.registerCampSites;
//# sourceMappingURL=registerCampSites.js.map