"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.depositSources = void 0;
const Resources_1 = require("./Resources");
const Arctic_1 = __importDefault(require("@civ-clone/base-terrain-arctic/Arctic"));
const Coal_1 = __importDefault(require("@civ-clone/base-terrain-feature-coal/Coal"));
const Desert_1 = __importDefault(require("@civ-clone/base-terrain-desert/Desert"));
const Forest_1 = __importDefault(require("@civ-clone/base-terrain-forest/Forest"));
const Glacier_1 = __importDefault(require("@civ-clone/base-terrain-glacier/Glacier"));
const Grassland_1 = __importDefault(require("@civ-clone/base-terrain-grassland/Grassland"));
const Hills_1 = __importDefault(require("@civ-clone/base-terrain-hills/Hills"));
const Horse_1 = __importDefault(require("@civ-clone/base-terrain-feature-horse/Horse"));
const Iron_1 = __importDefault(require("@civ-clone/base-terrain-feature-iron/Iron"));
const Mountains_1 = __importDefault(require("@civ-clone/base-terrain-mountains/Mountains"));
const Oil_1 = __importDefault(require("@civ-clone/base-terrain-feature-oil/Oil"));
const Plains_1 = __importDefault(require("@civ-clone/base-terrain-plains/Plains"));
const Swamp_1 = __importDefault(require("@civ-clone/base-terrain-swamp/Swamp"));
const Tundra_1 = __importDefault(require("@civ-clone/base-terrain-tundra/Tundra"));
/** Where each is found. The scarcest first, as a tile has one deposit and horses suit the most land. */
exports.depositSources = [
    {
        resource: Resources_1.UraniumResource,
        terrains: [Mountains_1.default, Hills_1.default, Tundra_1.default],
        features: [],
        spacing: 12,
        amount: [2, 4],
    },
    {
        resource: Resources_1.OilResource,
        terrains: [Desert_1.default, Swamp_1.default, Tundra_1.default, Arctic_1.default, Glacier_1.default],
        features: [Oil_1.default],
        spacing: 7,
        amount: [2, 5],
    },
    {
        resource: Resources_1.CoalResource,
        terrains: [Hills_1.default, Forest_1.default],
        features: [Coal_1.default],
        spacing: 7,
        amount: [2, 5],
    },
    {
        resource: Resources_1.IronResource,
        terrains: [Hills_1.default, Mountains_1.default],
        features: [Iron_1.default],
        spacing: 6,
        amount: [1, 4],
    },
    {
        resource: Resources_1.HorsesResource,
        terrains: [Plains_1.default, Grassland_1.default],
        features: [Horse_1.default],
        spacing: 6,
        amount: [1, 4],
    },
];
//# sourceMappingURL=sources.js.map