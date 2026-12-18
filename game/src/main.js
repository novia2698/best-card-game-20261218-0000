// Boot, input and tiny WebAudio chimes. Shot modes (?shot=play,
// ?shot=win, ?shot=loss) deal a fixed, honest mid-duel board so
// screenshots show the real game at its most complete.

import { newGame, playCard, endTurn, scoreLine } from "./engine.js";
import { cardById } from "./cards.js";
import { render } from "./render.js";

const app = document.getElementById("app");
const status = document.getElementById("status");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
let state = newGame(seed);
let audio = null;

function chime(freq, dur = 0.14) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    osc.type = "triangle";
    gain.gain.setValueAtTime(0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch { /* sound is decoration, never a blocker */ }
}

function paint() {
  app.innerHTML = render(state);
  status.textContent = scoreLine(state);
  const start = document.getElementById("start");
  if (start) start.addEventListener("click", begin);
  const again = document.getElementById("again");
  if (again) again.addEventListener("click", () => { state = newGame(seed + Date.now() % 997); begin(); });
  const end = document.getElementById("endturn");
  if (end) end.addEventListener("click", finishTurn);
  for (const el of app.querySelectorAll(".card.playable")) {
    el.addEventListener("click", () => play(el.dataset.uid));
  }
  state.floaters = [];
}

function begin() {
  state.phase = "play";
  chime(523);
  paint();
}

function play(uid) {
  if (playCard(state, uid)) {
    chime(state.phase === "win" ? 880 : 660);
    paint();
  }
}

function finishTurn() {
  endTurn(state);
  chime(state.phase === "loss" ? 196 : 392);
  paint();
}

document.addEventListener("keydown", (ev) => {
  if (state.phase === "title" && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); begin(); return; }
  if ((state.phase === "win" || state.phase === "loss") && ev.key === "Enter") {
    state = newGame(seed + Date.now() % 997); begin(); return;
  }
  if (state.phase !== "play") return;
  if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); finishTurn(); return; }
  const n = Number(ev.key);
  if (n >= 1 && n <= state.player.hand.length) play(state.player.hand[n - 1].uid);
});

// Deterministic boards for screenshots: real cards, real rules,
// arranged mid-duel so every system is visible at a glance.
function shotBoard(kind) {
  state = newGame(11);
  state.phase = "play";
  state.round = 4;
  const hand = ["lantern-flare", "briar-wall", "tide-slap", "star-spark", "sap-drain", "comet-tail"];
  state.player.hand = hand.map((id, i) => ({ ...cardById(id), uid: id + "-shot" + i }));
  state.player.hp = 24;
  state.player.shield = 6;
  state.player.energy = 4;
  state.player.maxEnergy = 4;
  state.keeper.hp = 19;
  state.keeper.shield = 4;
  state.keeper.hand = state.keeper.hand.slice(0, 5);
  state.intent = { cardId: "x", name: "Wildfire Waltz", kind: "strike", power: 14, suit: "ember" };
  state.lastPlayed = { ...cardById("glass-wave"), by: "player" };
  state.log = [
    "You play Glass Wave. Keeper shield cracks.",
    "Resonance! The lanterns flare for 4 more.",
    "Keeper plays Briar Wall: +11 shield.",
    "— Round 4. Guard the 14, or race it down.",
  ];
  if (kind === "win") { state.phase = "win"; state.keeper.hp = 0; state.player.hp = 17; }
  if (kind === "loss") { state.phase = "loss"; state.player.hp = 0; state.keeper.hp = 9; }
}

const shot = params.get("shot");
if (shot === "play" || shot === "win" || shot === "loss") shotBoard(shot);
if (shot === "start") state.phase = "title";
paint();
