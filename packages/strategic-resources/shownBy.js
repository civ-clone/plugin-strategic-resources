"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.shownBy = void 0;
const Resources_1 = require("@civ-clone/base-strategic-resources/Resources");
const AtomicTheory_1 = __importDefault(require("@civ-clone/base-science-advance-atomictheory/AtomicTheory"));
const IronWorking_1 = __importDefault(require("@civ-clone/base-science-advance-ironworking/IronWorking"));
const Refining_1 = __importDefault(require("@civ-clone/base-science-advance-refining/Refining"));
const SteamEngine_1 = __importDefault(require("@civ-clone/base-science-advance-steamengine/SteamEngine"));
/** The advance that shows each resource's deposits: `null` for one seen from the start. */
exports.shownBy = [
    [Resources_1.HorsesResource, null],
    [Resources_1.IronResource, IronWorking_1.default],
    [Resources_1.CoalResource, SteamEngine_1.default],
    [Resources_1.OilResource, Refining_1.default],
    [Resources_1.UraniumResource, AtomicTheory_1.default],
];
//# sourceMappingURL=shownBy.js.map