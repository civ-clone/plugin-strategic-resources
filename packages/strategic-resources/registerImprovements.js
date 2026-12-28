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
exports.registerImprovements = exports.MINE_TURNS = exports.OIL_WELL_TURNS = exports.CAMP_TURNS = exports.OIL_WELL_PRODUCTION = exports.CAMP_FOOD = exports.MINE_PRODUCTION = exports.DEPOSIT_PRODUCTION = void 0;
const BuildCamp_1 = require("./BuildCamp");
const BuildOilWell_1 = require("./BuildOilWell");
const busy_1 = require("./busy");
const CampSite_1 = require("./CampSite");
const improvements_1 = require("./improvements");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const sites_1 = require("./sites");
const Available_1 = __importDefault(require("@civ-clone/core-tile-improvement/Rules/Available"));
const BuildMine_1 = __importDefault(require("@civ-clone/base-unit-action-build-mine/BuildMine"));
const Built_1 = __importDefault(require("@civ-clone/core-tile-improvement/Rules/Built"));
const Complete_1 = __importDefault(require("@civ-clone/core-science/Rules/Complete"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Deposit_1 = require("@civ-clone/core-resource/Deposit");
const Rules_1 = require("@civ-clone/core-resource/Rules");
const Description_1 = __importDefault(require("@civ-clone/core-rule/Description"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Farmland_1 = __importDefault(require("@civ-clone/base-tile-improvement-farmland/Farmland"));
const Food_1 = __importDefault(require("@civ-clone/base-terrain-yield-food/Food"));
const Created_1 = __importDefault(require("@civ-clone/core-city/Rules/Created"));
const Irrigation_1 = __importDefault(require("@civ-clone/base-tile-improvement-irrigation/Irrigation"));
const Types_1 = require("@civ-clone/core-terrain/Types");
const Mine_1 = __importDefault(require("@civ-clone/base-tile-improvement-mine/Mine"));
const MovementCost_1 = __importDefault(require("@civ-clone/core-unit/Rules/MovementCost"));
const PillageTarget_1 = __importDefault(require("@civ-clone/base-unit-action-pillage/Rules/PillageTarget"));
const Pillageable_1 = __importDefault(require("@civ-clone/base-unit-action-pillage/Rules/Pillageable"));
const Production_1 = __importDefault(require("@civ-clone/base-terrain-yield-production/Production"));
const Removed_1 = __importDefault(require("@civ-clone/core-tile-improvement/Rules/Removed"));
const SharedJob_1 = __importDefault(require("@civ-clone/core-unit/Rules/SharedJob"));
const TerrainChanged_1 = __importDefault(require("@civ-clone/core-world/Rules/TerrainChanged"));
const TerrainJobTiles_1 = __importDefault(require("@civ-clone/base-strategy-terrain-work/Rules/TerrainJobTiles"));
const TerrainJobs_1 = __importDefault(require("@civ-clone/base-strategy-terrain-work/Rules/TerrainJobs"));
const TerrainWorkSite_1 = __importStar(require("@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite"));
const Yield_1 = __importDefault(require("@civ-clone/core-world/Rules/Yield"));
const WorkRate_1 = __importDefault(require("@civ-clone/core-unit/Rules/WorkRate"));
const Built_2 = __importDefault(require("@civ-clone/core-world/Rules/Built"));
const actionRules_1 = require("@civ-clone/base-unit-action-rules/lib/actionRules");
const sources_1 = require("@civ-clone/base-strategic-resources/sources");
const holdings_1 = require("@civ-clone/core-resource/holdings");
/** What a resource its player knows of adds to its tile, with nothing built. */
exports.DEPOSIT_PRODUCTION = 1;
/** What a mine adds where it's only the resource that lets it be there, as the set's own adds nothing on that terrain. */
exports.MINE_PRODUCTION = 1;
exports.CAMP_FOOD = 1;
exports.OIL_WELL_PRODUCTION = 2;
// The turns each takes a worker, with the one the order is given on. A Camp is quick, so the first riders don't wait long.
exports.CAMP_TURNS = 3;
exports.OIL_WELL_TURNS = 10;
exports.MINE_TURNS = 10;
// What each job is worth to a worker choosing one for itself, beside the rule set's own: irrigating Plains is about 2.
const SUPPLY_VALUE = 10;
const FOOD_VALUE = 2;
/** The job each improvement is, as workers choosing for themselves know it (`TerrainJobs`). */
const jobs = [
    [improvements_1.Camp, 'camp', 'buildCamp', exports.CAMP_TURNS],
    [Mine_1.default, 'mine', 'buildMine', exports.MINE_TURNS],
    [improvements_1.OilWell, 'oilWell', 'buildOilWell', exports.OIL_WELL_TURNS],
];
/** What can't share a tile with a Camp or an Oil Well: each takes the place of any other. */
const exclusive = [
    improvements_1.Camp,
    Farmland_1.default,
    Irrigation_1.default,
    Mine_1.default,
    improvements_1.OilWell,
];
const isOneOf = (improvement, Types) => Types.some((Type) => improvement instanceof Type);
const ours = [improvements_1.Camp, improvements_1.OilWell];
// The sets' own specials that are one of the resources: the deposit stands for each, so a player who doesn't know the
//  resource can't tell it's there, by its picture or by what the tile yields.
const strategicSpecials = sources_1.depositSources.flatMap(({ features }) => features);
const specialsToTakeOff = (game, terrain) => game.terrainFeatures
    .getByTerrain(terrain)
    .filter((feature) => strategicSpecials.some((Special) => feature instanceof Special));
/**
 * What's built on deposits in `game`, and what they give: a resource is worth something to its tile only to a player
 *  who knows of it, and supplies them only with its improvement on it, or a city.
 */
const registerImprovements = (game) => {
    const takeOff = (tile, improvement) => {
        // Through the rules, so that the map is told. A rule set without any has it taken off here.
        game.rules.process(Removed_1.default, tile, improvement);
        if (game.tileImprovements.includes(improvement)) {
            game.tileImprovements.unregister(improvement);
            tile.clearYieldCache(null);
        }
    }, takeOffAll = (tile, which) => game.tileImprovements
        .getByTile(tile)
        .filter(which)
        .forEach((improvement) => takeOff(tile, improvement)), 
    // Whether the rule set's own rules let `terrain` be mined, which is also where its mine adds anything.
    minedByTheSet = (terrain) => game.requirements
        .for(Mine_1.default, 'requires')
        .some(({ where }) => where === null ||
        where.some((TerrainType) => terrain instanceof TerrainType)), 
    // What's left of `turns` of work after the order's own turn, at the worker's rate, as each set charges its jobs.
    workLeft = (turns, unit) => {
        const [rate = 1] = game.rules
            .process(WorkRate_1.default, unit)
            .filter((answer) => Number.isFinite(answer) && answer > 0);
        return Math.max(0, turns - rate);
    }, jobTurns = (name, ActionType, turns, ...criteria) => new MovementCost_1.default(`strategic-resources:unit/movement-cost/${name}`, new Criterion_1.default((unit, action) => action instanceof ActionType), ...criteria, new Effect_1.default((unit) => workLeft(turns, unit))), adds = (name, Improvement, YieldType, value, ...criteria) => new Yield_1.default(`strategic-resources:tile/yield/${name}`, new Criterion_1.default((tile) => (0, sites_1.hasImprovement)(game, tile, Improvement)), ...criteria, new Effect_1.default(() => new YieldType(value, Improvement.name)), 
    // For the Civilopedia. The mine's own entry says what the set's adds.
    ...(criteria.length === 0
        ? [
            new Description_1.default({
                type: 'improvement_yield',
                subject: Types_1.Land,
                yield: YieldType,
                value,
                improvement: Improvement,
            }),
        ]
        : []));
    game.classes.register(improvements_1.Camp, improvements_1.OilWell);
    game.availableTileImprovements.register(improvements_1.Camp, improvements_1.OilWell);
    game.rules.register(
    // After `place-deposits`, which makes each special that's a resource a deposit, up to the spacing. The rest go too.
    new Built_2.default('strategic-resources:world/built/take-off-specials', new Priorities_1.Low(), new Effect_1.default((world) => world.entries().forEach((tile) => {
        const specials = specialsToTakeOff(game, tile.terrain());
        if (specials.length > 0) {
            game.terrainFeatures.unregister(...specials);
            tile.clearYieldCache(null);
        }
    }))), 
    // Changing the terrain gives a tile the special its new terrain has there: never one of these.
    new TerrainChanged_1.default('strategic-resources:tile/terrain-changed/take-off-specials', new Priorities_1.Low(), new Effect_1.default((tile, from, to) => {
        const specials = specialsToTakeOff(game, to);
        if (specials.length > 0) {
            game.terrainFeatures.unregister(...specials);
            tile.clearYieldCache(null);
            game.players
                .entries()
                .forEach((player) => tile.clearYieldCache(player));
        }
    })), 
    // A Camp goes with its animals: clearing a Forest with Game on it leaves nothing to camp by.
    new TerrainChanged_1.default('strategic-resources:tile/terrain-changed/take-off-camp', new Priorities_1.Low(), new Criterion_1.default((tile) => (0, sites_1.hasImprovement)(game, tile, improvements_1.Camp)), new Criterion_1.default((tile) => {
        const deposit = game.extension(Deposit_1.deposits).getByTile(tile);
        return ((deposit === null || (0, sites_1.neededFor)(deposit.resource()) !== improvements_1.Camp) &&
            !game.rules.process(CampSite_1.CampSite, tile).some(Boolean));
    }), new Effect_1.default((tile) => takeOffAll(tile, (improvement) => improvement instanceof improvements_1.Camp))), 
    // What a player can't use yet isn't theirs to spend.
    new Rules_1.DepositUsable('strategic-resources:deposit/usable/improved', new Effect_1.default((deposit) => (0, sites_1.isWorked)(game, deposit))), 
    // Any one rule that allows an improvement is enough, so these are beside the set's own for a Mine.
    ...jobs.map(([Improvement]) => new Available_1.default(`strategic-resources:tile-improvement/available/${Improvement.name}`, new Criterion_1.default((tile, Asked) => Asked === Improvement), 
    // A city works what's under it already.
    new Criterion_1.default((tile) => !(0, sites_1.hasImprovement)(game, tile, Improvement) &&
        game.cities.getByTile(tile) === null), new Criterion_1.default((tile, Asked, player) => (0, sites_1.maySite)(game, tile, Improvement, player)))), ...(0, actionRules_1.actionRules)('strategic-resources', [
        [improvements_1.Camp, BuildCamp_1.BuildCamp],
        [improvements_1.OilWell, BuildOilWell_1.BuildOilWell],
    ].map(([Improvement, ActionType]) => ({
        improvement: Improvement,
        effect: (unit, to, from = unit.tile()) => new ActionType(from, to, unit, game.rules, game.turn, game.pendingEffects),
    })), { ruleRegistry: game.rules }), jobTurns('BuildCamp', BuildCamp_1.BuildCamp, exports.CAMP_TURNS), jobTurns('BuildOilWell', BuildOilWell_1.BuildOilWell, exports.OIL_WELL_TURNS), 
    // Both are terrain work, so workers build them together where the rules have them share it, as they do a mine.
    new SharedJob_1.default('strategic-resources:unit/shared-job', new Criterion_1.default((BusyRule) => [busy_1.BuildingCamp, busy_1.BuildingOilWell].includes(BusyRule)), new Effect_1.default(() => true)), 
    // The set says how long a mine takes only where it lets one be dug: elsewhere it would be there at once.
    jobTurns('BuildMine', BuildMine_1.default, exports.MINE_TURNS, new Criterion_1.default((unit) => !minedByTheSet(unit.tile().terrain()))), 
    // One takes the place of another, as a set's mine and irrigation do.
    new Built_1.default('strategic-resources:tile-improvement/built/replace', new Priorities_1.Low(), new Criterion_1.default((tile, improvement) => isOneOf(improvement, exclusive)), 
    // Not one finished under a city, which comes off below: it leaves the city's own irrigation.
    new Criterion_1.default((tile, improvement) => !isOneOf(improvement, ours) || game.cities.getByTile(tile) === null), new Effect_1.default((tile, improvement) => takeOffAll(tile, (other) => other.constructor !== improvement.constructor &&
        isOneOf(other, isOneOf(improvement, ours) ? exclusive : ours)))), 
    // A city founded on the tile while a worker was part way through one: it has no use for it.
    new Built_1.default('strategic-resources:tile-improvement/built/under-a-city', new Priorities_1.Low(), new Criterion_1.default((tile, improvement) => isOneOf(improvement, ours) && game.cities.getByTile(tile) !== null), new Effect_1.default((tile, improvement) => takeOff(tile, improvement))), new Created_1.default('strategic-resources:city/created/take-off-improvements', new Effect_1.default((city) => takeOffAll(city.tile(), (improvement) => isOneOf(improvement, ours)))), new Pillageable_1.default('strategic-resources:tile-improvement/pillageable', new Criterion_1.default((improvement) => isOneOf(improvement, ours)), new Effect_1.default(() => true)), 
    // Before the roads, as a mine goes before them.
    new PillageTarget_1.default('strategic-resources:unit/pillage-target', new Priorities_1.High(), new Criterion_1.default((unit, tile, candidates) => candidates.some((improvement) => isOneOf(improvement, ours))), new Effect_1.default((unit, tile, candidates) => candidates.find((improvement) => isOneOf(improvement, ours)))), new Yield_1.default('strategic-resources:tile/yield/deposit', new Criterion_1.default((tile, player) => (0, sites_1.knownDeposit)(game, tile, player) !== null), new Effect_1.default((tile, player) => new Production_1.default(exports.DEPOSIT_PRODUCTION, (0, sites_1.knownDeposit)(game, tile, player).resource().name))), adds('camp', improvements_1.Camp, Food_1.default, exports.CAMP_FOOD), adds('oil-well', improvements_1.OilWell, Production_1.default, exports.OIL_WELL_PRODUCTION), adds('mine', Mine_1.default, Production_1.default, exports.MINE_PRODUCTION, new Criterion_1.default((tile) => !minedByTheSet(tile.terrain()))), 
    // What a player has just learnt of changes what its tiles yield to them.
    new Complete_1.default('strategic-resources:research/complete/clear-yields', new Priorities_1.High(), new Effect_1.default((playerResearch, advance) => game
        .extension(Deposit_1.deposits)
        .entries()
        .forEach((deposit) => deposit.tile().clearYieldCache(playerResearch.player())))), 
    // For a computer player's workers, and any player's that are automated.
    new TerrainJobs_1.default('strategic-resources:terrain-jobs/resources', new Effect_1.default((tile, player) => jobs
        .filter(([Improvement]) => !(0, sites_1.hasImprovement)(game, tile, Improvement) &&
        game.cities.getByTile(tile) === null &&
        (0, sites_1.maySite)(game, tile, Improvement, player))
        .flatMap(([Improvement, improvement, action, turns]) => {
        const deposit = (0, sites_1.knownDeposit)(game, tile, player), holder = deposit !== null &&
            (0, sites_1.neededFor)(deposit.resource()) === Improvement
            ? (0, holdings_1.holderOfDeposit)(game, deposit)
            : null, supplies = holder === player;
        // Not what would supply somebody else; nor, where it supplies nobody, what would take away something built.
        if (!supplies &&
            (holder !== null ||
                game.tileImprovements
                    .getByTile(tile)
                    .some((built) => isOneOf(built, exclusive)))) {
            return [];
        }
        return [
            {
                improvement,
                action,
                value: supplies ? SUPPLY_VALUE : FOOD_VALUE,
                turns,
            },
        ];
    }))), 
    // Every deposit a player holds is one to send them to, if it's beyond the tiles its cities work: within its borders
    //  alone, say, where cities have them.
    new TerrainJobTiles_1.default('strategic-resources:terrain-job-tiles/deposits', new Effect_1.default((player) => game
        .extension(Deposit_1.deposits)
        .entries()
        .filter((deposit) => !(0, sites_1.isWorked)(game, deposit) &&
        (0, sites_1.knownDeposit)(game, deposit.tile(), player) !== null &&
        (0, holdings_1.holderOfDeposit)(game, deposit) === player)
        .map((deposit) => deposit.tile()))), 
    // They leave a tile for what it's best for: they'd otherwise irrigate round a Camp, or clear it away, for ever.
    new TerrainWorkSite_1.default('strategic-resources:terrain-work-site/keep-resources', new Effect_1.default((tile, player, job) => {
        var _a;
        if ((0, TerrainWorkSite_1.isRouteJob)(job) || job === 'cleanPollution') {
            return true;
        }
        const deposit = (0, sites_1.knownDeposit)(game, tile, player), holder = deposit === null ? null : (0, holdings_1.holderOfDeposit)(game, deposit);
        // One that's somebody else's isn't worked for them, but the tile can be used otherwise.
        if (deposit !== null && holder !== null && holder !== player) {
            return !jobs.some(([Improvement, improvement]) => Improvement === (0, sites_1.neededFor)(deposit.resource()) &&
                improvement === job);
        }
        const Wanted = deposit === null
            ? (_a = ours.find((Improvement) => (0, sites_1.hasImprovement)(game, tile, Improvement))) !== null && _a !== void 0 ? _a : null
            : (0, sites_1.neededFor)(deposit.resource());
        return (Wanted === null ||
            jobs.some(([Improvement, improvement]) => Improvement === Wanted && improvement === job));
    })));
};
exports.registerImprovements = registerImprovements;
exports.default = exports.registerImprovements;
//# sourceMappingURL=registerImprovements.js.map