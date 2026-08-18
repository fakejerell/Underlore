// data.js — the static lore: monsters, items, floor names, chronicler lines.

export const TILE = {
  WALL: 0,
  FLOOR: 1,
  DOOR: 2,
  STAIRS_DOWN: 3,
  STAIRS_UP: 4,
  FOUNTAIN: 5,
  ALTAR: 6,
};

export const TILE_GLYPH = {
  0: '#',
  1: '.',
  2: '+',
  3: '>',
  4: '<',
  5: '{',
  6: '_',
};

export const FLOORS = [
  { depth: 1, name: 'The Sunken Narthex',   desc: 'A flooded chapel where the light died mid-hymn.' },
  { depth: 2, name: 'Hall of Hushed Names', desc: 'Corridors papered over with catalogued obituaries.' },
  { depth: 3, name: 'The Whisper Vault',    desc: 'Where the dungeon keeps the words it has stolen.' },
  { depth: 4, name: 'Cyst of the Copyists', desc: 'Chambers of scribes endlessly re-inking old worlds.' },
  { depth: 5, name: 'The First Page',       desc: 'The floor beneath all floors. The story begins here.' },
];

export const PLAYER_START = {
  hp: 20, maxHp: 20, atk: 1, def: 0, sight: 6,
};

// Monsters scale with depth. ap = action points per turn (speed).
export const MONSTERS = {
  mite:      { id: 'mite',      glyph: 'm', name: 'ink mite',        hp: 4,  atk: 2, def: 0, ap: 1, xp: 2,  minDepth: 1, maxDepth: 2 },
  wisp:      { id: 'wisp',      glyph: 'w', name: 'gloss wisp',      hp: 6,  atk: 2, def: 1, ap: 1, xp: 3,  minDepth: 1, maxDepth: 3 },
  hound:     { id: 'hound',     glyph: 'h', name: 'lemma hound',     hp: 8,  atk: 3, def: 1, ap: 1, xp: 5,  minDepth: 2, maxDepth: 3 },
  mimic:     { id: 'mimic',     glyph: 'M', name: 'mimic',           hp: 12, atk: 3, def: 1, ap: 1, xp: 8,  minDepth: 2, maxDepth: 5 },
  knight:    { id: 'knight',    glyph: 'k', name: 'palimpsest knight', hp: 15, atk: 4, def: 2, ap: 1, xp: 10, minDepth: 3, maxDepth: 4 },
  reaper:    { id: 'reaper',    glyph: 'r', name: 'redaction reaper', hp: 18, atk: 5, def: 2, ap: 1, xp: 14, minDepth: 3, status: 'feared', maxDepth: 5 },
  wyrm:      { re: true, id: 'wyrm', glyph: 'W', name: 'errata wyrm', hp: 30, atk: 6, def: 3, ap: 1, xp: 25, minDepth: 4, maxDepth: 5 },
};

export const BOSS = {
  id: 'loric', glyph: 'L', name: 'Loric the First Librarian',
  hp: 40, atk: 6, def: 3, ap: 1, xp: 100,
  taunts: [
    'You arr a thief of stories.',
    'I have redacted better heroes than you.',
    'The First Word was never yours to take.',
    'Every floor you walked, I wrote first.',
  ],
};

export const ITEMS = {
  // potions
  vial:     { id: 'vial',     kind: 'potion', glyph: '!', name: 'minor vial',        desc: 'Restores 8 HP. Tastes of copper and libraries.', heal: 8 },
  draught:  { id: 'draught',  kind: 'potion', glyph: '!', name: 'scholar\u2019s draught', desc: 'Restores 16 HP.', heal: 16 },
  elixir:   { id: 'elixir',   kind: 'potion', glyph: '!', name: 'red-line elixir',   desc: 'Restores full HP.', heal: 999 },
  // weapons (atk)
  stylus:   { id: 'stylus',   kind: 'weapon', glyph: ')', name: 'bone stylus',       desc: '+2 ATK. A pen that outlived its hand.', atk: 2 },
  razors:   { id: 'razors',   kind: 'weapon', glyph: ')', name: 'margin razors',     desc: '+3 ATK. Edges honed on other books.', atk: 3 },
  pen:      { id: 'pen',      kind: 'weapon', glyph: ')', name: 'the glib pen',      desc: '+4 ATK. It flatters whoever holds it.', atk: 4 },
  // armor (def)
  rags:     { id: 'rags',     kind: 'armor',  glyph: '[', name: 'gloss rags',        desc: '+1 DEF. Definitions stitched from indices.', def: 1 },
  vest:     { id: 'vest',     kind: 'armor',  glyph: '[', name: 'binder\u2019s vest', desc: '+2 DEF.', def: 2 },
  aegis:    { id: 'aegis',    kind: 'armor',  glyph: '[', name: 'frontispiece aegis', desc: '+3 DEF.', def: 3 },
  // scrolls (one-shot, risky)
  scroll_of_slaying: { id: 'scroll_of_slaying', kind: 'scroll', glyph: '?', name: 'scroll of slaying',
    desc: 'Tears the nearest living thing apart. Or you, if the ink refuses.', target: 'nearest', dmg: 999 },
  scroll_of_blink:   { id: 'scroll_of_blink',   kind: 'scroll', glyph: '?', name: 'scroll of blinking',
    desc: 'Teleports you to a random open tile. The page turns; you go with it.', target: 'self', dmg: 0 },
  // treasure / win item
  coin:     { id: 'coin',     kind: 'treasure', glyph: '$', name: 'gilded sigil',    desc: 'Currency of the dead literati.', value: 10 },
  word:     { id: 'word',     kind: 'artifact', glyph: '*', name: 'the First Word',
    desc: 'The word before all words. Take it and climb.', },
};

// What can spawn on which depth (weighted by array repetition).
export function monsterPoolFor(depth) {
  return Object.values(MONSTERS).filter(m => depth >= m.minDepth && depth <= m.maxDepth);
}

export function itemPoolFor(depth) {
  const pool = [];
  const potions = depth <= 2 ? ['vial', 'vial', 'vial', 'draught'] : ['vial', 'draught', 'draught', 'elixir'];
  pool.push(...potions);
  if (depth >= 2) pool.push('stylus', 'razors');
  if (depth >= 3) pool.push('rags', 'vest', 'scroll_of_slaying', 'scroll_of_blink');
  if (depth >= 4) pool.push('pen', 'aegis');
  pool.push('coin', 'coin');
  return pool;
}

// The echo chronicler — deterministic fallback when no LLM is configured.
// Triggers keyed by event type; lines chosen by folding the seed.
export const ECHO_LINES = {
  welcome: [
    'The dark takes your name at the door. Descend anyway.',
    'Five floors between you and the First Word. The stairwell exhales.',
    'You arrive uninvited. The dungeon files you under "interruption".',
  ],
  descend: [
    'The stair swallows you. Floor {{depth}}: {{floorName}}.',
    'You go lower. {{floorName}} does not welcome you; it tolerates you.',
    'Another page turns. {{floorName}}. The ink is wet here.',
  ],
  attack: [
    'You strike the {{target}} — {{dmg}} harm.',
    'Your edge finds the {{target}} for {{dmg}}.',
    'Steel, briefly. The {{target}} reels {{dmg}} points poorer.',
  ],
  kill: [
    'The {{target}} comes apart into loose letters.',
    '{{target}}: stricken from the record.',
    'The {{target}} is redacted. The corridor is yours.',
    'You unwrite the {{target}}.',
  ],
  monster_hit: [
    'The {{target}} scores a line across you — {{dmg}}.',
    'It lands. {{dmg}} off your story.',
    'The {{target}} edits you down by {{dmg}}.',
  ],
  monster_slain: [
    'The record closes on you like a book.',
    'You are filed under "obituary", depth {{depth}}.',
    'Your story ends in {{floorName}}. No one reads this far.',
  ],
  monster_miss: [
    'The {{target}} misses. The margin spares you.',
    'Its blow lands on the footnote of you. Nothing taken.',
    'You step inside the sentence and are missed.',
  ],
  pickup: [
    'You take the {{item}}.',
    'The {{item}} consents to be carried.',
    '{{item}}: yours now, for whatever that means below.',
  ],
  quaff: [
    'You drink. {{heal}} HP returns like a remembered word.',
    'Bitter, then bright. +{{heal}} HP.',
  ],
  level_up: [
    'Something in you is re-written stronger. Level {{level}}.',
    'You survive meaningfully. Level {{level}}.',
    'The dungeon grudgingly updates your entry. Level {{level}}.',
  ],
  fountain: [
    'The fountain runs with cold grammar. You drink: {{heal}} HP.',
    'Water that remembers every drinker. +{{heal}} HP.',
  ],
  poisoned_heal: [
    'The fountain was a lie. It takes {{dmg}} instead.',
    'Something dead steeped in this water. {{dmg}} damage.',
  ],
  altar: [
    'You pray at the altar. The dungeon pretends not to hear.',
    'Your prayer rises, is catalogued, and is shelved unread.',
  ],
  altar_blessing: [
    'Something ancient misfiles a blessing onto you. +1 max HP.',
    'The altar stamps you APPROVED. Max HP +1.',
    'A stranger\u2019s devotion lands on you by error. Max HP +1.',
  ],
  use_scroll: [
    'You read aloud. The dungeon holds its breath.',
    'The scroll burns as it is spoken.',
  ],
  blink: [
    'The page folds. You are elsewhere.',
    'Space between two words — you step through it.',
    'You blink out and back in, further from your problems.',
  ],
  slay_fail: [
    'The ink refuses. The scroll tears you instead.',
  ],
  slay_fail_died: [
    'The scroll refuses its office. You are the nearest living thing.',
  ],
  invalid: [
    'The dungeon does not recognize that word. Try: {{commands}}.',
    'Nothing happens. The walls are unmoved by "{{input}}".',
  ],
  blocked: [
    'The wall is load-bearing prose. You cannot pass.',
    'Solid text. No passage.',
  ],
  bump_monster: [
    'You bump the {{target}}. It takes this personally.',
    'The {{target}} was standing there first.',
  ],
  level_entry: [
    'You enter {{floorName}}. {{floorDesc}}',
  ],
  death_fountain: [
    'The fountain finishes its drink of you.',
  ],
  boss_intro: [
    'Between you and the stair stands LORIC, THE FIRST LIBRARIAN.',
    'He has been expecting you since the first letter of your name.',
  ],
  boss_taunt: [
    '"{{taunt}}"',
  ],
  victory: [
    'THE FIRST WORD IS YOURS. Climb. The dungeon demotes to memory.',
    'You take the word before words. The long climb home begins.',
  ],
};
