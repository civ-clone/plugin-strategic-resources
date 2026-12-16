import {
  CoalResource,
  HorsesResource,
  IronResource,
  OilResource,
  UraniumResource,
} from './Resources';
import Arctic from '@civ-clone/base-terrain-arctic/Arctic';
import Coal from '@civ-clone/base-terrain-feature-coal/Coal';
import { DepositSource } from '@civ-clone/core-resource/place';
import Desert from '@civ-clone/base-terrain-desert/Desert';
import Forest from '@civ-clone/base-terrain-forest/Forest';
import Glacier from '@civ-clone/base-terrain-glacier/Glacier';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Hills from '@civ-clone/base-terrain-hills/Hills';
import Horse from '@civ-clone/base-terrain-feature-horse/Horse';
import Iron from '@civ-clone/base-terrain-feature-iron/Iron';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import Oil from '@civ-clone/base-terrain-feature-oil/Oil';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import Swamp from '@civ-clone/base-terrain-swamp/Swamp';
import Tundra from '@civ-clone/base-terrain-tundra/Tundra';

/** Where each is found. The scarcest first, as a tile has one deposit and horses suit the most land. */
export const depositSources: DepositSource[] = [
  {
    resource: UraniumResource,
    terrains: [Mountains, Hills, Tundra],
    features: [],
    spacing: 12,
    amount: [2, 4],
  },
  {
    resource: OilResource,
    terrains: [Desert, Swamp, Tundra, Arctic, Glacier],
    features: [Oil],
    spacing: 7,
    amount: [2, 5],
  },
  {
    resource: CoalResource,
    terrains: [Hills, Forest],
    features: [Coal],
    spacing: 7,
    amount: [2, 5],
  },
  {
    resource: IronResource,
    terrains: [Hills, Mountains],
    features: [Iron],
    spacing: 6,
    amount: [1, 4],
  },
  {
    resource: HorsesResource,
    terrains: [Plains, Grassland],
    features: [Horse],
    spacing: 6,
    amount: [1, 4],
  },
];
