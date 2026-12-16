import i18next from 'i18next';

i18next.addResources('en', 'addon', {
  'strategic-resources.name': 'Strategic resources',
  'strategic-resources.description':
    'Horses, iron, coal, oil and uranium lie in deposits on the map, most of them hidden until an advance shows them. A deposit in one of your cities’ areas is yours: many units and some buildings each use one for as long as they exist. With none free you can’t build more of them, and units you’re short for fight at half strength.',
});

// Each resource's name, its name within a sentence, where it's found, and when it can be seen.
const names: {
  [resource: string]: [string, string, string, string];
} = {
  HorsesResource: [
    'Horses',
    'horses',
    'plains and grassland',
    'can be seen from the start',
  ],
  IronResource: [
    'Iron',
    'iron',
    'hills and mountains',
    'can be seen with Iron Working',
  ],
  CoalResource: [
    'Coal',
    'coal',
    'hills and in forest',
    'can be seen with Steam Engine',
  ],
  OilResource: [
    'Oil',
    'oil',
    'desert, swamp, tundra and ice',
    'can be seen with Refining',
  ],
  UraniumResource: [
    'Uranium',
    'uranium',
    'mountains, hills and tundra',
    'can be seen with Atomic Theory',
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
  ...Object.fromEntries(
    Object.entries(names).flatMap(
      ([resource, [name, inSentence, on, seen]]) => [
        [`Civilopedia.name.${resource}`, name],
        [`StrategicResources.inSentence.${resource}`, inSentence],
        // What a unit or an improvement that needs it says it requires.
        [
          `Civilopedia.condition.strategic-resources.free/${resource}`,
          `${inSentence} to spare`,
        ],
        [
          `Civilopedia.text.${resource}`,
          `A deposit of ${inSentence} is found on ${on}, and ${seen}, or with any advance that allows something that needs it. Whoever has the deposit in a city’s area, or within its borders where cities have them, holds what’s in it. Each unit or improvement that needs ${inSentence} uses one for as long as it exists: a city can start one only while there’s one free. A player who loses a deposit can be left short, and every unit of theirs that needs ${inSentence} then fights at half strength.`,
        ],
      ]
    )
  ),
  'Civilopedia.section.strategic-resource': 'Strategic resources',
  'Civilopedia.kind.strategic-resource': 'Strategic resource',
  // A build that's finished, or would be, with none of what it needs free.
  [`City.Build.Held.waiting.${HELD}`]: 'Waiting for a resource',
  [`City.Build.Held.cannot-complete.${HELD}`]: 'Needs a free resource',
  [`City.Build.Held.purchase.${HELD}`]:
    '{{- item}} can’t be completed until you have one free of the resource it needs.',
});

i18next.addResources('en', 'notification', {
  'StrategicResources.short.title':
    'Short of $t(StrategicResources.inSentence.{{resource}}, { "ns": "default" })',
  'StrategicResources.short.body':
    'We have {{used, number}} in use that need $t(StrategicResources.inSentence.{{resource}}, { "ns": "default" }), and hold only {{held, number}}. Until we find more, any units that need it fight at half strength.',
});
