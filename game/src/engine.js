// Duel engine: pure rules, no DOM. The Keeper telegraphs an intent
// each round so the player can read and counter it; playing two
// cards of one suit in a turn lights a resonance bonus.

import { buildDeck, makeRng } from "./cards.js";

export const MAX_HP = 32;

function duelist(name, deck) {
  return { name, hp: MAX_HP, shield: 0, energy: 3, maxEnergy: 3, deck, hand: [], discard: [], weaken: 0 };
}

export function newGame(seed = 7) {
  const rng = makeRng(seed);
  const state = {
    rng,
    round: 1,
    phase: "title", // title | play | win | loss
    player: duelist("You", buildDeck(rng)),
    keeper: duelist("The Keeper", buildDeck(rng)),
    intent: null,
    playedSuits: [],
    resonanceUsed: false,
    log: ["The lanterns are lit. Read the Keeper's intent, then answer it."],
    lastPlayed: null,
    floaters: [],
  };
  draw(state.player, 5);
  draw(state.keeper, 5);
  planIntent(state);
  return state;
}

export function draw(who, n) {
  for (let i = 0; i < n; i++) {
    if (who.hand.length >= 8) return;
    if (!who.deck.length) {
      who.deck = who.discard.splice(0);
      if (!who.deck.length) return;
    }
    who.hand.push(who.deck.pop());
  }
}

function planIntent(state) {
  const k = state.keeper;
  const affordable = k.hand.filter((c) => c.cost <= k.maxEnergy + 1);
  const strikes = affordable.filter((c) => ["strike", "pierce", "drain"].includes(c.kind));
  const guards = affordable.filter((c) => c.kind === "shield" || c.kind === "heal");
  let pick = null;
  if (k.hp <= 12 && guards.length) pick = guards.sort((a, b) => b.power - a.power)[0];
  else if (strikes.length) pick = strikes.sort((a, b) => b.power - a.power)[0];
  else pick = affordable[0] || null;
  state.intent = pick
    ? { cardId: pick.uid, name: pick.name, kind: pick.kind, power: pick.power, suit: pick.suit }
    : { cardId: null, name: "Gathering light", kind: "surge", power: 0, suit: "star" };
}

export function intentText(state) {
  const it = state.intent;
  if (!it) return "";
  if (it.kind === "shield") return `Keeper intends ${it.name}: +${it.power} shield`;
  if (it.kind === "heal") return `Keeper intends ${it.name}: restore ${it.power}`;
  if (it.kind === "surge") return "Keeper is gathering light…";
  const cut = state.keeper.weaken ? ` (−${state.keeper.weaken} weakened)` : "";
  return `Keeper intends ${it.name}: ${Math.max(0, it.power - state.keeper.weaken)} damage${cut}`;
}

function deal(state, target, amount, pierce = false) {
  let left = amount;
  if (!pierce && target.shield > 0) {
    const blocked = Math.min(target.shield, left);
    target.shield -= blocked;
    left -= blocked;
  }
  target.hp = Math.max(0, target.hp - left);
  state.floaters.push({ side: target === state.player ? "player" : "keeper", text: left ? `-${left}` : "blocked", kind: "hurt" });
  return left;
}

function applyCard(state, who, foe, card) {
  const notes = [];
  if (card.kind === "strike") deal(state, foe, card.power);
  else if (card.kind === "pierce") deal(state, foe, card.power, true);
  else if (card.kind === "drain") {
    const dealt = deal(state, foe, card.power);
    who.hp = Math.min(MAX_HP, who.hp + dealt);
    notes.push(`restored ${dealt}`);
  } else if (card.kind === "shield") {
    who.shield += card.power;
    state.floaters.push({ side: who === state.player ? "player" : "keeper", text: `+${card.power} shield`, kind: "guard" });
    if (card.alsoStrike) deal(state, foe, card.alsoStrike);
  } else if (card.kind === "heal") {
    who.hp = Math.min(MAX_HP, who.hp + card.power);
    state.floaters.push({ side: who === state.player ? "player" : "keeper", text: `+${card.power} light`, kind: "heal" });
  } else if (card.kind === "draw") draw(who, card.power);
  else if (card.kind === "surge") who.energy += card.power;
  else if (card.kind === "weaken") {
    if (card.power >= 6) foe.weaken += card.power;
    else { deal(state, foe, card.power); foe.weaken += card.power; }
    notes.push(`next hit −${card.power}`);
  }
  if (card.draw) draw(who, card.draw);
  return notes;
}

export function canPlay(state, card) {
  return state.phase === "play" && card.cost <= state.player.energy;
}

export function playCard(state, uid) {
  const p = state.player;
  const idx = p.hand.findIndex((c) => c.uid === uid);
  if (idx < 0) return false;
  const card = p.hand[idx];
  if (!canPlay(state, card)) return false;
  p.hand.splice(idx, 1);
  p.energy -= card.cost;
  p.discard.push(card);
  state.lastPlayed = { ...card, by: "player" };
  const notes = applyCard(state, p, state.keeper, card);
  state.log.unshift(`You play ${card.name}${notes.length ? " (" + notes.join(", ") + ")" : ""}.`);

  // Resonance: second card of the same suit this turn.
  if (state.playedSuits.includes(card.suit) && !state.resonanceUsed) {
    state.resonanceUsed = true;
    if (card.suit === "ember" || card.suit === "star") {
      deal(state, state.keeper, 4, card.suit === "star");
      state.log.unshift("Resonance! The lanterns flare for 4 more.");
    } else if (card.suit === "tide") {
      p.hp = Math.min(MAX_HP, p.hp + 4);
      draw(p, 1);
      state.log.unshift("Resonance! Tide restores 4 and draws.");
    } else {
      p.shield += 6;
      state.log.unshift("Resonance! Thorns thicken: +6 shield.");
    }
  }
  state.playedSuits.push(card.suit);
  checkEnd(state);
  return true;
}

export function endTurn(state) {
  if (state.phase !== "play") return;
  const k = state.keeper;
  // Keeper acts on the telegraphed intent, then plays one extra
  // cheap card as rounds grow — readable, never a surprise burst.
  const idx = k.hand.findIndex((c) => c.uid === state.intent?.cardId);
  if (idx >= 0) {
    const card = k.hand.splice(idx, 1)[0];
    k.discard.push(card);
    state.lastPlayed = { ...card, by: "keeper" };
    const weakened = { ...card };
    if (["strike", "pierce", "drain"].includes(card.kind)) {
      weakened.power = Math.max(0, card.power - k.weaken);
    }
    applyCard(state, k, state.player, weakened);
    state.log.unshift(`Keeper plays ${card.name}.`);
  } else {
    k.shield += 3;
    state.log.unshift("Keeper gathers light: +3 shield.");
  }
  k.weaken = 0;
  if (checkEnd(state)) return;

  state.round += 1;
  for (const who of [state.player, state.keeper]) {
    who.maxEnergy = Math.min(6, 3 + Math.floor((state.round - 1) / 2));
    who.energy = who.maxEnergy;
    who.shield = Math.floor(who.shield / 2);
    draw(who, 2);
  }
  state.playedSuits = [];
  state.resonanceUsed = false;
  planIntent(state);
  state.log.unshift(`— Round ${state.round}. ${intentText(state)}.`);
}

export function checkEnd(state) {
  if (state.keeper.hp <= 0) { state.phase = "win"; return true; }
  if (state.player.hp <= 0) { state.phase = "loss"; return true; }
  return false;
}

export function scoreLine(state) {
  return `Round ${state.round} · You ${state.player.hp}/${MAX_HP} · Keeper ${state.keeper.hp}/${MAX_HP}`;
}

export function affordableCount(state) {
  return state.player.hand.filter((c) => canPlay(state, c)).length;
}
