"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeDeposits = void 0;
const Deposit_1 = __importStar(require("./Deposit"));
const isResource_1 = __importDefault(require("@civ-clone/base-terrain-feature/lib/isResource"));
const shuffled = (items, random) => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
};
/**
 * Puts deposits in `world`, each source in turn: first where a special is that resource, then on any tile that suits
 *  and has no special of its own, until nowhere is left `spacing` from the rest. So wherever a player starts, what suits
 *  the land round them is within reach. `accepts` can keep them off a tile.
 */
const placeDeposits = (game, world, sources, random, accepts = () => true) => {
    const registry = game.extension(Deposit_1.deposits), tiles = world
        .entries()
        .filter((tile) => tile.isLand() && accepts(tile));
    sources.forEach(({ resource, terrains, features, spacing, amount }) => {
        const placed = [], [least, most] = amount, specialsOn = (tile) => game.terrainFeatures.getByTerrain(tile.terrain()).filter(isResource_1.default), matching = tiles.filter((tile) => specialsOn(tile).some((special) => features.some((Feature) => special instanceof Feature))), suitable = tiles.filter((tile) => terrains.some((TerrainType) => tile.terrain() instanceof TerrainType) && specialsOn(tile).length === 0);
        [...shuffled(matching, random), ...shuffled(suitable, random)].forEach((tile) => {
            if (registry.getByTile(tile) !== null ||
                placed.some((other) => other.distanceFrom(tile) < spacing)) {
                return;
            }
            placed.push(tile);
            registry.register(new Deposit_1.default(tile, resource, least + Math.floor(random() * (most - least + 1))));
        });
    });
};
exports.placeDeposits = placeDeposits;
exports.default = exports.placeDeposits;
//# sourceMappingURL=place.js.map