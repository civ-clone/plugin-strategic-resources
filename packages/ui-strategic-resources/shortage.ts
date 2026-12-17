/**
 * What the notice of a shortage is given. `context` picks its wording by what uses the resource, as units, buildings or
 *  both may.
 */
export const shortage = (
  resource: string,
  held: number,
  { units, buildings }: { units: number; buildings: number }
) => ({
  resource,
  held,
  units,
  buildings,
  context: buildings === 0 ? 'units' : units === 0 ? 'buildings' : 'both',
});
