// Card pool for Ember & Tide. Four lantern suits, told apart by
// colour and shape: Ember triangle, Tide circle, Thorn diamond,
// Star spark. Every card is a decision: hit now, guard the intent
// you can read, or set up a same-suit resonance.

export const SUITS = {
  ember: { name: "Ember", glyph: "▲", hue: "#ff6b4a", soft: "#ffb59d" },
  tide: { name: "Tide", glyph: "●", hue: "#3fa7ff", soft: "#a8d8ff" },
  thorn: { name: "Thorn", glyph: "◆", hue: "#57d97a", soft: "#b2efc2" },
  star: { name: "Star", glyph: "★", hue: "#ffc93f", soft: "#ffe49a" },
};

// kind: strike | pierce | shield | heal | draw | surge | drain | weaken
export const POOL = [
  { id: "cinder-jab", name: "Cinder Jab", suit: "ember", cost: 1, kind: "strike", power: 5, text: "Deal 5 damage." },
  { id: "lantern-flare", name: "Lantern Flare", suit: "ember", cost: 2, kind: "strike", power: 9, text: "Deal 9 damage." },
  { id: "ashen-lance", name: "Ashen Lance", suit: "ember", cost: 2, kind: "pierce", power: 7, text: "Deal 7, ignoring shield." },
  { id: "wildfire", name: "Wildfire Waltz", suit: "ember", cost: 3, kind: "strike", power: 14, text: "Deal 14 damage." },
  { id: "ember-ward", name: "Ember Ward", suit: "ember", cost: 1, kind: "shield", power: 6, text: "Gain 6 shield." },
  { id: "tide-slap", name: "Tide Slap", suit: "tide", cost: 1, kind: "strike", power: 4, text: "Deal 4. Draw a card.", draw: 1 },
  { id: "undertow", name: "Undertow", suit: "tide", cost: 2, kind: "weaken", power: 4, text: "Deal 4. Keeper's next hit -4." },
  { id: "moonwell", name: "Moonwell", suit: "tide", cost: 2, kind: "heal", power: 8, text: "Restore 8 lantern light." },
  { id: "deep-current", name: "Deep Current", suit: "tide", cost: 1, kind: "draw", power: 2, text: "Draw 2 cards." },
  { id: "glass-wave", name: "Glass Wave", suit: "tide", cost: 3, kind: "strike", power: 11, text: "Deal 11. Draw a card.", draw: 1 },
  { id: "thorn-dart", name: "Thorn Dart", suit: "thorn", cost: 0, kind: "strike", power: 3, text: "Deal 3 damage." },
  { id: "briar-wall", name: "Briar Wall", suit: "thorn", cost: 2, kind: "shield", power: 11, text: "Gain 11 shield." },
  { id: "sap-drain", name: "Sap Drain", suit: "thorn", cost: 2, kind: "drain", power: 6, text: "Deal 6, restore 6." },
  { id: "root-snare", name: "Root Snare", suit: "thorn", cost: 1, kind: "weaken", power: 6, text: "Keeper's next hit -6." },
  { id: "thorn-crown", name: "Thorn Crown", suit: "thorn", cost: 3, kind: "shield", power: 9, text: "Gain 9 shield, deal 6.", alsoStrike: 6 },
  { id: "star-spark", name: "Star Spark", suit: "star", cost: 1, kind: "surge", power: 2, text: "Gain 2 energy this turn." },
  { id: "comet-tail", name: "Comet Tail", suit: "star", cost: 2, kind: "pierce", power: 8, text: "Deal 8, ignoring shield." },
  { id: "wish-lantern", name: "Wish Lantern", suit: "star", cost: 2, kind: "heal", power: 6, text: "Restore 6. Draw a card.", draw: 1 },
  { id: "nova-bloom", name: "Nova Bloom", suit: "star", cost: 4, kind: "strike", power: 18, text: "Deal 18 damage." },
  { id: "orbit-guard", name: "Orbit Guard", suit: "star", cost: 1, kind: "shield", power: 7, text: "Gain 7 shield." },
];

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildDeck(rng, copies = 2) {
  const deck = [];
  for (const card of POOL) {
    for (let i = 0; i < copies; i++) deck.push({ ...card, uid: card.id + "-" + i + "-" + deck.length });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function cardById(id) {
  return POOL.find((c) => c.id === id);
}

export function suitList() {
  return Object.entries(SUITS).map(([key, suit]) => ({ key, ...suit }));
}
