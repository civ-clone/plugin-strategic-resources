"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.spare = exports.lentBy = exports.borrowedBy = void 0;
const holdings_1 = require("@civ-clone/core-resource/holdings");
const lending_1 = require("@civ-clone/base-deal-term-resource/lending");
var lending_2 = require("@civ-clone/base-deal-term-resource/lending");
Object.defineProperty(exports, "borrowedBy", { enumerable: true, get: function () { return lending_2.borrowedBy; } });
Object.defineProperty(exports, "lentBy", { enumerable: true, get: function () { return lending_2.lentBy; } });
/**
 * How much more of `ResourceType` `player` could lend: what their own deposits supply, less what they use and what they
 *  lend already. What they borrow can't be lent on.
 */
const spare = (game, player, ResourceType) => Math.max(0, (0, holdings_1.supplied)(game, player, ResourceType) -
    (0, holdings_1.used)(game, player, ResourceType) -
    (0, lending_1.lentBy)(game, player, ResourceType));
exports.spare = spare;
//# sourceMappingURL=lending.js.map