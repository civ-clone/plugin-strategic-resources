"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const Resources_1 = require("./Resources");
/** The strategic resources' classes in `game`, so a save can name them. */
const register = (game) => {
    game.classes.register(...Resources_1.strategicResources);
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map