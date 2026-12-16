import Game from '@civ-clone/core-game/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { strategicResources } from './Resources';

/** The strategic resources' classes in `game`, so a save can name them. */
export const register = (game: Game): void => {
  game.classes.register(...(strategicResources as never[]));
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
