import {
  CoalResource,
  HorsesResource,
  IronResource,
  OilResource,
  UraniumResource,
} from '@civ-clone/base-strategic-resources/Resources';
import Advance from '@civ-clone/core-science/Advance';
import AtomicTheory from '@civ-clone/base-science-advance-atomictheory/AtomicTheory';
import HorsebackRiding from '@civ-clone/base-science-advance-horsebackriding/HorsebackRiding';
import IronWorking from '@civ-clone/base-science-advance-ironworking/IronWorking';
import Refining from '@civ-clone/base-science-advance-refining/Refining';
import Resource from '@civ-clone/core-resource/Resource';
import SteamEngine from '@civ-clone/base-science-advance-steamengine/SteamEngine';

/** The advance that shows each resource's deposits. */
export const shownBy: [typeof Resource, typeof Advance][] = [
  [HorsesResource, HorsebackRiding],
  [IronResource, IronWorking],
  [CoalResource, SteamEngine],
  [OilResource, Refining],
  [UraniumResource, AtomicTheory],
];
