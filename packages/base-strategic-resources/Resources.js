"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.strategicResources = exports.UraniumResource = exports.OilResource = exports.CoalResource = exports.IronResource = exports.HorsesResource = void 0;
const Resource_1 = __importDefault(require("@civ-clone/core-resource/Resource"));
class HorsesResource extends Resource_1.default {
}
exports.HorsesResource = HorsesResource;
class IronResource extends Resource_1.default {
}
exports.IronResource = IronResource;
class CoalResource extends Resource_1.default {
}
exports.CoalResource = CoalResource;
class OilResource extends Resource_1.default {
}
exports.OilResource = OilResource;
class UraniumResource extends Resource_1.default {
}
exports.UraniumResource = UraniumResource;
/** In the order they come into use. */
exports.strategicResources = [
    HorsesResource,
    IronResource,
    CoalResource,
    OilResource,
    UraniumResource,
];
//# sourceMappingURL=Resources.js.map