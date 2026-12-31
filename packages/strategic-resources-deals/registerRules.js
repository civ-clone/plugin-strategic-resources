"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const lending_1 = require("./lending");
const criteria_1 = require("@civ-clone/core-deal/criteria");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Rules_1 = require("@civ-clone/core-resource/Rules");
const ResourceTerm_1 = __importDefault(require("./ResourceTerm"));
const TermValue_1 = __importDefault(require("@civ-clone/core-deal/Rules/TermValue"));
const lendingRules_1 = require("@civ-clone/base-deal-term-resource/lendingRules");
const registerRules_1 = require("@civ-clone/base-deal-term-resource/registerRules");
const value_1 = __importDefault(require("./value"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const Resources_1 = require("@civ-clone/base-strategic-resources/Resources");
const holdings_1 = require("@civ-clone/core-resource/holdings");
/** Lending a strategic resource as a term of a deal in `game`. */
const register = (game) => {
    (0, registerRules_1.register)(game);
    game.rules.register(...(0, lendingRules_1.lendingRules)('strategic-resources-deals', {
        resources: Resources_1.strategicResources,
        spare: (from, to, resource) => (0, lending_1.spare)(game, from, resource),
        // Not once a deposit was lost, or its mine pillaged, so that there is less than they lend, or than they use besides.
        //  They can't end it by building, as that takes one that is free.
        isCovered: (loan) => {
            const giver = loan.from(), resource = loan.resource();
            return ((0, lending_1.lentBy)(game, giver, resource) <= (0, holdings_1.supplied)(game, giver, resource) &&
                (0, holdings_1.free)(game, giver, resource) >= 0);
        },
    }), new TermValue_1.default('strategic-resources-deals:value', (0, criteria_1.termIs)(ResourceTerm_1.default), new Effect_1.default((term, player) => (0, value_1.default)(game, term, player))), new Rules_1.ResourceLent('strategic-resources-deals:lent', new Effect_1.default((player, ResourceType) => (0, lending_1.borrowedBy)(game, player, ResourceType) -
        (0, lending_1.lentBy)(game, player, ResourceType))));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map