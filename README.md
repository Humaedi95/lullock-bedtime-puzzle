# Lullock — a bedtime puzzle

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Humaedi95/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Humaedi95/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a slow bedtime puzzle for one tired adult winding down: turn three
concentric rings on a moon dial until their crescents and stars line up into
one constellation. Each ring that settles rings a soft chime, dims the scene
a step, and quiets the ambient hum a step while more stars fade in. When all
three rings are aligned, the dial gives way to a short breathing cue — three
slow breaths in and out — and ends on a dim moon and "Good night". There is
no score, no timer, no fail state, and no fast action; the whole session is
meant to feel unhurried. Sound is generated live with WebAudio (a soft pad
and chimes, no audio files), and everything runs offline from static files.

## How to open the game

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or serve `game/` with any
static server and open `game/index.html`.

Play with the arrow keys (Left/Right turn the selected ring, Tab or 1/2/3
choose a ring), by dragging a ring with the mouse, or with the on-screen
buttons. M mutes the sound.

## How it is built

Plain static files under `game/` — no build step, no library, no network.
`main.ts` hands the game in by copying `game/` and `screenshots/` to
`/output` and writing `/output/dossier.json` with the vendored make.fun
library (`vendor/makefun-game.ts`).
