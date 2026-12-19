import i18next from 'i18next';

i18next.addResources('en', 'addon', {
  'strategic-resources.name': 'Strategic resources',
  'strategic-resources.description':
    'Horses, iron, coal, oil and uranium lie in deposits on the map, each hidden until an advance shows it. Build a Camp, a mine or an Oil Well on a deposit in one of your cities’ areas to supply you: many units and some buildings each use one for as long as they exist. With none free you can’t build more of them, and units you’re short for fight at half strength.',
});

// Each resource's name, its name within a sentence, where it's found, the advance that shows it and what it needs.
const names: {
  [resource: string]: [string, string, string, string, string];
} = {
  HorsesResource: [
    'Horses',
    'horses',
    'plains and grassland',
    'Horseback Riding',
    'a Camp',
  ],
  IronResource: [
    'Iron',
    'iron',
    'hills and mountains',
    'Iron Working',
    'a mine',
  ],
  CoalResource: [
    'Coal',
    'coal',
    'hills and in forest',
    'Steam Engine',
    'a mine',
  ],
  OilResource: [
    'Oil',
    'oil',
    'desert, swamp, tundra and ice',
    'Refining',
    'an Oil Well',
  ],
  UraniumResource: [
    'Uranium',
    'uranium',
    'mountains, hills and tundra',
    'Atomic Theory',
    'a mine',
  ],
};

const HELD = 'strategic-resources.city.hold.waiting-for-resource';

i18next.addResources('en', 'default', {
  'StrategicResources.amount': '{{value, number}}',
  'StrategicResources.of': '/ {{held, number}}',
  'StrategicResources.held': 'Held',
  'StrategicResources.used': 'In use',
  'StrategicResources.free': 'Free',
  'StrategicResources.short': 'Short by',
  'StrategicResources.needs': 'Needs',
  'Civilopedia.name.Camp': 'Camp',
  'Civilopedia.text.Camp':
    'A Camp can be built on horses once you can see them, with Horseback Riding or any other advance that allows something needing horses, and from then on any other animals on land. It gives the tile 1 more food. One on horses supplies you with them; one on other animals supplies nothing. A Camp and irrigation can’t share a tile: building either replaces the other.',
  'Civilopedia.name.OilWell': 'Oil Well',
  'Civilopedia.text.OilWell':
    'An Oil Well can be built on oil, whatever the terrain, once you can see it, with Refining or any other advance that allows something needing oil. It supplies you with the oil and gives the tile 2 more production. It replaces any irrigation, mine or Camp on the tile.',
  ...Object.fromEntries(
    Object.entries(names).flatMap(
      ([resource, [name, inSentence, on, advance, improvement]]) => [
        [`Civilopedia.name.${resource}`, name],
        [`StrategicResources.inSentence.${resource}`, inSentence],
        // What a unit or an improvement that needs it says it requires.
        [
          `Civilopedia.condition.strategic-resources.free/${resource}`,
          `${inSentence} to spare`,
        ],
        [
          `Civilopedia.text.${resource}`,
          `A deposit of ${inSentence} is found on ${on}. It’s hidden until you have ${advance}, or any other advance that allows something needing it; from then its tile gives 1 more production. It supplies ${inSentence} once ${improvement} is on the tile, whatever the terrain, or a city is: a road isn’t enough. Whoever has the deposit in a city’s area, or within its borders where cities have them, holds what’s in it. Each unit or improvement that needs ${inSentence} uses one for as long as it exists: a city can start one only while there’s one free. A player who loses a deposit can be left short, and every unit of theirs that needs ${inSentence} then fights at half strength.`,
        ],
      ]
    )
  ),
  // On the Deals add-on's table. Its name for the resource is `resource`.
  'Deals.kind.ResourceTerm': 'Resources',
  'Deals.name.ResourceTerm': '{{resource}} on loan',
  'Deals.words.ResourceTerm': 'the loan of {{resource}} ({{count}})',
  'Civilopedia.section.strategic-resource': 'Strategic resources',
  'Civilopedia.kind.strategic-resource': 'Strategic resource',
  // A build that's finished, or would be, with none of what it needs free.
  [`City.Build.Held.waiting.${HELD}`]: 'Waiting for a resource',
  [`City.Build.Held.cannot-complete.${HELD}`]: 'Needs a free resource',
  [`City.Build.Held.purchase.${HELD}`]:
    '{{- item}} can’t be completed until you have one free of the resource it needs.',
});

i18next.addResources('en', 'unit', {
  'Action.BuildCamp.name': 'Build a Camp',
  'Action.BuildCamp.icon': 'C',
  'Action.BuildOilWell.name': 'Build an Oil Well',
  'Action.BuildOilWell.icon': 'O',
  'Improvement.Camp.name': 'Camp',
  'Improvement.OilWell.name': 'Oil Well',
});

// Each named where a tile's improvements are: the map's tooltip and the Civilopedia.
i18next.addResources('en', 'world', {
  'Improvement.Camp.name': 'Camp',
  'Improvement.OilWell.name': 'Oil Well',
});

// The parts of the shortage notice, each with its own number.
const resource =
    '$t(StrategicResources.inSentence.{{resource}}, { "ns": "default" })',
  part = (name: string, count: string): string =>
    `$t(StrategicResources.short.${name}, { "count": ${count} })`,
  units = part('units', '{{units}}'),
  buildings = part('buildings', '{{buildings}}'),
  held = part('held', '{{held}}'),
  needs = (count: string): string => part('needs', count);

i18next.addResources('en', 'notification', {
  'StrategicResources.short.title': `Short of ${resource}`,
  'StrategicResources.short.units_one': '{{count, number}} unit',
  'StrategicResources.short.units_other': '{{count, number}} units',
  'StrategicResources.short.buildings_one': '{{count, number}} building',
  'StrategicResources.short.buildings_other': '{{count, number}} buildings',
  'StrategicResources.short.needs_one': `needs ${resource}`,
  'StrategicResources.short.needs_other': `need ${resource}`,
  'StrategicResources.short.held_zero': 'hold none',
  'StrategicResources.short.held_one': 'hold only {{count, number}}',
  'StrategicResources.short.held_other': 'hold only {{count, number}}',
  'StrategicResources.short.body_units': `We have ${units} that ${needs(
    '{{units}}'
  )}, and ${held}. Until we find more, units that need this resource fight at half strength.`,
  'StrategicResources.short.body_buildings': `We have ${buildings} that ${needs(
    '{{buildings}}'
  )}, and ${held}. Until we find more, we can’t build anything else that needs this resource.`,
  'StrategicResources.short.body_both': `We have ${units} and ${buildings} that ${needs(
    '2'
  )}, and ${held}. Until we find more, units that need this resource fight at half strength.`,
});
