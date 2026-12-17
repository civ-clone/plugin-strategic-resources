"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.civ2Animals = exports.civ2Needs = void 0;
const Resources_1 = require("@civ-clone/base-strategic-resources/Resources");
const Units_1 = require("@civ-clone/civ2-unit/Units");
const registerNeeds_1 = __importDefault(require("@civ-clone/strategic-resources/registerNeeds"));
const Factory_1 = __importDefault(require("@civ-clone/base-city-improvement-factory/Factory"));
const registerCampSites_1 = __importDefault(require("@civ-clone/strategic-resources/registerCampSites"));
const TerrainFeatures_1 = require("@civ-clone/civ2-world/TerrainFeatures");
const NuclearPlant_1 = __importDefault(require("@civ-clone/base-city-improvement-nuclearplant/NuclearPlant"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
/**
 * What Civilization II's units and city improvements use. No unit a city is ordinarily defended by, and no transport, needs
 *  anything, and nor do the Catapult and the Artillery, so a player with nothing can still hold on and fight back.
 */
exports.civ2Needs = [
    [Units_1.Horseman, Resources_1.HorsesResource],
    [Units_1.Chariot, Resources_1.HorsesResource],
    [Units_1.Knight, Resources_1.HorsesResource],
    [Units_1.Crusader, Resources_1.HorsesResource],
    [Units_1.Dragoon, Resources_1.HorsesResource],
    [Units_1.Cavalry, Resources_1.HorsesResource],
    [Units_1.Swordman, Resources_1.IronResource],
    [Units_1.Cannon, Resources_1.IronResource],
    [Units_1.Ironclad, Resources_1.CoalResource],
    [Factory_1.default, Resources_1.CoalResource],
    [Units_1.Tank, Resources_1.OilResource],
    [Units_1.Fighter, Resources_1.OilResource],
    [Units_1.Bomber, Resources_1.OilResource],
    [Units_1.Cruiser, Resources_1.OilResource],
    [Units_1.Battleship, Resources_1.OilResource],
    [Units_1.Carrier, Resources_1.OilResource],
    [Units_1.Submarine, Resources_1.OilResource],
    [Units_1.Destroyer, Resources_1.OilResource],
    [Units_1.Helicopter, Resources_1.OilResource],
    [Units_1.StealthFighter, Resources_1.OilResource],
    [Units_1.StealthBomber, Resources_1.OilResource],
    [Units_1.MissileCruiser, Resources_1.OilResource],
    [Units_1.Nuclear, Resources_1.UraniumResource],
    [NuclearPlant_1.default, Resources_1.UraniumResource],
];
/** Civilization II's animals a Camp can go by, besides horses. Not those at sea. */
exports.civ2Animals = [
    TerrainFeatures_1.Buffalo,
    TerrainFeatures_1.Furs,
    TerrainFeatures_1.Game,
    TerrainFeatures_1.Ivory,
    TerrainFeatures_1.Pheasant,
];
/** The Strategic resources add-on with Civilization II's units and city improvements. */
const register = (game) => {
    (0, registerNeeds_1.default)(game, 'strategic-resources-civ2', exports.civ2Needs);
    (0, registerCampSites_1.default)(game, 'strategic-resources-civ2', exports.civ2Animals);
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map