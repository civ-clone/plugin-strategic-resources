// What `@civ-clone/strategic-resources` sends with a tile and with the player (`additionalData.ts` there), as the page
//  reads it: none of it where it isn't as it should be, as for another player, who has none.

export type DepositShown = { resource: string; amount: number };
export type Holding = { resource: string; held: number; used: number };

/** The deposit on `tile` the player knows of, or none. */
export const depositOf = (tile: object): DepositShown | null => {
  const deposit = (tile as { deposit?: unknown })
    .deposit as DepositShown | null;

  return typeof deposit === 'object' &&
    deposit !== null &&
    typeof deposit.resource === 'string' &&
    Number.isFinite(deposit.amount)
    ? deposit
    : null;
};

/** What `player` has of `resource`, or nothing to show: one they don't know, or have none of and use none of. */
export const holdingOf = (player: object, resource: string): Holding | null => {
  const resources = (player as { resources?: unknown }).resources as
      | { [resource: string]: { held: number; used: number } }
      | null
      | undefined,
    { held, used } = resources?.[resource] ?? { held: 0, used: 0 };

  return Number.isFinite(held) &&
    Number.isFinite(used) &&
    (held > 0 || used > 0)
    ? { resource, held, used }
    : null;
};
