"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resourceAdditionalData = exports.resourcesOf = void 0;
const holdings_1 = require("@civ-clone/core-resource/holdings");
const AdditionalData_1 = __importDefault(require("@civ-clone/core-data-object/AdditionalData"));
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const PlayerTile_1 = __importDefault(require("@civ-clone/core-player-world/PlayerTile"));
const Deposit_1 = require("@civ-clone/core-resource/Deposit");
const sites_1 = require("./sites");
const Resources_1 = require("@civ-clone/base-strategic-resources/Resources");
/** What a player has of each resource they know, in the order the resources come into use. */
const resourcesOf = (game, player) => Object.fromEntries(Resources_1.strategicResources
    .filter((ResourceType) => (0, holdings_1.knows)(game, player, ResourceType))
    .map((ResourceType) => [
    ResourceType.name,
    {
        held: (0, holdings_1.held)(game, player, ResourceType),
        used: (0, holdings_1.used)(game, player, ResourceType),
    },
]));
exports.resourcesOf = resourcesOf;
/**
 * What a client is sent of the add-on:
 *  - `deposit` with each tile a player knows: what's in the ground there, or `null`, which is also all a player who
 *    doesn't know the resource yet is told. It goes with the player's own copy of the tile, as each may know more or less
 *    than the next;
 *  - `resources` with a player: what they have of each they know.
 */
const resourceAdditionalData = (game) => [
    new AdditionalData_1.default(PlayerTile_1.default, 'deposit', (playerTile) => {
        var _a, _b;
        const deposit = game.extension(Deposit_1.deposits).getByTile(playerTile.tile());
        return deposit !== null &&
            (0, holdings_1.knows)(game, playerTile.player(), deposit.resource())
            ? {
                resource: deposit.resource().name,
                amount: deposit.amount(),
                needs: (_b = (_a = (0, sites_1.neededFor)(deposit.resource())) === null || _a === void 0 ? void 0 : _a.name) !== null && _b !== void 0 ? _b : null,
            }
            : null;
    }),
    new AdditionalData_1.default(Player_1.default, 'resources', (player) => (0, exports.resourcesOf)(game, player)),
];
exports.resourceAdditionalData = resourceAdditionalData;
exports.default = exports.resourceAdditionalData;
//# sourceMappingURL=additionalData.js.map