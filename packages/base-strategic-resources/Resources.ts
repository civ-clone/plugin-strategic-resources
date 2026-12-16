import Resource from '@civ-clone/core-resource/Resource';

export class HorsesResource extends Resource {}
export class IronResource extends Resource {}
export class CoalResource extends Resource {}
export class OilResource extends Resource {}
export class UraniumResource extends Resource {}

/** In the order they come into use. */
export const strategicResources: (typeof Resource)[] = [
  HorsesResource,
  IronResource,
  CoalResource,
  OilResource,
  UraniumResource,
];
