/// <reference path="./images.d.ts" />
import {
  SIZE,
  VERSION,
  depositSpecials,
  depositSprite,
  drawIcon,
  drawResource,
  pictures,
  spriteOf,
} from './icons';
import { depositOf, holdingOf } from './resourceData';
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
import { tileMarks } from '@civ-clone/ui-client/lib/tileMarks';
import tooltip from '@civ-clone/ui-component-tooltip/Tooltip';

/** The resources there are icons for, in the order they come into use. */
const resources = Object.keys(pictures);

/** A resource's name, by its class name. */
export const resourceName = (resource: string): string =>
  t(`Civilopedia.name.${resource}`, { defaultValue: resource });

// The packs whose art the icons are drawn for: every one, as they're drawn in code.
const packs = ['civ1-pixelart', 'hex-pixelart', 'iso-pixelart', 'civ1'];

// A deposit's picture over its whole tile in Civilization's and Civilization II's imported sets, as their specials are,
//  drawn to lie among the player's own (`tools/drawCiv1.js`, `tools/drawCiv2.js`).
const art: { [pack: string]: { [resource: string]: string } } = {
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

// How a deposit of each is marked on the map: one look a resource, so the 3D map draws each once. A badge, or in a set
//  with its picture (`art`), that.
const looks: { [resource: string]: TileMarkLook } = Object.fromEntries(
  resources.map((resource) => [
    resource,
    {
      id: `${spriteOf(resource)}-${VERSION}`,
      draw: (context) => drawResource(context, resource),
      sprite: {
        name: depositSprite(resource),
        insteadOf: depositSpecials[resource] ?? [],
      },
    },
  ])
);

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
 *  - a deposit the player knows of is marked on both maps with its resource's badge, in the tile's lower left, or with
 *    its picture over the tile on the 2D map in Civilization's and Civilization II's imported sets (beside a
 *    hut or another special it stays a badge), and named in the tile's tooltip with how much it has ("Iron: 3");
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

      return deposit === null ? null : looks[deposit.resource] ?? null;
    },
  });

  scope.register(squareTooltipRows, 'strategic-resources', {
    order: 5,
    rows: (tile) => {
      const deposit = depositOf(tile);

      return deposit === null
        ? []
        : [
            [
              resourceName(deposit.resource),
              t('StrategicResources.amount', { value: deposit.amount }),
            ],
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

  Object.entries(art).forEach(([pack, pictures]) =>
    scope.register(pluginArt, `strategic-resources-${pack}`, {
      packs: [pack],
      sprites: Object.fromEntries(
        Object.entries(pictures).map(([resource, picture]) => [
          depositSprite(resource),
          picture,
        ])
      ),
    })
  );
};
