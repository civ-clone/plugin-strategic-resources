"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const TermAsked_1 = __importDefault(require("@civ-clone/deals/Rules/TermAsked"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const ResourceTerm_1 = __importDefault(require("@civ-clone/strategic-resources-deals/ResourceTerm"));
const TermOffered_1 = __importDefault(require("@civ-clone/base-diplomacy/Rules/TermOffered"));
const terms_1 = require("@civ-clone/core-deal/terms");
const criteria_1 = require("@civ-clone/core-deal/criteria");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const embassy_1 = require("@civ-clone/base-diplomacy/lib/embassy");
const holdings_1 = require("@civ-clone/core-resource/holdings");
const Resources_1 = require("@civ-clone/base-strategic-resources/Resources");
/**
 * Asking another player to lend a strategic resource, on `game`'s table, and one person offering another such a loan outside
 *  any talks.
 */
const register = (game) => game.rules.register(new TermOffered_1.default('strategic-resources-table:offered', (0, criteria_1.termIs)(ResourceTerm_1.default), new Effect_1.default(() => true)), new TermAsked_1.default('strategic-resources-table:asked', (0, criteria_1.choosing)(ResourceTerm_1.default), 
// With an embassy, what the other could spare, and how much of it. Without one, any resource, as they can't tell what
//  the other has. Either way, only of those the player knows of.
new Effect_1.default((from, to, kind) => (0, embassy_1.hasEmbassy)({ interactionRegistry: game.interactions, ruleRegistry: game.rules }, to, from)
    ? (0, terms_1.choicesOf)(from, to, kind, game.rules)
        .filter((term) => (0, holdings_1.knows)(game, to, term.resource()))
        .map((term) => ({ term, most: term.amount() }))
    : Resources_1.strategicResources
        .filter((ResourceType) => (0, holdings_1.knows)(game, to, ResourceType))
        .map((ResourceType) => ({
        term: new ResourceTerm_1.default(from, to, ResourceType, 1),
        most: null,
    })))));
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map