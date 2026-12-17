"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.maySite = exports.hasAnimals = exports.isWorked = exports.knownDeposit = exports.hasImprovement = exports.neededFor = exports.improvementFor = void 0;
const improvements_1 = require("./improvements");
const Resources_1 = require("@civ-clone/base-strategic-resources/Resources");
const Deposit_1 = require("@civ-clone/core-resource/Deposit");
const CampSite_1 = require("./CampSite");
const Mine_1 = __importDefault(require("@civ-clone/base-tile-improvement-mine/Mine"));
const holdings_1 = require("@civ-clone/core-resource/holdings");
/** The improvement a deposit of each resource needs before it supplies anything. */
exports.improvementFor = [
    [Resources_1.HorsesResource, improvements_1.Camp],
    [Resources_1.IronResource, Mine_1.default],
    [Resources_1.CoalResource, Mine_1.default],
    [Resources_1.OilResource, improvements_1.OilWell],
    [Resources_1.UraniumResource, Mine_1.default],
];
/** What a deposit of `ResourceType` needs, or `null` for one that needs nothing. */
const neededFor = (ResourceType) => { var _a, _b; return (_b = (_a = exports.improvementFor.find(([Needing]) => Needing === ResourceType)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : null; };
exports.neededFor = neededFor;
const hasImprovement = (game, tile, Improvement) => game.tileImprovements
    .getByTile(tile)
    .some((improvement) => improvement instanceof Improvement);
exports.hasImprovement = hasImprovement;
/** The deposit on `tile`, where `player` knows its resource. */
const knownDeposit = (game, tile, player) => {
    // Asked of every tile whose yields are worked out, so of the tile first: few have one.
    const deposit = game.extension(Deposit_1.deposits).getByTile(tile);
    return deposit !== null &&
        player !== null &&
        player !== undefined &&
        (0, holdings_1.knows)(game, player, deposit.resource())
        ? deposit
        : null;
};
exports.knownDeposit = knownDeposit;
/** Whether `deposit` can be used: its improvement is on its tile, or a city is. */
const isWorked = (game, deposit) => {
    const Improvement = (0, exports.neededFor)(deposit.resource());
    return (Improvement === null ||
        (0, exports.hasImprovement)(game, deposit.tile(), Improvement) ||
        game.cities.getByTile(deposit.tile()) !== null);
};
exports.isWorked = isWorked;
/** Whether `tile` has animals of the set's own on it (`CampSite`). */
const hasAnimals = (game, tile) => game.rules.process(CampSite_1.CampSite, tile).some(Boolean);
exports.hasAnimals = hasAnimals;
/**
 * Whether `player` may have `Improvement` built on `tile` by what the add-on adds: a mine or an Oil Well where they know
 *  of something for it to work, whatever the terrain, and a Camp by horses, or once they know of horses anywhere, by
 *  any animals.
 */
const maySite = (game, tile, Improvement, player) => {
    if (!tile.isLand() || player === null || player === undefined) {
        return false;
    }
    const deposit = (0, exports.knownDeposit)(game, tile, player);
    return ((deposit !== null && (0, exports.neededFor)(deposit.resource()) === Improvement) ||
        (Improvement === improvements_1.Camp &&
            (0, exports.hasAnimals)(game, tile) &&
            (0, holdings_1.knows)(game, player, Resources_1.HorsesResource)));
};
exports.maySite = maySite;
//# sourceMappingURL=sites.js.map