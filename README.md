[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/enl784819-commits/lighthouse-keepers-last-night/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/enl784819-commits/lighthouse-keepers-last-night/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Lighthouse Keeper's Last Night

Entry for the [Best Point-and-Click Adventure Game bounty on make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

A complete, original point-and-click adventure game. It plays offline in a
desktop browser from static files — no server, no network requests, no
libraries. All art is painted procedurally on canvas and all sounds are
synthesized with WebAudio.

## The story

You are Mara, keeper of the lighthouse on Gull Rock. The lamp has gone
dark, a ship is coming at dawn, and only you can light the way home.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and
open http://localhost:8080).

- **Click** things in the scene to inspect them and pick them up.
- **Click an item** in the inventory strip, then **click something** in the
  scene to use it there.
- **Tab** cycles through the hotspots, **Enter** uses the focused one,
  **1–6** select inventory items, **Esc** puts an item away, **R** restarts.
- Hovering a hotspot shows its name; usable spots shimmer gold.

To win, solve all 11 puzzles: find the brass key, unlock the cliff gate,
pull the spare fuse down with the rope, fit the fuse, find the crank
handle, fill the lamp with oil, wind the lens and light the lamp with a
match. Matches are limited to three — light the lamp before it has oil
and a match burns out. Waste all three and the night is lost; try again.

## Scenes

1. **The Cottage** — desk, oil can, matches, the harbourmaster's note.
2. **The Cliff Path** — the locked iron gate, the rope, the stuck supply
   box, the seagull, the lighthouse itself.
3. **Lighthouse Base** — the cupboard, the fuse box, the winding stairs.
4. **The Lamp Room** — the great lamp, the Fresnel lens, the winding
   crank, the window to the sea.

## Files

- `game/` — the game itself (`index.html` plus ES modules under `src/`).
- `game/src/world.js` — scenes, hotspots, inventory and puzzle logic.
- `game/src/render.js` — all procedural painting.
- `game/src/input.js` — mouse, touch and keyboard input.
- `game/src/audio.js` — synthesized pickup/solve/error/win sounds.
- `game/src/shots.js` — the three staged screenshot scenes.
- `main.ts` — the make.fun entry program (copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`).
- `screenshots/` — three real renders of the game (start, play, end).

## Screenshots

The three screenshots are deterministic renders of real, reachable game
states, staged with `?shot=start|play|end&seed=1` (see `shots.json` and
`game/src/shots.js`).
