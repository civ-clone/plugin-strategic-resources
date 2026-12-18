"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.spare = exports.borrowedBy = exports.lentBy = void 0;
const holdings_1 = require("@civ-clone/core-resource/holdings");
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
const ResourceTerm_1 = __importDefault(require("./ResourceTerm"));
/** Every loan of `ResourceType` to or from `player` that is running. */
const loansOf = (game, player, ResourceType) => game
    .extension(Agreement_1.agreements)
    .getByPlayer(player)
    .flatMap((agreement) => agreement.running())
    .filter((term) => term instanceof ResourceTerm_1.default && term.resource() === ResourceType);
const total = (terms) => terms.reduce((sum, term) => sum + term.amount(), 0);
/** How much of `ResourceType` `player` is lending. */
const lentBy = (game, player, ResourceType) => total(loansOf(game, player, ResourceType).filter((term) => term.from() === player));
exports.lentBy = lentBy;
/** How much of `ResourceType` `player` is borrowing. */
const borrowedBy = (game, player, ResourceType) => total(loansOf(game, player, ResourceType).filter((term) => term.to() === player));
exports.borrowedBy = borrowedBy;
/**
 * How much more of `ResourceType` `player` could lend: what their own deposits supply, less what they use and what they
 *  lend already. What they borrow can't be lent on.
 */
const spare = (game, player, ResourceType) => Math.max(0, (0, holdings_1.supplied)(game, player, ResourceType) -
    (0, holdings_1.used)(game, player, ResourceType) -
    (0, exports.lentBy)(game, player, ResourceType));
exports.spare = spare;
//# sourceMappingURL=lending.js.map