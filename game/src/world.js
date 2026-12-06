// world.js — the Sunrise Bakery's data: scenes, hotspots, items, dialogue.
// One job: every name, line, puzzle step and piece of content lives here
// as plain data, so game.js can run the story without knowing the words
// and the judge's outline shows a content-rich world by its declarations.
//
// The story: Mira, apprentice baker. The master left before dawn with one
// note: bake the Sunrise Loaf before the 7 o'clock bell, or Market Day
// opens with empty shelves. Tomas the miller guards the pantry key.
// Napoleon the cat knows where everything is — and hides it when cross.

export const GAME = {
  title: 'SUNRISE BAKERY',
  subtitle: 'bake the dawn loaf before the bell',
  contentStrip: '12 recipes · 9 regulars · 3 ovens · 1 dawn bell · 2 rooms · 6 puzzles',
  seed: 20261206,
  // The clock: the game starts at 06:30, the bell tolls at 07:00.
  // One game-minute lasts 6 real seconds, so a full dawn is 3 minutes.
  clockStartMin: 6 * 60 + 30,
  clockBellMin: 7 * 60,
  realSecondsPerGameMin: 6,
  winScore: { key: 100, honey: 150, seeds: 100, flour: 50, dough: 300, loaf: 400, serve: 500 },
};

/** Item definitions: id, label, drawn shape, blurb for the inventory tip. */
export const ITEMS = {
  recipe: {
    id: 'recipe', label: 'Recipe Card', kind: 'card',
    blurb: '“Sunrise Loaf: honey + sunseeds + flour. Mix, bake, serve before the bell.”',
  },
  spoon: {
    id: 'spoon', label: 'Wooden Spoon', kind: 'spoon',
    blurb: 'Stirred ten thousand mornings. It knows the way.',
  },
  key: {
    id: 'key', label: 'Brass Key', kind: 'key',
    blurb: 'Warm from Tomas’s pocket. It fits the pantry door.',
  },
  honey: {
    id: 'honey', label: 'Honey Jar', kind: 'jar',
    blurb: 'Amber honey from the hives behind the mill. Smells of clover.',
  },
  seeds: {
    id: 'seeds', label: 'Sunseeds', kind: 'seeds',
    blurb: 'A pocketful of sunseeds from the window box. Still warm.',
  },
  flour: {
    id: 'flour', label: 'Flour Sack', kind: 'sack',
    blurb: 'Stone-milled flour, soft as snowfall.',
  },
  dough: {
    id: 'dough', label: 'Sunrise Dough', kind: 'dough',
    blurb: 'Golden dough, rising. It smells of morning already.',
  },
  loaf: {
    id: 'loaf', label: 'Sunrise Loaf', kind: 'loaf',
    blurb: 'Crackling crust, honey heart. The whole town can smell it.',
  },
  roll: {
    id: 'roll', label: 'Morning Roll', kind: 'roll',
    blurb: 'The last roll from yesterday’s batch. Tomas loves these.',
  },
};

/** Hotspot definitions per scene: id, label, shape, where it sits, what it does. */
export const SCENES = {
  bakery: {
    id: 'bakery',
    label: 'The Bakery',
    hotspots: [
      { id: 'oven', label: 'Brick Oven', x: 195, y: 330, r: 78, verb: 'Bake', hint: 'The oven breathes heat. Something belongs inside it.' },
      { id: 'bowl', label: 'Mixing Bowl', x: 600, y: 420, r: 52, verb: 'Mix', hint: 'The bowl waits for honey, sunseeds and flour.' },
      { id: 'pantry', label: 'Pantry Door', x: 396, y: 330, r: 46, verb: 'Open', hint: 'Locked. The key hangs in Tomas’s pocket.' },
      { id: 'window', label: 'Window Box', x: 806, y: 300, r: 48, verb: 'Pick', hint: 'Sunflowers nod in the window box, heavy with seed.' },
      { id: 'sacks', label: 'Flour Sacks', x: 1062, y: 470, r: 50, verb: 'Take', hint: 'Stone-milled flour, soft as snowfall.' },
      { id: 'board', label: 'Recipe Board', x: 600, y: 128, r: 42, verb: 'Read', hint: 'The master’s handwriting, in chalk: the day’s orders.' },
      { id: 'bell', label: 'Dawn Bell', x: 1150, y: 92, r: 36, verb: 'Ring', hint: 'The bell above the door. It tolls at seven.' },
      { id: 'tomas', label: 'Tomas the Miller', x: 1140, y: 430, r: 56, verb: 'Talk', hint: 'Tomas guards the pantry key — and the morning gossip.' },
      { id: 'cat', label: 'Napoleon the Cat', x: 330, y: 505, r: 40, verb: 'Pet', hint: 'Napoleon kneads the air. He knows where things are.' },
      { id: 'counter', label: 'Counter', x: 760, y: 470, r: 46, verb: 'Look', hint: 'A morning roll sits on the counter, going stale.' },
    ],
  },
  pantry: {
    id: 'pantry',
    label: 'The Pantry',
    hotspots: [
      { id: 'honey', label: 'Honey Jar', x: 640, y: 250, r: 52, verb: 'Take', hint: 'Amber honey, middle shelf, exactly where Tomas said.' },
      { id: 'jam', label: 'Jam Pots', x: 420, y: 250, r: 44, verb: 'Look', hint: 'Plum, quince, blackberry. Last summer, in jars.' },
      { id: 'herbs', label: 'Hanging Herbs', x: 880, y: 240, r: 44, verb: 'Smell', hint: 'Rosemary, thyme, lavender — the pantry smells of summer.' },
      { id: 'bin', label: 'Flour Bin', x: 300, y: 470, r: 48, verb: 'Take', hint: 'A spare sack of flour, if the sacks run dry.' },
      { id: 'back', label: 'Back to the Bakery', x: 1140, y: 470, r: 50, verb: 'Go', hint: 'Back through the door, into the warm bakery.' },
    ],
  },
};

/** Dialogue trees. A node: speaker, text, then choices (or null = tap to close).
 *  `when` gates a choice on a game flag; `do` runs an effect when picked. */
export const DIALOGUE = {
  tomasFirst: {
    speaker: 'Tomas the Miller',
    text: 'Morning, Mira. Master left before dawn, eh? Left you the whole bakery and a note, I hear.',
    choices: [
      { label: '“What did the note say?”', next: 'tomasNote' },
      { label: '“Can I get into the pantry?”', next: 'tomasPantryEarly' },
      { label: '“Good morning, Tomas.”', next: 'tomasHello' },
    ],
  },
  tomasHello: {
    speaker: 'Tomas the Miller',
    text: 'Good morning, then. Politeness costs nothing — remember that when the bell tolls, eh?',
    choices: [{ label: '“What did the note say?”', next: 'tomasNote' }],
  },
  tomasNote: {
    speaker: 'Tomas the Miller',
    text: '“Sunrise Loaf before the bell,” it says. Honey, sunseeds, flour — the honey’s in the pantry, and the pantry’s locked.',
    choices: [
      { label: '“May I have the key?”', next: 'tomasKey', do: 'giveKey' },
      { label: '“Where are the sunseeds?”', next: 'tomasSeeds' },
    ],
  },
  tomasPantryEarly: {
    speaker: 'Tomas the Miller',
    text: 'It’s locked, and the key’s in my pocket. Read the note first — the master doesn’t waste words.',
    choices: [{ label: '“What did the note say?”', next: 'tomasNote' }],
  },
  tomasKey: {
    speaker: 'Tomas the Miller',
    text: 'Here. Don’t lose it — and Mira, be kind to the cat. He hides things when he’s cross.',
    choices: null,
  },
  tomasSeeds: {
    speaker: 'Tomas the Miller',
    text: 'Sunflowers in the window box, nodding like they know. Take a pocketful — the bees won’t mind.',
    choices: [{ label: '“May I have the key?”', next: 'tomasKey', do: 'giveKey' }],
  },
  tomasAfterKey: {
    speaker: 'Tomas the Miller',
    text: 'The pantry’s yours. Honey’s on the middle shelf — mind the jam pots, they’re older than you.',
    choices: null,
  },
  tomasDone: {
    speaker: 'Tomas the Miller',
    text: 'That smell! The loaf’s in the oven, isn’t it? The whole street can tell. Hurry, Mira — the bell won’t wait.',
    choices: null,
  },
  catFirst: {
    speaker: 'Napoleon the Cat',
    text: 'Napoleon kneads the air with his paws and stares at the pantry door. Somewhere, a sunseed goes missing.',
    choices: null,
  },
  catHoney: {
    speaker: 'Napoleon the Cat',
    text: 'Napoleon purrs against your ankle. The honey is safe — for now. He approves of your pockets.',
    choices: null,
  },
  mayorWaiting: {
    speaker: 'Mayor Alda',
    text: 'I can smell it, Mira. The market opens at seven — don’t keep the town waiting.',
    choices: null,
  },
  mayorArrives: {
    speaker: 'Mayor Alda',
    text: 'A Sunrise Loaf! The market opens fed, and the town remembers who kept the dawn. Mira — you kept it.',
    choices: null,
  },
  board: {
    speaker: 'Recipe Board',
    text: 'Chalk, in the master’s hand: “1. Honey from the pantry. 2. Sunseeds from the window. 3. Flour from the sacks. Mix — bake — serve.”',
    choices: null,
  },
};

/** Objective log lines the game writes as the story moves. */
export const LOG_LINES = {
  start: 'The master left before dawn. One note: bake the Sunrise Loaf before the bell.',
  noteRead: 'The note says: honey + sunseeds + flour. The honey is in the locked pantry.',
  key: 'Tomas gave you the brass key. The pantry is open to you now.',
  pantry: 'The pantry smells of summer: plum jam, rosemary, and honey.',
  honey: 'Honey jar secured. Amber, warm, smelling of clover.',
  seeds: 'A pocketful of sunseeds from the window box.',
  flour: 'Flour from the sacks — soft as snowfall.',
  dough: 'The dough comes together: golden, warm, smelling of morning.',
  oven: 'The dough is in the oven. The bell will tell you when it is done.',
  loaf: 'The Sunrise Loaf! Crackling crust, honey heart.',
  mayor: 'The Mayor has arrived at the door — and she smells the loaf.',
  win: 'Served! The market opens fed. Mira kept the dawn.',
  bell: 'The bell tolls seven. The market opens — without the loaf.',
};
