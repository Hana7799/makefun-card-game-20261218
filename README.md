# TIDEBINDER — Drown Your Hand to Raise the Sea

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Hana7799/makefun-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Hana7799/makefun-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A roguelike card battler with one twist: **every card you play raises the TIDE**,
and at high tide every card flips to its stronger FLOOD face. Sequence cheap
cards to flood the table — crossing into flood triggers **SURGE** (draw 1),
pushing past 10 triggers **OVERFLOW** (8 crash damage) — build same-suit
**CHAIN** streaks for multiplied damage with exact damage previews on every
card (LETHAL called out), and read the foe's face-up hand to counter its
next intent.

- **60 cards** (incl. **4 mythics**, one per suit), each with an EBB face and
  a FLOOD face, in **4 suits** (🐚 Shell strikes & poison · 🌿 Kelp block &
  growth · 🦪 Pearl draw & mend · 🌩️ Storm shock & interrupt) told apart by
  shape and colour.
- **27 foes** including **6 two-phase bosses**, every foe carrying a face-up
  3-card intent hand with a printed counter hint and lethal warnings.
- **20 relics**, **16 shore events**, shops, rests, elites, card drafting,
  **3 acts / 27 nodes**, **4 tide levels** (difficulty ladder, +250 score
  each), daily seeded tide, meta wins/best score in localStorage, WebAudio
  synth sound, keyboard (1–9, E, P, M, H) + mouse + touch.
- Balance checked with a greedy bot over 200 seeded full runs per tide
  level: 50% wins on Calm Sea down to 16% on Ninth Wave.
- No build step, no network, no assets: plain ES modules under `game/`.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
# or any static server over game/
```

Hand-in program (copies `game/` + `screenshots/` to `/output`, writes dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged from real seeded game states (`?shot=cover|title|map|win`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
