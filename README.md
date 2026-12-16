# HIGH TIDE MARKET: the gull steals one marked change forever on a shrinking countdown — beat it there for +200 or keep your combo and lose it. 36 scenes, 432 differences

![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chimu1234/makefun-spot-difference-2/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chimu1234/makefun-spot-difference-2/reward.svg)

Entry for [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) on make.fun.

The gull eats the board: on a countdown that starts at 10 seconds and
shrinks after every steal, it steals one announced, unfound difference
— erased from both pictures forever, combo reset, 10 seconds gone.
Every find you chain is a find the gull is about to take from you.

## How to play

1. Click a difference on either picture — 12 hide in every scene — then
   name the change (missing, extra, moved, recoloured, resized) to bank
   full points; a wrong name or a skip pays half and resets the combo.
2. Watch the red gull clock: its target is named and ringed on both
   pictures from the first second. Beat the gull there for GULL DENIED
   +200, or keep your combo chain elsewhere and lose that change for
   good. The countdown never pauses — not even while you name a change —
   and each steal makes the next countdown 0.75s shorter (floor 7s).
3. Chain finds within 12 seconds to grow the combo multiplier to x5;
   the last 3 finds pay triple, a hint kills the multiplier, and a wrong
   click costs 5 seconds against the 4:00 tide clock.

## What is inside

- **36 bright seaside scenes** — Harbour Market, Tide Pools, Lighthouse
  Steps, Ferry Deck, Beach Cafe, Fish Stall Row, Sail Loft Yard, Pier
  Games, Ice Cream Cart, Kite Beach, Aquarium Glass, Bakery Awning,
  Coast Station, Garden Terrace, Bookshop Window, Sunset Regatta, Crab
  Shack Row, Shell Market, Balloon Pier, Festival Row, Boat Repair
  Yard, Tea Garden, Model Boat Pond, Ropewalk, Oyster Bar, Promenade,
  Net Loft, Cliff Path, Harbour Steps, Jam Stall, Tide Clock Square,
  Crab Pool, Sailmaker's Row, Evening Market, Gull Roost, Grand
  Regatta Finale.
- **432 differences**: exactly 12 per scene, at least 2 missing / 2
  extra / 2 moved / 2 recoloured / 2 resized in every scene, generated
  from fixed seeds so the campaign is fair and learnable.
- **The gull antagonist**: an announced, ringed target, a 10s countdown
  shrinking to 7s, then a real erasure — both panels' props vanish, a
  red STOLEN mark stays on the board, the combo resets and 10 seconds
  come off the clock. Stolen changes count as resolved, so the scene
  always stays completable; they are named in the results list.
- **4 modes**: Campaign (36 scenes in a row), Daily Tide (one scene
  picked by the date), Endless (fresh seeded variants forever), Album
  (all 36 scenes as postcards with stars and best scores).
- **The naming verdict**: finding is half the skill — saying *what*
  changed is the other half, and it is where the combo is won or lost,
  under a gull clock that does not wait for your answer.
- **Feel**: hand-written motion only — anticipation squash before the
  gull swoops, ease-in-out carrying flight off the board with a dashed
  trail, overshoot ring pops, combo pulse, wrong-click shake, hint
  pulse, rising foam tide, synthesized WebAudio sea wash, combo pitch
  ladder and gull squawk. No audio files, no CDN.
- **Offline**: static files under `game/`, no network request, no build
  step. Open `game/index.html` in desktop Chrome, or serve the folder
  with any static server. Keyboard: 1-5 name a change, H hint, Esc modes.

## Source layout

```
game/index.html        page, HUD (incl. gull clock), mode/album/results
game/src/rng.js        seeded random helpers (same seed, same scene)
game/src/scenes.js     36 scene definitions, 12-difference generator,
                       and the gull's stealDiff board erasure
game/src/props.js      vector painters for 28 market/seaside props
game/src/backdrop.js   sky, sun, bunting, sea strip, rising tide
game/src/motion.js     easing, ring pops, splashes, score floaters,
                       gull character, steal reticle, STOLEN mark
game/src/audio.js      WebAudio sea, chimes, fanfares, gull squawk
game/src/state.js      gull/combo/naming economy, album, daily pick
game/src/main.js       screens, input, render loop, screenshot states
main.ts                hand-in program: copies game/ + screenshots/ to
                       the output directory and writes dossier.json
vendor/makefun-game.ts make.fun dossier library (from the kit, unchanged)
screenshots/           4 real renders: gull steal decision at 7/12,
                       naming verdict under the gull clock, 36-postcard
                       album, results with 2 STOLEN changes
```

## Verify

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

writes `out/game/`, `out/screenshots/` and `out/dossier.json`. The game
was playtested headlessly: all 36 campaign scenes cleared 12/12 through
the game's own click/naming API (432 differences, at least 2 of each
change type per scene), plus 72 daily/endless variants; the gull path
was tested end to end (target announced and ringed, expiry erases the
change from both pictures with combo/clock penalty and a shorter next
countdown, scene still completable after steals, all-stolen finish,
GULL DENIED +200, steal lands during the naming verdict); plus
wrong-click, hint and timeout paths, in Node and in headless Chrome,
with 0 console errors.

MIT licensed — see `LICENSE`.
