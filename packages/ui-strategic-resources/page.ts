/// <reference path="./images.d.ts" />
import {
  SIZE,
  VERSION,
  depositSpecials,
  depositSprite,
  depositSprites,
  minedSprite,
  drawIcon,
  drawResource,
  pictures,
  spriteOf,
} from './icons';
import { depositOf, holdingOf, stillNeeds } from './resourceData';
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import type { Player } from '@civ-clone/ui-protocol/types';
import { TileMarkLook } from '@civ-clone/ui-client/lib/tileMarkLook';
import civilopediaKinds from '@civ-clone/ui-reports/components/lib/civilopediaKinds';
import { playerStats } from '@civ-clone/ui-hud/components/PlayerDetails';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import { squareTooltipRows } from '@civ-clone/ui-hud/components/Map/squareTooltipRows';
import statPill from '@civ-clone/ui-component-stat-pill/StatPill';
import { t } from 'i18next';
import civ1Coal from './art/civ1/coal.png';
import civ1Horses from './art/civ1/horses.png';
import civ1Iron from './art/civ1/iron.png';
import civ1Oil from './art/civ1/oil.png';
import civ1Uranium from './art/civ1/uranium.png';
import civ2Coal from './art/civ2/coal.png';
import civ2Horses from './art/civ2/horses.png';
import civ2Iron from './art/civ2/iron.png';
import civ2Oil from './art/civ2/oil.png';
import civ2Uranium from './art/civ2/uranium.png';
import civ1CoalMined from './art/civ1/coalmined.png';
import civ1IronMined from './art/civ1/ironmined.png';
import civ1UraniumMined from './art/civ1/uraniummined.png';
import civ2CoalMined from './art/civ2/coalmined.png';
import civ2IronMined from './art/civ2/ironmined.png';
import civ2UraniumMined from './art/civ2/uraniummined.png';
import squareOil from './art/oil.png';
import squareUranium from './art/uranium.png';
import hexOil from './art/hex/oil.png';
import hexUranium from './art/hex/uranium.png';
import isoOil from './art/iso/oil.png';
import isoUranium from './art/iso/uranium.png';
import squareCamp from './art/camp.png';
import squareOilWell from './art/oilwell.png';
import hexCamp from './art/hex/camp.png';
import hexOilWell from './art/hex/oilwell.png';
import isoCamp from './art/iso/camp.png';
import isoOilWell from './art/iso/oilwell.png';
import civ1Camp from './art/civ1/camp.png';
import civ1OilWell from './art/civ1/oilwell.png';
import civ2Camp from './art/civ2/camp.png';
import civ2OilWell from './art/civ2/oilwell.png';
import { tileMarks } from '@civ-clone/ui-client/lib/tileMarks';
import {
  improvementIcon,
  unitActionIcons,
} from '@civ-clone/ui-assets/lib/unitActionIcon';
import { improvementLooks } from '@civ-clone/ui-map/lib/improvementLooks';
import { unitActionKeys } from '@civ-clone/ui-client/lib/unitActionKeys';
import tooltip from '@civ-clone/ui-component-tooltip/Tooltip';

/** The resources there are icons for, in the order they come into use. */
const resources = Object.keys(pictures);

/** A resource's name, by its class name. */
export const resourceName = (resource: string): string =>
  t(`Civilopedia.name.${resource}`, { defaultValue: resource });

// The packs whose art the icons are drawn for: every one, as they're drawn in code.
const packs = ['civ1-pixelart', 'hex-pixelart', 'iso-pixelart', 'civ1'];

// A deposit's picture over its whole tile, as the pack's specials are: every one in Civilization's and Civilization II's
//  imported sets, drawn to lie among the player's own (`tools/drawCiv1.js`, `tools/drawCiv2.js`), and in the pixel-art
//  packs the two drawn as no special of theirs (`tools/drawDeposits.js`, `depositSprites`).
const art: { [pack: string]: { [resource: string]: string } } = {
  'civ1-pixelart': {
    OilResource: squareOil,
    UraniumResource: squareUranium,
  },
  'hex-pixelart': {
    OilResource: hexOil,
    UraniumResource: hexUranium,
  },
  'iso-pixelart': {
    OilResource: isoOil,
    UraniumResource: isoUranium,
  },
  civ1: {
    CoalResource: civ1Coal,
    HorsesResource: civ1Horses,
    IronResource: civ1Iron,
    OilResource: civ1Oil,
    UraniumResource: civ1Uranium,
  },
  civ2: {
    CoalResource: civ2Coal,
    HorsesResource: civ2Horses,
    IronResource: civ2Iron,
    OilResource: civ2Oil,
    UraniumResource: civ2Uranium,
  },
};

// The ones a mine supplies, with a mine on them, where the picture would cover the pack's own. In the pixel-art packs it
//  covers only a corner of it, as their specials do.
const minedArt: { [pack: string]: { [resource: string]: string } } = {
  civ1: {
    CoalResource: civ1CoalMined,
    IronResource: civ1IronMined,
    UraniumResource: civ1UraniumMined,
  },
  civ2: {
    CoalResource: civ2CoalMined,
    IronResource: civ2IronMined,
    UraniumResource: civ2UraniumMined,
  },
};

// The Camp and the Oil Well, a tile each, by the pack: drawn over the tile's land and what lies on it, as the pack's
//  mine is (`tools/drawImprovements.js`, and `drawCiv1.js` and `drawCiv2.js` for the imported sets).
const improvementArt: { [pack: string]: { [sprite: string]: string } } = {
  'civ1-pixelart': {
    'improvements/camp': squareCamp,
    'improvements/oilwell': squareOilWell,
  },
  'hex-pixelart': {
    'improvements/camp': hexCamp,
    'improvements/oilwell': hexOilWell,
  },
  'iso-pixelart': {
    'improvements/camp': isoCamp,
    'improvements/oilwell': isoOilWell,
  },
  civ1: {
    'improvements/camp': civ1Camp,
    'improvements/oilwell': civ1OilWell,
  },
  civ2: {
    'improvements/camp': civ2Camp,
    'improvements/oilwell': civ2OilWell,
  },
};

// The special each deposit is drawn as on the 3D map, as the game tells the map of none of them: not oil's own, whose
//  model is a derrick, which comes with an Oil Well.
const modelOf: { [resource: string]: string } = {
  CoalResource: 'Coal',
  HorsesResource: 'Horse',
  IronResource: 'Iron',
  OilResource: 'OilSeep',
  UraniumResource: 'Uranium',
};

// How a deposit of each is marked on the map: one look a resource, so the 3D map draws each once. Its picture over the
//  tile, with a mine on it once there's one there where it needs one (`minedArt`); and its badge, where there's no room
//  for the picture, or while the player has the icons shown (`v`).
const looksWith = (
  spritesFor: (resource: string) => string[]
): { [resource: string]: TileMarkLook } =>
  Object.fromEntries(
    resources.map((resource) => [
      resource,
      {
        id: `${spriteOf(resource)}-${VERSION}`,
        draw: (context) => drawResource(context, resource),
        sprite: {
          name: spritesFor(resource),
          insteadOf: depositSpecials[resource] ?? [],
        },
        ...(modelOf[resource] === undefined
          ? {}
          : { special: modelOf[resource] }),
      },
    ])
  );

const looks = looksWith(depositSprites),
  minedLooks = looksWith((resource) => [
    minedSprite(resource),
    ...depositSprites(resource),
  ]);

const isMined = ({ improvements }: { improvements?: { _: string }[] }) =>
  (improvements ?? []).some(({ _ }) => _ === 'Mine');

const icon = (resource: string): HTMLElement => {
  const element = document.createElement('span'),
    canvas = drawIcon(resource);

  element.className = 'yield-icon';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.imageRendering = 'pixelated';
  element.style.width = `${SIZE}px`;
  element.style.height = `${SIZE}px`;
  element.append(canvas);

  return element;
};

/**
 * What the player has of `resource`, as a pill in the top bar: how much is free, of how much they hold, in the
 *  theme's bad-news colour while more is in use than that. Its tooltip says what is held, in use and free. None while
 *  they've none and use none.
 */
export const resourcePill = (
  player: Player,
  resource: string
): HTMLElement | null => {
  const holding = holdingOf(player, resource);

  if (holding === null) {
    return null;
  }

  const { held, used } = holding,
    number = (value: number): string =>
      t('StrategicResources.amount', { value }),
    pill = statPill({
      className: 'strategic-resource',
      label: resourceName(resource),
      value: number(held - used),
      detail: t('StrategicResources.of', { held }),
      tone: used > held ? 'negative' : null,
      before: [icon(resource)],
    });

  return tooltip(
    pill,
    () => ({
      title: resourceName(resource),
      rows: [
        [t('StrategicResources.held'), number(held)],
        [t('StrategicResources.used'), number(used)],
      ],
      total: [
        t(used > held ? 'StrategicResources.short' : 'StrategicResources.free'),
        number(Math.abs(held - used)),
      ],
    }),
    { key: `strategic-resource-${resource}` }
  );
};

/**
 * Strategic resources' page part, in a game that has the add-on:
 *  - a deposit the player knows of has its picture on its tile on both maps, and its resource's badge in the tile's
 *    lower left while the player has the icons shown, or beside a hut or another special, which the picture would cover;
 *    and it's named in the tile's tooltip with how much it has ("Iron: 3");
 *    Until its improvement is there, the tooltip says which that is ("Needs: Mine");
 *  - a Camp and an Oil Well have their sprites in every pack, their shapes on the 3D map, and their orders' pictures and
 *    keys, C and O;
 *  - the top bar shows what they have of each resource, after the treasury;
 *  - each resource has a page in the Civilopedia, and its icon, drawn in code, in every pack.
 * A player is sent no deposit of a resource they don't know, so there's none here to hide.
 * Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  scope.register(tileMarks, 'strategic-resources', {
    order: 10,
    mark: (tile) => {
      const deposit = depositOf(tile);

      return deposit === null
        ? null
        : (isMined(tile) && deposit.resource in minedArt.civ1
            ? minedLooks
            : looks)[deposit.resource] ?? null;
    },
  });

  scope.register(squareTooltipRows, 'strategic-resources', {
    order: 5,
    rows: (tile) => {
      const deposit = depositOf(tile),
        needs = stillNeeds(tile);

      return deposit === null
        ? []
        : [
            [
              resourceName(deposit.resource),
              t('StrategicResources.amount', { value: deposit.amount }),
            ],
            ...(needs === null
              ? []
              : [
                  [
                    t('StrategicResources.needs'),
                    t(`Improvement.${needs}.name`, { ns: 'world' }),
                  ] as [string, string],
                ]),
          ];
    },
  });

  resources.forEach((resource, index) =>
    scope.register(playerStats, `strategic-resource-${resource}`, {
      order: 41 + index / 10,
      pill: ({ player }) => resourcePill(player, resource),
    })
  );

  scope.register(civilopediaKinds, 'strategic-resource', {
    order: 85,
    name: resourceName,
  });

  scope.register(pluginArt, 'strategic-resources', {
    packs,
    sprites: Object.fromEntries(
      resources.map((resource) => [
        spriteOf(resource),
        () => Promise.resolve(drawIcon(resource)),
      ])
    ),
  });

  // Each in the workers' orders, with a key of its own and its improvement's picture.
  scope.register(unitActionKeys, 'BuildCamp', { key: 'C' });
  scope.register(unitActionKeys, 'BuildOilWell', { key: 'O' });
  scope.register(
    unitActionIcons,
    'BuildCamp',
    improvementIcon('improvements/camp')
  );
  scope.register(
    unitActionIcons,
    'BuildOilWell',
    improvementIcon('improvements/oilwell')
  );

  scope.register(improvementLooks, 'Camp', {
    like: 'Camp',
    scale: 1.5,
    takes: true,
  });
  scope.register(improvementLooks, 'OilWell', {
    like: 'Derrick',
    scale: 1.3,
    takes: true,
  });

  Object.entries(improvementArt).forEach(([pack, sprites]) =>
    scope.register(pluginArt, `strategic-resources-improvements-${pack}`, {
      packs: [pack],
      sprites,
    })
  );

  Object.entries(art).forEach(([pack, pictures]) =>
    scope.register(pluginArt, `strategic-resources-${pack}`, {
      packs: [pack],
      sprites: Object.fromEntries([
        ...Object.entries(pictures).map(([resource, picture]) => [
          depositSprite(resource),
          picture,
        ]),
        ...Object.entries(minedArt[pack] ?? {}).map(([resource, picture]) => [
          minedSprite(resource),
          picture,
        ]),
      ]),
    })
  );
};
