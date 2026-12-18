// The original Tidebound card pool. Every card: cost, power, suit, ability.
// [name, suit, cost, power, ability|null, flavour]
export const CARD_POOL = [
  // Tide — beats Ember
  ['Harbor Sprite',    'tide', 1, 2, 'surge',  'She knows every shortcut home.'],
  ['Moonlit Skiff',    'tide', 1, 3, null,     'It sails where the moon points.'],
  ['Breakwater',       'tide', 2, 4, 'anchor', 'The harbour holds its breath.'],
  ['Riptide Dancer',   'tide', 2, 5, 'squall', 'One step out, none back.'],
  ["Leviathan's Bell", 'tide', 3, 6, null,     'Ring it only in deep water.'],
  ['Drowned King',     'tide', 4, 8, 'mend',   'His crown still counts the tides.'],
  // Ember — beats Stone
  ['Cinder Imp',       'ember', 1, 3, null,     'Small fire, big opinions.'],
  ['Lantern Fox',      'ember', 1, 2, 'surge',  'It carries light for lost sailors.'],
  ['Forge Hound',      'ember', 2, 5, null,     'It fetches sparks, not sticks.'],
  ['Ashfall Witch',    'ember', 2, 4, 'squall', 'She reads tomorrow in the ash.'],
  ['Ember Galleon',    'ember', 3, 7, null,     'Its sails never quite burn.'],
  ['Phoenix Herald',   'ember', 4, 8, 'mend',   'Good news arrives on fire.'],
  // Stone — beats Tide
  ['Pebble Guard',     'stone', 1, 3, 'anchor', 'Loyal to the last grain.'],
  ['Reef Turtle',      'stone', 1, 4, null,     'An island that chose to swim.'],
  ['Granite Monk',     'stone', 2, 5, 'anchor', 'Stillness, practised daily.'],
  ['Cliff Archer',     'stone', 2, 4, 'squall', 'The wind does half the work.'],
  ['Bastion Golem',    'stone', 3, 7, 'anchor', 'Built from a lighthouse wall.'],
  ['Mountain Oracle',  'stone', 4, 9, null,     'She answers in avalanches.'],
  // Star — wild, raw power
  ['Starling',         'star', 1, 3, null,     'A constellation with wings.'],
  ['Comet Rider',      'star', 2, 6, null,     'Late, but spectacularly so.'],
  ['Eclipse Sage',     'star', 3, 7, 'surge',  'He studies the dark between stars.'],
  ['Nova Leviathan',   'star', 5, 11, null,    'Older than the sea it swims.'],
];

let nextUid = 1;
export function makeCard(defIndex) {
  const [name, suit, cost, power, ability, flavour] = CARD_POOL[defIndex];
  return {
    uid: nextUid++, def: defIndex, name, suit, cost, power, ability, flavour,
    debuff: 0, bornAt: 0, flip: 1,
  };
}

export function cardByName(name) {
  const i = CARD_POOL.findIndex((c) => c[0] === name);
  if (i < 0) throw new Error('unknown card ' + name);
  return makeCard(i);
}

// Deck recipe: cheap cards in pairs so round 1 always has a play, heavies single.
const RECIPE = [
  0, 0, 1, 1, 2, 3, 4, 5,       // tide
  6, 6, 7, 7, 8, 9, 10, 11,     // ember
  12, 12, 13, 13, 14, 15, 16, 17, // stone
  18, 18, 19, 20, 21,           // star
];

export function buildDeck(rng, { heavy = false } = {}) {
  const recipe = heavy ? [...RECIPE, 5, 11, 17, 21] : [...RECIPE];
  const deck = recipe.map((i) => makeCard(i));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
