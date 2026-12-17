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
  Cavalry,
  Chariot,
  Cruiser,
  Crusader,
  Destroyer,
  Dragoon,
  Fighter,
  Helicopter,
  Horseman,
  Ironclad,
  Knight,
  MissileCruiser,
  Nuclear,
  StealthBomber,
  StealthFighter,
  Submarine,
  Swordman,
  Tank,
} from '@civ-clone/civ2-unit/Units';
import registerNeeds, {
  NeedRow,
} from '@civ-clone/strategic-resources/registerNeeds';
import Factory from '@civ-clone/base-city-improvement-factory/Factory';
import registerCampSites from '@civ-clone/strategic-resources/registerCampSites';
import Game from '@civ-clone/core-game/Game';
import {
  Buffalo,
  Furs,
  Game as GameAnimals,
  Ivory,
  Pheasant,
} from '@civ-clone/civ2-world/TerrainFeatures';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import NuclearPlant from '@civ-clone/base-city-improvement-nuclearplant/NuclearPlant';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/**
 * What Civilization II's units and city improvements use. No unit a city is ordinarily defended by, and no transport, needs
 *  anything, and nor do the Catapult and the Artillery, so a player with nothing can still hold on and fight back.
 */
export const civ2Needs: NeedRow[] = [
  [Horseman, HorsesResource],
  [Chariot, HorsesResource],
  [Knight, HorsesResource],
  [Crusader, HorsesResource],
  [Dragoon, HorsesResource],
  [Cavalry, HorsesResource],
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
  [Destroyer, OilResource],
  [Helicopter, OilResource],
  [StealthFighter, OilResource],
  [StealthBomber, OilResource],
  [MissileCruiser, OilResource],
  [Nuclear, UraniumResource],
  [NuclearPlant, UraniumResource],
];

/** Civilization II's animals a Camp can go by, besides horses. Not those at sea. */
export const civ2Animals: (typeof TerrainFeature)[] = [
  Buffalo,
  Furs,
  GameAnimals,
  Ivory,
  Pheasant,
];

/** The Strategic resources add-on with Civilization II's units and city improvements. */
export const register = (game: Game): void => {
  registerNeeds(game, 'strategic-resources-civ2', civ2Needs);
  registerCampSites(game, 'strategic-resources-civ2', civ2Animals);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
