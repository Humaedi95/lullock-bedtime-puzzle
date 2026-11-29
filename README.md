# Lullock — a bedtime puzzle

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![make.fun bounty](https://img.shields.io/badge/make.fun-Lullock%20bedtime%20puzzle-blue)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Node 22](https://img.shields.io/badge/Node-22-green)](https://nodejs.org/)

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
