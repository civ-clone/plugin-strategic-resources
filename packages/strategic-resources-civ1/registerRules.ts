import {
  CoalResource,
  HorsesResource,
  IronResource,
  OilResource,
  UraniumResource,
} from '@civ-clone/base-strategic-resources/Resources';
import {
  Battleship,
  Bomber,
  Cannon,
  Carrier,
  Chariot,
  Cruiser,
  Fighter,
  Horseman,
  Ironclad,
  Knight,
  Nuclear,
  Submarine,
  Swordman,
  Tank,
} from '@civ-clone/civ1-unit/Units';
import registerNeeds, {
  NeedRow,
} from '@civ-clone/strategic-resources/registerNeeds';
import Factory from '@civ-clone/base-city-improvement-factory/Factory';
import registerCampSites from '@civ-clone/strategic-resources/registerCampSites';
import Game from '@civ-clone/core-game/Game';
import {
  Game as GameAnimals,
  Seal,
} from '@civ-clone/civ1-world/TerrainFeatures';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import NuclearPlant from '@civ-clone/base-city-improvement-nuclearplant/NuclearPlant';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/**
 * What Civilization's units and city improvements use. No unit a city is ordinarily defended by, and no transport, needs
 *  anything, and nor do the Catapult and the Artillery, so a player with nothing can still hold on and fight back.
 */
export const civ1Needs: NeedRow[] = [
  [Horseman, HorsesResource],
  [Chariot, HorsesResource],
  [Knight, HorsesResource],
  [Swordman, IronResource],
  [Cannon, IronResource],
  [Ironclad, CoalResource],
  [Factory, CoalResource],
  [Tank, OilResource],
  [Fighter, OilResource],
  [Bomber, OilResource],
  [Cruiser, OilResource],
  [Battleship, OilResource],
  [Carrier, OilResource],
  [Submarine, OilResource],
  [Nuclear, UraniumResource],
  [NuclearPlant, UraniumResource],
];

/** Civilization's animals a Camp can go by, besides horses. Not those at sea. */
export const civ1Animals: (typeof TerrainFeature)[] = [GameAnimals, Seal];

/** The Strategic resources add-on with Civilization's units and city improvements. */
export const register = (game: Game): void => {
  registerNeeds(game, 'strategic-resources-civ1', civ1Needs);
  registerCampSites(game, 'strategic-resources-civ1', civ1Animals);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
