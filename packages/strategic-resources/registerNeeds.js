"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.waitsForResource = exports.registerNeeds = void 0;
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const Rules_1 = require("@civ-clone/core-resource/Rules");
const holdings_1 = require("@civ-clone/core-resource/holdings");
const Advance_1 = __importDefault(require("@civ-clone/core-science/Advance"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const needs_1 = require("./needs");
const isBarbarian_1 = __importDefault(require("@civ-clone/base-civilization-barbarian/isBarbarian"));
const isAdvance = (target) => typeof target === 'function' && target.prototype instanceof Advance_1.default;
/** Whether `player` has every advance `Item` requires. */
const advancesAllow = (game, player, Item) => game.requirements
    .for(Item, 'requires')
    .every((entry) => (0, Requirement_1.met)(entry, (target) => !isAdvance(target) ||
    game.playerResearch.getByPlayer(player).completed(target)));
/**
 * `rows` in `game`: each item uses one of its resource for as long as it exists. A city can't start one with none free,
 *  and one finished with none free waits. A player knows a resource once their advances allow anything that needs it, as
 *  well as by what the add-on says. `owner` starts each rule's id.
 */
const registerNeeds = (game, owner, rows) => {
    const needs = new Map(rows.map(([Item, ResourceType]) => [Item, [[ResourceType, 1]]])), supplied = (player, Item) => (0, isBarbarian_1.default)(player) || (0, holdings_1.canSupply)(game, player, Item);
    game.rules.register(new Rules_1.ResourceNeed(`${owner}:resource/need`, new Criterion_1.default((Item) => needs.has(Item)), new Effect_1.default((Item) => needs.get(Item))), new Rules_1.ResourceKnown(`${owner}:resource/known/needed`, new Effect_1.default((player, ResourceType) => rows.some(([Item, Needed]) => Needed === ResourceType && advancesAllow(game, player, Item)))), ...rows.map(([Item]) => new Build_1.Build(`${owner}:city/build/needs-resource/${Item.name}`, Item, new Criterion_1.default((city, BuildItem) => BuildItem === Item), new Effect_1.default((city) => new Criterion_1.default(() => {
        var _a, _b;
        return supplied(city.player(), Item) ||
            // One a city has started stays its choice if the resource runs out meanwhile: it waits (`Hold`).
            ((_b = (_a = game.cityBuilds.getByCity(city)) === null || _a === void 0 ? void 0 : _a.building()) === null || _b === void 0 ? void 0 : _b.item()) === Item;
    })))));
    game.requirements.register(...rows.map(([Item, ResourceType]) => new Requirement_1.Requirement({
        id: `${owner}:city/build/needs-resource/${Item.name}`,
        subject: Item,
        relation: 'requires',
        targets: [new Requirement_1.Condition((0, needs_1.conditionFor)(ResourceType))],
    })));
};
exports.registerNeeds = registerNeeds;
/** Whether what `cityBuild` would build has to wait for a resource. */
const waitsForResource = (game, cityBuild, Item) => (0, holdings_1.needsOf)(game, Item).length > 0 &&
    !(0, isBarbarian_1.default)(cityBuild.city().player()) &&
    !(0, holdings_1.canSupply)(game, cityBuild.city().player(), Item);
exports.waitsForResource = waitsForResource;
exports.default = exports.registerNeeds;
//# sourceMappingURL=registerNeeds.js.map