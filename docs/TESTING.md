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

How it works: `instrument.js` injects `window.__g` (game state plus v3 hooks: interact, addStars, damageCar, spawnRoadblock, addBlock, removeBlock, voxelRay, blocks, up, poof, parts, pause, resume, paused, shopOpen, lastSeen, blockCount) before the final `})();</script>`. `lib.js` serves it at `http://game.test/`, serves `vendor/three.min.js` from the local three.js copy (no network needed). Chromium args: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.

**Caveat:** the software renderer is slow, and dt is clamped to 0.05 s, so game time runs at roughly 0.2x wall clock (3 s bust overlay took 17.3 s; 6 s vault crack took 26.9 s). Speed checks over fixed wall time under-read; state checks poll instead. Draw calls vary run to run (random traffic/ped placement and culling).

## Checks and last results (2026-11-29, v3.0)
| ID | Checks | Result |
|---|---|---|
| T3a / T3b | Draw calls title / street | 156 / 134-145 (v1: 1,624 / 821) |
| T1 | CAUGHT in car: ejected, respawn at PD | Out of car; 0 m from PD; heistCd 27 |
| T4 | Player top speed (6 s wall throttle) / police at Heat 5 | 35.3 / 42 m/s |
| T5 | Steal civilian car: unseen / witnessed | Heat 0 / Heat 1 |
| T6 | Heist | No auto-start; starts on USE; Heat 3 at crack; $0 while hot; $2,500 at Heat 0; cooldown 240 s |
| T7 | Places that take cash | 3 (plates, fine, shop) |
| T11 | Window blur pauses; resume works | paused, menu shown, resumed |
| T12 | Garage shop opens and sells engine tune | opened; engine 1; cash 10,000 to 8,500 |
| T13 | Car wreck | hp 0, wrecked, cannot re-enter |
| T14 | Roadblock spawn | 2 cruisers; last known position set |
| T15 | Voxel DDA ray | hit at t = 4, normal +Y; incremental remove leaves 0 |
| T16 | Particles | 28 live after two poofs |
| T17 | Heat label | "HEAT 4" |
| L1 / L1b | Corrupt save | No errors, PLAY enabled |
| T2 | Landscape 844x390 HUD overlaps (incl. pause button) | 0 |
| T8 | Visible tap targets < 44 px | None |
| T10 | Font sizes | All 13 px |
| T9 / T9b | Touch 3 px from edge grabs joystick | false / false |
| T10b | Portrait toast overlaps | None |
| V21a | Blur releases joystick (and now pauses; test resumes) | grabbed true, released true |
| V21b | No car or shop hint on rooftop | true |
| errors | Page errors desktop + mobile | None |
