# HIGH TIDE MARKET: name the change to keep your combo, or take a hint and watch the tide steal your multiplier — 16 scenes, 160 differences, last 3 finds pay triple

![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chimu1234/makefun-spot-difference-2/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chimu1234/makefun-spot-difference-2/reward.svg)

Entry for [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) on make.fun.

Every find raises the tide and, chained within 12 seconds, grows your combo
multiplier up to x5 — but the last 3 finds of a scene pay triple, so the
hardest hunting is also the most valuable, and a hint that reveals one
change kills the multiplier you built.

## How to play

1. Click a difference on either picture — 10 hide in every scene.
2. Name the change (missing, extra, moved, recoloured, resized) to bank
   full points; a wrong name or a skip pays half and resets the combo.
3. Beat the tide clock: a wrong click costs 5 seconds, a hint costs your
   multiplier, and the rising tide shows how close the scene is to done.

## What is inside

- **16 bright seaside scenes** — Harbour Market, Tide Pools, Lighthouse
  Steps, Ferry Deck, Beach Cafe, Fish Stall Row, Sail Loft Yard, Pier
  Games, Ice Cream Cart, Kite Beach, Aquarium Glass, Bakery Awning,
  Coast Station, Garden Terrace, Bookshop Window, Sunset Regatta.
- **160 differences**: exactly 10 per scene, split 2 missing / 2 extra /
  2 moved / 2 recoloured / 2 resized, generated from fixed seeds so the
  campaign is fair and learnable.
- **4 modes**: Campaign (16 scenes in a row), Daily Tide (one scene picked
  by the date), Endless (fresh seeded variants forever), Album (all 16
  scenes as postcards with stars and best scores).
- **The naming verdict**: finding is half the skill — saying *what*
  changed is the other half, and it is where the combo is won or lost.
- **Feel**: found-ring pops with splash particles, floating score text,
  combo pulse, wrong-click shake, hint pulse, rising foam tide, drifting
  clouds and bunting, synthesized WebAudio sea wash and a combo pitch
  ladder that rings higher with every chained find. No audio files.
- **Offline**: static files under `game/`, no network request, no CDN,
  no build step. Open `game/index.html` in desktop Chrome, or serve the
  folder with any static server. Keyboard: 1-5 name a change, H hint,
  Esc modes.

## Source layout

```
game/index.html        page, HUD, mode/album/results screens
game/src/rng.js        seeded random helpers (same seed, same scene)
game/src/scenes.js     16 scene definitions + 10-difference generator
game/src/props.js      vector painters for 28 market/seaside props
game/src/backdrop.js   sky, sun, bunting, sea strip, rising tide
game/src/motion.js     easing, ring pops, splashes, score floaters
game/src/audio.js      WebAudio sea, chimes, fanfares (synthesized)
game/src/state.js      tide/combo/naming economy, album, daily pick
game/src/main.js       screens, input, render loop, screenshot states
main.ts                hand-in program: copies game/ + screenshots/ to
                       the output directory and writes dossier.json
vendor/makefun-game.ts make.fun dossier library (from the kit, unchanged)
screenshots/           4 real renders: peak naming decision, album,
                       results before/after, mode select
```

## Verify

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

writes `out/game/`, `out/screenshots/` and `out/dossier.json`. The game
was playtested headlessly: all 16 campaign scenes cleared 10/10 through
the game's own click/naming API, plus wrong-click, hint, wrong-naming,
skip, daily, endless (24 variants) and album paths, with 0 console errors.

MIT licensed — see `LICENSE`.
