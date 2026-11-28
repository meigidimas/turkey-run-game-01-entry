# Gobble Run — The Great Thanksgiving Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/meigidimas/turkey-run-game-01-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/meigidimas/turkey-run-game-01-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

An entry for [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01) on make.fun.

## The game

Thanksgiving morning on the farm, and Tilly the turkey is on the menu.
Outrun Farmer Bram across 1000 metres of farmyard, barn and kitchen —
jump the fences and hay bales, duck under the swinging carving knife,
leap the hot oven, hide in a haystack when Bram gets too close — and burst
into the forest a free turkey.

- **Run, jump, duck, dash** — Space / click to jump (twice for a double
  jump), ↓ to duck and hide, Shift / → to dash through danger.
- **Farmer Bram chases you** — every stumble lets him close in; corn,
  golden feathers and haystacks buy room. If he catches you, dinner is served.
- **Four zones, rising danger** — Farmyard, the Barn, the Kitchen (oven and
  carving knives), and the Forest Edge. Reach 1000 m to escape.
- **Score, distance, lives and the farmer's gap** on the HUD; title, pause,
  caught and escaped screens; synthesized sounds (M mutes); best score saved.

## Screenshots

Four real renders of the game's own code, taken in headless Chrome at
1280×800 through the game's `?shot=` scenes (`?shot=play&seed=7`,
`?shot=title&seed=7`, `?shot=kitchen&seed=13`, `?shot=escaped&seed=7`).
Each scene plays the real rules forward with a simple autopilot, so the
frame is what a short game really looks like.

1. `1-play-farmyard.png` (cover) — Tilly mid-jump in the farmyard, Farmer
   Bram closing in behind, fence, pumpkin, corn and a haystack in view, HUD
   showing score, distance, lives and the farmer's gap.
2. `2-title.png` — the title screen: story, controls and best score over
   the running farm scene.
3. `3-play-kitchen.png` — the kitchen at 634 m: two steaming ovens, a
   golden feather, corn and a haystack, 3 lives left.
4. `4-escaped.png` — the escape screen: Tilly free at 1000 m, score 2130.

## Play it

Open `game/index.html` in a desktop browser — it is plain static files,
no build step and no network requests. Or serve `game/` with any static
server (`node serve.ts` is not shipped; any `python3 -m http.server` or
similar works) and open http://localhost:8000.

## Hand it in

`main.ts` is the hand-in program (Node 22, standard library only). To
reproduce what the grader runs, from the repository root:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

It copies `game/` and `screenshots/` into `out/` and writes
`out/dossier.json`. Run it twice and the two outputs are byte-identical:
nothing in it depends on the time or on randomness.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/` — the game: `index.html` plus `src/` modules, one job each
  (`config`, `random`, `audio`, `input`, `world`, `render`, `shots`, `main`).
- `screenshots/` — four real renders of the game's own code.

## License

MIT — see [LICENSE](LICENSE).
