# Strategic resources

An add-on for civ-clone, ticked in New Game's Rules section. Some units and city improvements each use one of a
resource for as long as they exist:

| Resource | Shown by      | Civilization and Civilization II                               | Civilization II also                                                  |
| -------- | ------------- | -------------------------------------------------------------- | --------------------------------------------------------------------- |
| Horses   | the start     | Horseman, Chariot, Knight                                      | Crusader, Dragoon, Cavalry                                            |
| Iron     | Iron Working  | Swordman, Cannon                                               |                                                                       |
| Coal     | Steam Engine  | Ironclad, Factory                                              |                                                                       |
| Oil      | Refining      | Tank, Fighter, Bomber, Cruiser, Battleship, Carrier, Submarine | Destroyer, Helicopter, Stealth Fighter, Stealth Bomber, AEGIS Cruiser |
| Uranium  | Atomic Theory | Nuclear, Nuclear Plant                                         |                                                                       |

- A resource is also shown by any advance that allows something needing it, such as Steel in Civilization, which allows
  the Battleship.
- Resources come from deposits, put in the world as it's made, each with an amount. A deposit is its tile owner's where
  the game has territory (Culture), and otherwise the player's whose city has the tile in its area. No mine or road is
  needed, and a deposit changes nothing of what its tile yields.
- A city can't start something with none of its resource free. One finished with none free waits. A computer player's
  city, or one on Auto, builds something else instead.
- A player using more than they hold is short: every unit of theirs that uses that resource fights at half strength.
  City improvements go on working. Barbarians need nothing.
- A unit can't be upgraded to one whose resource isn't free.
- You're told only of deposits of what you know: each is marked on the map, and its tile's tooltip says how much it has.
  The top bar says how much of each resource you have free, and you're told when you become short of one.

## Packages

| Package                                                | What it is                                                                          |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `strategic-resources`                                  | The add-on: its rules, for any rule set.                                            |
| `strategic-resources-civ1`, `strategic-resources-civ2` | What each set's units and city improvements use.                                    |
| `ui-strategic-resources`                               | What the renderer shows of it: deposits on the map, what you have, the Civilopedia. |

The deposits themselves, who holds them and what uses them are
[`core-resource`](https://github.com/civ-clone/core-resource), and the five resources and where each is found are
[`base-strategic-resources`](https://github.com/civ-clone/base-strategic-resources), both on npm.

## Development

`pnpm install --ignore-scripts`, then `npm run build` and `npm test`. `node integration/run.js <web-renderer>` plays it in
each rule set and checks the games. To play one game, with a web-renderer checkout of your
own (the packages are copied into its `node_modules`):

```sh
node integration/build.js <web-renderer> /tmp/play.js
cd <web-renderer>
SR_SET=civ2 SR_SEED=1 SR_TURNS=250 node /tmp/play.js ticked /tmp/game.json
node /tmp/play.js load /tmp/game.json
node /tmp/play.js rules /tmp/game.json
```
