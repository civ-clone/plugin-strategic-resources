import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import {
  CoalResource,
  HorsesResource,
  IronResource,
  OilResource,
  UraniumResource,
} from '@civ-clone/base-strategic-resources/Resources';
import {
  free,
  isShort,
  needOf,
  needsOf,
} from '@civ-clone/core-resource/holdings';
import Advance from '@civ-clone/core-science/Advance';
import AtomicTheory from '@civ-clone/base-science-advance-atomictheory/AtomicTheory';
import { IBuildable as Buildable } from '@civ-clone/core-city-build/Buildable';
import BuildingHeld from '@civ-clone/core-city-build/Rules/BuildingHeld';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Hold from '@civ-clone/core-city-build/Rules/Hold';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import IronWorking from '@civ-clone/base-science-advance-ironworking/IronWorking';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Player from '@civ-clone/core-player/Player';
import Refining from '@civ-clone/base-science-advance-refining/Refining';
import Resource from '@civ-clone/core-resource/Resource';
import { ResourceKnown } from '@civ-clone/core-resource/Rules';
import SteamEngine from '@civ-clone/base-science-advance-steamengine/SteamEngine';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeAllowed from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeAllowed';
import World from '@civ-clone/core-world/World';
import WorldBuilt from '@civ-clone/core-world/Rules/Built';
import Yield from '@civ-clone/core-yield/Yield';
import { createRng } from '@civ-clone/core-random/Rng';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { depositSources } from '@civ-clone/base-strategic-resources/sources';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import naturalWonderOn from '@civ-clone/core-natural-wonder/lib/naturalWonderOn';
import placeDeposits from '@civ-clone/core-resource/place';
import { waitsForResource } from './registerNeeds';

/** The advance that shows each resource's deposits: `null` for one seen from the start. */
export const shownBy: [typeof Resource, typeof Advance | null][] = [
  [HorsesResource, null],
  [IronResource, IronWorking],
  [CoalResource, SteamEngine],
  [OilResource, Refining],
  [UraniumResource, AtomicTheory],
];

/** What's left of a unit's strength while its player is short of what it needs. */
export const SHORT_STRENGTH = 1 / 2;

// Sets the deposits' own random numbers apart from any other use of the game's seed.
const PLACEMENT = 0x5e50;

export const WAITING_FOR_RESOURCE =
  'strategic-resources:city/hold/waiting-for-resource';

/**
 * Strategic resources in `game`: deposits as the world is made, who knows of them, what waits for one, and what being
 *  short does. What needs what is each rule set's (`registerNeeds`).
 */
export const register = (game: Game): void => {
  const halve = (unit: Unit, strength: Yield): void => {
    if (
      !isBarbarian(unit.player()) &&
      isShort(game, unit.player(), unit.constructor as IConstructor)
    ) {
      strength.subtract(
        strength.value() * (1 - SHORT_STRENGTH),
        'ResourceShortage'
      );
    }
  };

  game.rules.register(
    // With random numbers of their own, from the game's seed: the same game has the same deposits, and its starts and
    //  everything after are as they'd be without them.
    new WorldBuilt(
      'strategic-resources:world/built/place-deposits',
      new Low(),
      new Effect((world: World): void =>
        placeDeposits(
          game,
          world,
          depositSources,
          createRng(game.rng.seed() ^ PLACEMENT),
          (tile) => naturalWonderOn(tile, game.terrainFeatures) === null
        )
      )
    ),
    new ResourceKnown(
      'strategic-resources:resource/known/shown-by',
      new Effect((player: Player, ResourceType: typeof Resource): boolean =>
        shownBy.some(
          ([Shown, AdvanceType]) =>
            Shown === ResourceType &&
            (AdvanceType === null ||
              game.playerResearch.getByPlayer(player).completed(AdvanceType))
        )
      )
    ),
    new Hold(
      WAITING_FOR_RESOURCE,
      new Criterion((cityBuild: CityBuild, Item: Buildable): boolean =>
        waitsForResource(game, cityBuild, Item)
      )
    ),
    // Nobody is there to choose again for a computer player's city, or one on Auto: it keeps its shields and builds
    //  something else.
    new BuildingHeld(
      'strategic-resources:city/building-held/choose-again',
      new Criterion(
        (cityBuild: CityBuild, Item: Buildable, held: (string | null)[]) =>
          held.includes(WAITING_FOR_RESOURCE)
      ),
      new Criterion(
        (cityBuild: CityBuild): boolean =>
          cityBuild.auto() || !isHuman(cityBuild.city().player(), game.clients)
      ),
      new Effect((cityBuild: CityBuild): void =>
        cityBuild.cancel('unavailable')
      )
    ),
    // What the unit uses already goes towards what it would use: a Knight may become a Dragoon with no horses free.
    new UpgradeAllowed(
      'strategic-resources:unit/upgrade/needs-resource',
      new Effect(
        (unit: Unit, Target: typeof Unit): boolean =>
          isBarbarian(unit.player()) ||
          needsOf(game, Target as unknown as IConstructor).every(
            ([ResourceType, amount]) => {
              const more =
                amount -
                needOf(game, unit.constructor as IConstructor, ResourceType);

              return (
                more <= 0 || free(game, unit.player(), ResourceType) >= more
              );
            }
          )
      )
    ),
    // After every other bonus (`Low`), so it halves what they come to.
    new Strength(
      'strategic-resources:unit/strength/short-of-resource',
      new Low(),
      new Effect(
        (
          attacker: Unit,
          defender: Unit,
          attack: Attack,
          defence: Defence
        ): void => {
          halve(attacker, attack);
          halve(defender, defence);
        }
      )
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
