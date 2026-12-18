# best-card-game-20261218-0000

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/novia2698/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/novia2698/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Ember & Tide — Lantern Duel.** A lantern-lit card duel against the Keeper.
Every round the Keeper telegraphs its intent, so each hand is a real decision:
guard the incoming hit, weaken it, heal through it, or race the Keeper down.
Four suits — Ember ▲, Tide ●, Thorn ◆, Star ★ — combine through resonance:
play two cards of one suit in a turn for a bonus flare, tide-mend, thorn-wall
or piercing starlight. Shield, energy growth, draw, drain and pierce cards
make the same hand play several different ways.

## Run it

```sh
python3 -m http.server 8000 --directory game
# open http://localhost:8000 — click cards or press 1-8, Space ends the turn
node main.ts   # hand-in: copies game/ + screenshots/ to /output, writes dossier.json
```

Screenshots in `screenshots/` show the title, a mid-duel table with the
Keeper's intent, victory and defeat. Static files only, no build step,
no network requests. Source is split by job:
`game/src/cards.js` (pool and suits), `game/src/engine.js` (rules and the
Keeper's intent), `game/src/render.js` (the table), `game/src/main.js`
(input, chimes, screenshot boards).

---

<sub>Entered on [make.fun](https://make.fun/?ref=bpr1tvsc&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
