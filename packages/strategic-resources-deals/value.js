"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.valueTo = exports.LENT = exports.SPARE = exports.FIRST = exports.SHORT = void 0;
const holdings_1 = require("@civ-clone/core-resource/holdings");
const Deal_1 = __importDefault(require("@civ-clone/core-deal/Deal"));
const agreeing_1 = require("@civ-clone/core-agreement/agreeing");
/** What one of a resource is worth each turn, in gold, to a player who uses more than they hold. */
exports.SHORT = 8;
/** What the first is worth to a player who holds none, and so can build nothing that needs it. */
exports.FIRST = 4;
/** What one more is worth to a player with enough for now. */
exports.SPARE = 1;
/** What one of a resource is worth each turn to its lender, who can lend only what they have no use for. */
exports.LENT = 1;
/**
 * What `term` is worth to `player`, in gold, over as long as it would be lent. To whoever borrows it, the most if they
 *  are short of it, and nothing if they don't know what it is yet. To its lender, a little, as they give up what they
 *  might have used it for.
 */
const valueTo = (game, term, player) => {
    const amount = term.amount(), turns = (0, agreeing_1.lengthOf)(game, new Deal_1.default(term.from(), term.to(), term));
    if (player === term.from()) {
        return -amount * exports.LENT * turns;
    }
    if (player !== term.to() || !(0, holdings_1.knows)(game, player, term.resource())) {
        return 0;
    }
    const has = (0, holdings_1.held)(game, player, term.resource()), missing = Math.min(amount, Math.max(0, (0, holdings_1.used)(game, player, term.resource()) - has)), first = has <= 0 && missing === 0 ? Math.min(1, amount) : 0;
    return ((missing * exports.SHORT + first * exports.FIRST + (amount - missing - first) * exports.SPARE) *
        turns);
};
exports.valueTo = valueTo;
exports.default = exports.valueTo;
//# sourceMappingURL=value.js.map