"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mayShow = exports.shownWith = exports.usersOf = exports.neededBy = exports.conditionFor = void 0;
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const holdings_1 = require("@civ-clone/core-resource/holdings");
const shownBy_1 = require("./shownBy");
/** The id of the condition something that needs `ResourceType` is listed with, as the Civilopedia reads it. */
const conditionFor = (ResourceType) => `strategic-resources:free/${ResourceType.name}`;
exports.conditionFor = conditionFor;
/** The units and city improvements that need `ResourceType` under `game`'s rules, in the order they were listed. */
const neededBy = (game, ResourceType) => game.requirements
    .entries()
    .filter(({ targets }) => targets.some((target) => target instanceof Requirement_1.Condition &&
    target.id === (0, exports.conditionFor)(ResourceType)))
    .map(({ subject }) => subject);
exports.neededBy = neededBy;
/** How many of `player`'s units, and how many of their city improvements, use `ResourceType`. */
const usersOf = (game, player, ResourceType) => {
    const using = (things) => things.filter((thing) => (0, holdings_1.needOf)(game, thing.constructor, ResourceType) > 0).length;
    return {
        units: using(game.units.getByPlayer(player)),
        buildings: using(game.cities
            .getByPlayer(player)
            .flatMap((city) => game.cityImprovements.getByCity(city))),
    };
};
exports.usersOf = usersOf;
/** The advance that shows `ResourceType`'s deposits, or `null` for a resource that isn't one of the add-on's. */
const shownWith = (ResourceType) => { var _a, _b; return (_b = (_a = shownBy_1.shownBy.find(([Shown]) => Shown === ResourceType)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : null; };
exports.shownWith = shownWith;
/** Whether learning `AdvanceType` can be what lets a player know `ResourceType`: it shows it, or allows what needs it. */
const mayShow = (game, AdvanceType, ResourceType) => (0, exports.shownWith)(ResourceType) === AdvanceType ||
    (0, exports.neededBy)(game, ResourceType).some((Item) => game.requirements
        .for(Item, 'requires')
        .some(({ targets }) => targets.includes(AdvanceType)));
exports.mayShow = mayShow;
//# sourceMappingURL=needs.js.map