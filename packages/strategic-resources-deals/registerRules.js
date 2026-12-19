"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const lending_1 = require("./lending");
const criteria_1 = require("@civ-clone/core-deal/criteria");
const AgreementEnds_1 = __importDefault(require("@civ-clone/core-agreement/Rules/AgreementEnds"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Rules_1 = require("@civ-clone/core-resource/Rules");
const ResourceTerm_1 = __importDefault(require("./ResourceTerm"));
const TermChoices_1 = __importDefault(require("@civ-clone/core-deal/Rules/TermChoices"));
const TermInRules_1 = __importDefault(require("@civ-clone/core-deal/Rules/TermInRules"));
const TermValid_1 = __importDefault(require("@civ-clone/core-deal/Rules/TermValid"));
const TermValue_1 = __importDefault(require("@civ-clone/core-deal/Rules/TermValue"));
const value_1 = __importDefault(require("./value"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const Resources_1 = require("@civ-clone/base-strategic-resources/Resources");
const holdings_1 = require("@civ-clone/core-resource/holdings");
/** Lending a strategic resource as a term of a deal in `game`. */
const register = (game) => {
    game.classes.register(ResourceTerm_1.default);
    game.rules.register(new TermInRules_1.default('strategic-resources-deals:in-rules', (0, criteria_1.kindIs)(ResourceTerm_1.default), new Effect_1.default(() => true)), new TermChoices_1.default('strategic-resources-deals:choices', (0, criteria_1.choosing)(ResourceTerm_1.default), 
    // All that each could spare. Less may be put down.
    new Effect_1.default((from, to) => Resources_1.strategicResources
        .map((ResourceType) => new ResourceTerm_1.default(from, to, ResourceType, (0, lending_1.spare)(game, from, ResourceType)))
        .filter((term) => term.amount() > 0))), new TermValid_1.default('strategic-resources-deals:valid', (0, criteria_1.termIs)(ResourceTerm_1.default), new Effect_1.default((term) => {
        const lent = term, amount = lent.amount();
        return (Number.isInteger(amount) &&
            amount > 0 &&
            amount <= (0, lending_1.spare)(game, lent.from(), lent.resource()));
    })), new TermValue_1.default('strategic-resources-deals:value', (0, criteria_1.termIs)(ResourceTerm_1.default), new Effect_1.default((term, player) => (0, value_1.default)(game, term, player))), new Rules_1.ResourceLent('strategic-resources-deals:lent', new Effect_1.default((player, ResourceType) => (0, lending_1.borrowedBy)(game, player, ResourceType) -
        (0, lending_1.lentBy)(game, player, ResourceType))), 
    // What their deposits supply no longer covers what they lend, or leaves them short themselves: one was lost, or its
    //  mine pillaged. Nobody is blamed. They can't end it by building, as that takes one that is free.
    new AgreementEnds_1.default('strategic-resources-deals:agreement/ends/uncovered', new Effect_1.default((agreement, giver) => agreement
        .running(giver)
        .some((term) => term instanceof ResourceTerm_1.default &&
        ((0, lending_1.lentBy)(game, giver, term.resource()) >
            (0, holdings_1.supplied)(game, giver, term.resource()) ||
            (0, holdings_1.free)(game, giver, term.resource()) < 0))
        ? { brokenBy: null, reason: 'uncovered' }
        : null)));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map