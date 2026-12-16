"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.WAITING_FOR_RESOURCE = exports.SHORT_STRENGTH = exports.shownBy = void 0;
const Resources_1 = require("@civ-clone/base-strategic-resources/Resources");
const holdings_1 = require("@civ-clone/core-resource/holdings");
const AtomicTheory_1 = __importDefault(require("@civ-clone/base-science-advance-atomictheory/AtomicTheory"));
const BuildingHeld_1 = __importDefault(require("@civ-clone/core-city-build/Rules/BuildingHeld"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Hold_1 = __importDefault(require("@civ-clone/core-city-build/Rules/Hold"));
const IronWorking_1 = __importDefault(require("@civ-clone/base-science-advance-ironworking/IronWorking"));
const Low_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Low"));
const Refining_1 = __importDefault(require("@civ-clone/base-science-advance-refining/Refining"));
const Rules_1 = require("@civ-clone/core-resource/Rules");
const SteamEngine_1 = __importDefault(require("@civ-clone/base-science-advance-steamengine/SteamEngine"));
const Strength_1 = __importDefault(require("@civ-clone/core-unit/Rules/Strength"));
const UpgradeAllowed_1 = __importDefault(require("@civ-clone/base-unit-upgrade/lib/Rules/UpgradeAllowed"));
const Built_1 = __importDefault(require("@civ-clone/core-world/Rules/Built"));
const Rng_1 = require("@civ-clone/core-random/Rng");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const sources_1 = require("@civ-clone/base-strategic-resources/sources");
const isBarbarian_1 = __importDefault(require("@civ-clone/base-civilization-barbarian/isBarbarian"));
const isHuman_1 = __importDefault(require("@civ-clone/base-difficulty/lib/isHuman"));
const naturalWonderOn_1 = __importDefault(require("@civ-clone/core-natural-wonder/lib/naturalWonderOn"));
const place_1 = __importDefault(require("@civ-clone/core-resource/place"));
const registerNeeds_1 = require("./registerNeeds");
/** The advance that shows each resource's deposits: `null` for one seen from the start. */
exports.shownBy = [
    [Resources_1.HorsesResource, null],
    [Resources_1.IronResource, IronWorking_1.default],
    [Resources_1.CoalResource, SteamEngine_1.default],
    [Resources_1.OilResource, Refining_1.default],
    [Resources_1.UraniumResource, AtomicTheory_1.default],
];
/** What's left of a unit's strength while its player is short of what it needs. */
exports.SHORT_STRENGTH = 1 / 2;
// Sets the deposits' own random numbers apart from any other use of the game's seed.
const PLACEMENT = 0x5e50;
exports.WAITING_FOR_RESOURCE = 'strategic-resources:city/hold/waiting-for-resource';
/**
 * Strategic resources in `game`: deposits as the world is made, who knows of them, what waits for one, and what being
 *  short does. What needs what is each rule set's (`registerNeeds`).
 */
const register = (game) => {
    const halve = (unit, strength) => {
        if (!(0, isBarbarian_1.default)(unit.player()) &&
            (0, holdings_1.isShort)(game, unit.player(), unit.constructor)) {
            strength.subtract(strength.value() * (1 - exports.SHORT_STRENGTH), 'ResourceShortage');
        }
    };
    game.rules.register(
    // With random numbers of their own, from the game's seed: the same game has the same deposits, and its starts and
    //  everything after are as they'd be without them.
    new Built_1.default('strategic-resources:world/built/place-deposits', new Low_1.default(), new Effect_1.default((world) => (0, place_1.default)(game, world, sources_1.depositSources, (0, Rng_1.createRng)(game.rng.seed() ^ PLACEMENT), (tile) => (0, naturalWonderOn_1.default)(tile, game.terrainFeatures) === null))), new Rules_1.ResourceKnown('strategic-resources:resource/known/shown-by', new Effect_1.default((player, ResourceType) => exports.shownBy.some(([Shown, AdvanceType]) => Shown === ResourceType &&
        (AdvanceType === null ||
            game.playerResearch.getByPlayer(player).completed(AdvanceType))))), new Hold_1.default(exports.WAITING_FOR_RESOURCE, new Criterion_1.default((cityBuild, Item) => (0, registerNeeds_1.waitsForResource)(game, cityBuild, Item))), 
    // Nobody is there to choose again for a computer player's city, or one on Auto: it keeps its shields and builds
    //  something else.
    new BuildingHeld_1.default('strategic-resources:city/building-held/choose-again', new Criterion_1.default((cityBuild, Item, held) => held.includes(exports.WAITING_FOR_RESOURCE)), new Criterion_1.default((cityBuild) => cityBuild.auto() || !(0, isHuman_1.default)(cityBuild.city().player(), game.clients)), new Effect_1.default((cityBuild) => cityBuild.cancel('unavailable'))), 
    // What the unit uses already goes towards what it would use: a Knight may become a Dragoon with no horses free.
    new UpgradeAllowed_1.default('strategic-resources:unit/upgrade/needs-resource', new Effect_1.default((unit, Target) => (0, isBarbarian_1.default)(unit.player()) ||
        (0, holdings_1.needsOf)(game, Target).every(([ResourceType, amount]) => {
            const more = amount -
                (0, holdings_1.needOf)(game, unit.constructor, ResourceType);
            return (more <= 0 || (0, holdings_1.free)(game, unit.player(), ResourceType) >= more);
        }))), 
    // After every other bonus (`Low`), so it halves what they come to.
    new Strength_1.default('strategic-resources:unit/strength/short-of-resource', new Low_1.default(), new Effect_1.default((attacker, defender, attack, defence) => {
        halve(attacker, attack);
        halve(defender, defence);
    })));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map