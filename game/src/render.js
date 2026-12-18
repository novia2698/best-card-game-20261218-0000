// Rendering: one lantern-lit table, DOM cards that slide and flip.
// The Keeper's hand shows as lantern backs; yours fans at the
// bottom with readable cost, suit glyph and effect.

import { SUITS } from "./cards.js";
import { MAX_HP, canPlay, intentText } from "./engine.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function hpBar(who, cls) {
  const pct = Math.round((who.hp / MAX_HP) * 100);
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span>${who.name} · ${who.hp}/${MAX_HP} light${who.shield ? ` · 🛡 ${who.shield}` : ""}</span></div>`;
}

function cardHtml(state, card, i) {
  const suit = SUITS[card.suit];
  const ok = canPlay(state, card);
  return `<button class="card ${ok ? "playable" : "dim"}" data-uid="${card.uid}"
    style="--hue:${suit.hue};--soft:${suit.soft};--tilt:${(i - 2) * 2.2}deg" ${ok ? "" : "disabled"}
    aria-label="${esc(card.name)}, cost ${card.cost}, ${esc(card.text)}">
    <span class="cost">${card.cost}</span>
    <span class="glyph">${suit.glyph}</span>
    <span class="cname">${esc(card.name)}</span>
    <span class="csuit">${suit.name}</span>
    <span class="ctext">${esc(card.text)}</span>
    <span class="key">${i + 1}</span>
  </button>`;
}

function backs(n) {
  return Array.from({ length: n }, (_, i) =>
    `<div class="back" style="--tilt:${(i - (n - 1) / 2) * 3}deg">🏮</div>`).join("");
}

function floaters(state, side) {
  return state.floaters.filter((f) => f.side === side)
    .map((f) => `<span class="floater ${f.kind}">${esc(f.text)}</span>`).join("");
}

export function render(state) {
  const p = state.player, k = state.keeper;
  if (state.phase === "title") {
    return `<section class="screen title">
      <div class="lanterns">🏮 ▲ ● ◆ ★ 🏮</div>
      <h1>Ember &amp; Tide</h1>
      <p class="sub">— Lantern Duel —</p>
      <p class="rules">Outlast the Keeper across the lantern table. Every round the
      Keeper <b>shows its intent</b> — guard it, weaken it, or race it.
      Play two cards of one suit in a turn to light a <b>resonance</b>.
      First lantern to go dark loses.</p>
      <div class="suitrow">${Object.values(SUITS).map((s) =>
        `<span class="suitchip" style="--hue:${s.hue}">${s.glyph} ${s.name}</span>`).join("")}</div>
      <button class="big" id="start">Light the lanterns</button>
      <p class="hint">Click a card or press 1–8 · Space ends your turn</p>
    </section>`;
  }
  if (state.phase === "win" || state.phase === "loss") {
    const win = state.phase === "win";
    return `<section class="screen end ${win ? "win" : "loss"}">
      <div class="lanterns">${win ? "🏮✨🏮✨🏮" : "🌑 🏮 🌑"}</div>
      <h1>${win ? "Victory — the table is yours" : "Defeat — your lantern fades"}</h1>
      <p class="sub">${win
        ? `The Keeper bows out in round ${state.round} with your light at ${p.hp}/${MAX_HP}.`
        : `The Keeper keeps the table in round ${state.round}, light ${k.hp}/${MAX_HP} remaining.`}</p>
      ${hpBar(p, "you")}${hpBar(k, "foe")}
      <button class="big" id="again">Duel again</button>
      <p class="hint">Press Enter to play again</p>
    </section>`;
  }
  const energy = "◆".repeat(p.energy) + "◇".repeat(Math.max(0, p.maxEnergy - p.energy));
  const last = state.lastPlayed
    ? `<div class="lastplayed" style="--hue:${SUITS[state.lastPlayed.suit].hue}">
         <span>${state.lastPlayed.by === "player" ? "You" : "Keeper"} played</span>
         <b>${SUITS[state.lastPlayed.suit].glyph} ${esc(state.lastPlayed.name)}</b>
         <small>${esc(state.lastPlayed.text)}</small></div>`
    : `<div class="lastplayed empty"><span>The table waits…</span></div>`;
  return `<section class="table">
    <header>
      <div class="brand">🏮 Ember &amp; Tide</div>
      <div class="round">Round ${state.round}</div>
      <div class="decks">Your deck ${p.deck.length} · Keeper deck ${k.deck.length}</div>
    </header>
    <div class="foe-zone">
      ${hpBar(k, "foe")}
      <div class="backs">${backs(k.hand.length)}</div>
      <div class="intent">👁 ${esc(intentText(state))}</div>
      <div class="floatzone">${floaters(state, "keeper")}</div>
    </div>
    <div class="mid">
      ${last}
      <ol class="log">${state.log.slice(0, 4).map((l) => `<li>${esc(l)}</li>`).join("")}</ol>
    </div>
    <div class="you-zone">
      <div class="floatzone">${floaters(state, "player")}</div>
      ${hpBar(p, "you")}
      <div class="energy" title="Energy">Energy <b>${energy}</b> ${p.energy}/${p.maxEnergy}
        ${state.resonanceUsed ? "· resonance lit ✨" : "· play 2 of a suit for resonance"}</div>
      <div class="hand">${p.hand.map((c, i) => cardHtml(state, c, i)).join("")}</div>
      <button class="big endturn" id="endturn">End turn ⏎</button>
      <p class="hint">Keys 1–8 play a card · Space ends the turn · two of a suit = resonance</p>
    </div>
  </section>`;
}
