# Strategic resources

An add-on for civ-clone, ticked in New Game's Rules section. Some units and city improvements each use one of a
resource for as long as they exist:

| Resource | Shown by         | Civilization and Civilization II                               | Civilization II also                                                  |
| -------- | ---------------- | -------------------------------------------------------------- | --------------------------------------------------------------------- |
| Horses   | Horseback Riding | Horseman, Chariot, Knight                                      | Crusader, Dragoon, Cavalry                                            |
| Iron     | Iron Working     | Swordman, Cannon                                               |                                                                       |
| Coal     | Steam Engine     | Ironclad, Factory                                              |                                                                       |
| Oil      | Refining         | Tank, Fighter, Bomber, Cruiser, Battleship, Carrier, Submarine | Destroyer, Helicopter, Stealth Fighter, Stealth Bomber, AEGIS Cruiser |
| Uranium  | Atomic Theory    | Nuclear, Nuclear Plant                                         |                                                                       |

- A resource is also shown by any advance that allows something needing it, such as Steel in Civilization, which allows
  the Battleship.
- Until it's shown, a resource is hidden, its tile as it'd be without one. In a game with the add-on the sets' own
  Horse, Coal, Oil and Iron make way for deposits: each becomes one, but for those too near another, which are plain
  land.
- Resources come from deposits, put in the world as it's made, each with an amount. A deposit is its tile owner's where
  the game has territory (Culture), and otherwise the player's whose city has the tile in its area.
- A deposit gives its tile +1 production once it's shown, but supplies nothing until its improvement is on the tile. A
  road isn't enough. A city on the tile is.

| Improvement | Built on                                                              | Supplies            | Adds          | Turns |
| ----------- | --------------------------------------------------------------------- | ------------------- | ------------- | ----- |
| Camp        | horses, and the set's other animals on land once horses are shown     | horses              | +1 food       | 3     |
| Mine        | iron, coal or uranium on any terrain, besides where the set allows it | iron, coal, uranium | +1 production | 10    |
| Oil Well    | oil on any terrain                                                    | oil                 | +2 production | 10    |

- The other animals are Game and Seal in Civilization, and Buffalo, Furs, Game, Ivory and Pheasant in Civilization II.
- Where the rule set allows a mine itself, it takes as long and adds as much as the set says. Where it doesn't, a mine
  takes longer than 10 turns on the few Civilization II terrains that say so (Plains, Swamp and Jungle: 15).
- A Camp, an Oil Well, a mine and irrigation each take the place of another on the same tile. A Camp or an Oil Well can
  be pillaged, and goes when a city is founded on its tile.
- Automated workers and computer players build all three, and leave a tile with a resource for its improvement.
  They don't put a Camp that supplies nothing where something is built already, nor work a rival's deposit.
  With territory, a computer player's workers also go to deposits inside its borders that no city has in its area.
- A Camp is Shift+C and an Oil Well Shift+O.
- A city can't start something with none of its resource free. One finished with none free waits. A computer player's
  city, or one on Auto, builds something else instead.
- A player using more than they hold is short: every unit of theirs that uses that resource fights at half strength.
  City improvements go on working. Barbarians need nothing.
- A unit can't be upgraded to one whose resource isn't free.
- You're told only of deposits of what you know: each has its picture on the map, and its tile's tooltip says how much it
  has, and which improvement it still needs. V, or Options, shows an icon on each as well, to find them all by.
  The top bar says how much of each resource you have free, and you're told when you become short of one.

With agreements ([`core-agreement`](https://github.com/civ-clone/core-agreement), which the Deals add-on brings), players can
lend each other resources:

- A player can lend what their own deposits supply, less what they use and lend already. What they borrow can't be lent
  on.
- On the Deals add-on's table, a player with an embassy can ask for what the other could spare. Without one they can ask
  for any resource they know of, and may be refused.
- Computer players lend to each other, and pay gold each turn for what they borrow. They want more for the last they have.
- What's borrowed counts from the moment it's agreed, even for a player who doesn't know the resource. It shows them no
  deposits.
- It goes back after as many of the lender's turns as agreements run for, 30 unless the rule set says otherwise.
- It goes back sooner if the lender loses a deposit and is left short, or no longer covers what they lend: the newest loan ends first, and nobody is
  blamed. It also does if the two go to war, if either is defeated or breaks the agreement off, or if anything else on the
  same agreement isn't given.

## Packages

| Package                                                | What it is                                                                          |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `strategic-resources`                                  | The add-on: its rules, for any rule set.                                            |
| `strategic-resources-civ1`, `strategic-resources-civ2` | What each set's units and city improvements use.                                    |
| `strategic-resources-deals`                            | Lending a resource in a deal, in a game that also has agreements.                   |
| `strategic-resources-table`                            | What a player may ask to be lent on the Deals add-on's table.                       |
| `ui-strategic-resources`                               | What the renderer shows of it: deposits on the map, what you have, the Civilopedia. |

The deposits themselves, who holds them and what uses them are
[`core-resource`](https://github.com/civ-clone/core-resource), and the five resources and where each is found are
[`base-strategic-resources`](https://github.com/civ-clone/base-strategic-resources), both on npm. So are the term by which
one is lent and the rules of lending it,
[`base-deal-term-resource`](https://github.com/civ-clone/base-deal-term-resource).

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
