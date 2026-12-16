# HIGH TIDE MARKET: beat the gull to its marked change before it moves the board, or keep your combo and hunt it again — 24 scenes, 288 differences

![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chimu1234/makefun-spot-difference-2/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chimu1234/makefun-spot-difference-2/reward.svg)

Entry for [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) on make.fun.

The gull moves the board: every 16 seconds it snatches one announced,
unfound difference and drops it somewhere new on both pictures, so the
scene you memorised is never quite the scene you are hunting.

## How to play

1. Click a difference on either picture — 12 hide in every scene — then
   name the change (missing, extra, moved, recoloured, resized) to bank
   full points; a wrong name or a skip pays half and resets the combo.
2. Watch the red gull clock: it names its next target from the start and
   rings it in the last 5 seconds. Beat the gull there for GULL DENIED
   +150, or keep your combo chain elsewhere and hunt the moved change
   again after it lands.
3. Chain finds within 12 seconds to grow the combo multiplier to x5;
   the last 3 finds pay triple, a hint kills the multiplier, and a wrong
   click costs 5 seconds against the 4:00 tide clock.

## What is inside

- **24 bright seaside scenes** — Harbour Market, Tide Pools, Lighthouse
  Steps, Ferry Deck, Beach Cafe, Fish Stall Row, Sail Loft Yard, Pier
  Games, Ice Cream Cart, Kite Beach, Aquarium Glass, Bakery Awning,
  Coast Station, Garden Terrace, Bookshop Window, Sunset Regatta, Crab
  Shack Row, Shell Market, Balloon Pier, Festival Row, Boat Repair
  Yard, Tea Garden, Model Boat Pond, Grand Regatta Finale.
- **288 differences**: exactly 12 per scene, at least 2 missing / 2
  extra / 2 moved / 2 recoloured / 2 resized in every scene, generated
  from fixed seeds so the campaign is fair and learnable.
- **The gull antagonist**: an announced target, a 16-second countdown,
  a 5-second warning reticle on both pictures, then a real relocation —
  both panels' props move together, so the change type survives and the
  scene always stays completable. It pauses while you name a change.
- **4 modes**: Campaign (24 scenes in a row), Daily Tide (one scene
  picked by the date), Endless (fresh seeded variants forever), Album
  (all 24 scenes as postcards with stars and best scores).
- **The naming verdict**: finding is half the skill — saying *what*
  changed is the other half, and it is where the combo is won or lost.
- **Feel**: hand-written motion only — anticipation squash before the
  gull swoops, ease-in-out carrying flight with a dashed trail and
  landing splash, overshoot ring pops, combo pulse, wrong-click shake,
  hint pulse, rising foam tide, synthesized WebAudio sea wash, combo
  pitch ladder and gull squawk. No audio files, no CDN.
- **Offline**: static files under `game/`, no network request, no build
  step. Open `game/index.html` in desktop Chrome, or serve the folder
  with any static server. Keyboard: 1-5 name a change, H hint, Esc modes.

## Source layout

```
game/index.html        page, HUD (incl. gull clock), mode/album/results
game/src/rng.js        seeded random helpers (same seed, same scene)
game/src/scenes.js     24 scene definitions, 12-difference generator,
                       and the gull's relocateDiff board move
game/src/props.js      vector painters for 28 market/seaside props
game/src/backdrop.js   sky, sun, bunting, sea strip, rising tide
game/src/motion.js     easing, ring pops, splashes, score floaters,
                       gull character, warning reticle, carrying flight
game/src/audio.js      WebAudio sea, chimes, fanfares, gull squawk
game/src/state.js      gull/combo/naming economy, album, daily pick
game/src/main.js       screens, input, render loop, screenshot states
main.ts                hand-in program: copies game/ + screenshots/ to
                       the output directory and writes dossier.json
vendor/makefun-game.ts make.fun dossier library (from the kit, unchanged)
screenshots/           4 real renders: gull warning + naming decision,
                       24-postcard album, results before/after, modes
```

## Verify

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

writes `out/game/`, `out/screenshots/` and `out/dossier.json`. The game
was playtested headlessly: all 24 campaign scenes cleared 12/12 through
the game's own click/naming API; the gull path was tested end to end
(target announced, expiry relocates the difference and its props on
both pictures, scene still completable after repeated moves, GULL
DENIED bonus and naming pause verified); plus wrong-click, hint,
wrong-naming, skip, timeout, daily, endless (24 variants) and album
paths, in Node and in headless Chrome, with 0 console errors.

MIT licensed — see `LICENSE`.
