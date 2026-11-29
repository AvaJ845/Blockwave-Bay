# Testing

**BLUF:** `npm i && npm test` runs two Playwright scripts against an instrumented copy of the game in headless Chromium (SwiftShader). Last run 2026-11-29: all checks pass for the v2.1 fixes; gameplay balance items remain as documented in REVIEW.md.

## Setup
| Need | How |
|---|---|
| Node 18+ | |
| three.js r128 | `npm i` (installs `three@0.128.0`), or `THREE_JS=/path/three.min.js` |
| Playwright + Chromium | Global (`npm i -g playwright && npx playwright install chromium`) or local (`npm i -D playwright`). `tests/lib.js` tries local, then `npm root -g` |

## Run
- `npm run instrument` - write `tests/inst.html` only.
- `npm run test:main` - `tests/verify.js` (~3 min); writes `tests/out/results.json`, `land.png`, `portrait.png`.
- `npm run test:edge` - `tests/verify-edge-cases.js` (~25 s).

How it works: `instrument.js` injects `window.__g` (player, cars, peds, stars, cash, mission, bustedT, busted, toggleCar, renderer, SPOT, joy, heistCd) before the final `})();</script>`. `lib.js` serves it at `http://game.test/`, routes cdnjs to the local three.js (no network needed), aborts Google Fonts. Chromium args: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.

**Caveat:** the software renderer is slow, and dt is clamped to 0.05 s, so game time runs at roughly 0.2x wall clock (3 s bust overlay took 17.3 s; 6 s vault crack took 26.9 s). Speed checks over fixed wall time under-read; state checks poll instead. Draw calls vary run to run (random traffic/ped placement and culling).

## Checks and last results (2026-11-29, v2.1)
| ID | Checks | Result |
|---|---|---|
| T3a / T3b | Draw calls title / street | 221 / 111 (previous run 257 / 152; target < 150 street) |
| T1 | Busted in car: ejected, respawn at PD | Out of car immediately; 0 m from PD after respawn; heistCd 27 (30 minus elapsed) |
| T4 | Player top speed (6 s wall throttle) / police at 5 stars | 33.2 / 35.5 m/s (player asymptote is 42) |
| T5 | Steal civilian car -> stars | 0 -> 0 (open issue) |
| T6 | Heist | Auto-starts on walk-in; 3 stars; 187 m to garage; pays $4,000; stars cleared; cd 60 s |
| T7 | Places that take cash | 2 (open issue) |
| L1 / L1b | Corrupt save (preSave / init script) | No errors, PLAY enabled |
| T2 | Landscape 844x390 HUD overlaps | 0 |
| T8 | Visible tap targets < 44 px | None |
| T10 | Font sizes | All 13 px |
| T9 / T9b | Touch 3 px from edge grabs joystick (synthetic / CDP) | false / false |
| T10b | Portrait toast overlaps | None |
| V21a | Blur releases joystick | grabbed true, released true (pre-fix: false) |
| V21b | No car hint on rooftop | true (pre-fix: false) |
| errors | Page errors desktop + mobile | None |
