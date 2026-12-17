import { CampSite } from './CampSite';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Tile from '@civ-clone/core-world/Tile';

/** Lets a Camp go by any of `animals`, a set's own specials. `owner` starts the rule's id. */
export const registerCampSites = (
  game: Game,
  owner: string,
  animals: (typeof TerrainFeature)[]
): void =>
  game.rules.register(
    new CampSite(
      `${owner}:camp-site/animals`,
      new Criterion((tile: Tile): boolean =>
        game.terrainFeatures
          .getByTerrain(tile.terrain())
          .some((feature) =>
            animals.some((Animal) => feature instanceof Animal)
          )
      ),
      new Effect((): boolean => true)
    )
  );

export default registerCampSites;
