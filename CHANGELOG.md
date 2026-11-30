# Changelog

## v3.3 (2026-11-29)
**BLUF:** "Share this city" now shares your build too, not just the city it's built in.

- Shareable builds: the `?seed=` link now also carries a `?build=` when you've placed anything, packed compactly (6 bytes/block, base64url) rather than as plain JSON. Opening someone else's build link shows it for that visit only - your own save is read back and rewritten unchanged on every autosave while viewing one, so a friend's link can never overwrite what you've actually built. A "SHARED BUILD" toast replaces the normal welcome message in that state.
- `README.md` brought up to date: the live Pages URL, the seed/share system, stunt scoring, and glass/glow block materials are now all documented there (they'd shipped in earlier releases without a README update).
- Two new permanent tests (`V22`, `V23`) cover the encode/decode round-trip and the own-save-protection path end to end.

## v3.2 (2026-11-29)
**BLUF:** First release built through the documented `feature/` -> `develop` -> release PR workflow. Closes two more Fellows-roast findings: block materials now match their names, and the gamepad stops polling at full rate while paused.

- Glass/Gold/Neon block materials: blocks now render across three InstancedMesh pools (solid / glass / glow) instead of one. Glass is actually transparent; Gold and Neon actually glow, brighter at night via the same `nightF` hookup the buildings already use. `ci` still indexes `BLOCKS` 0-5 directly, so existing saves are unaffected.
- Gamepad poll throttle: `pollPad(dt)` ran every animation frame even while paused, solely to catch the unpause button edge. Now throttled to ~8 Hz in that state; full rate during actual gameplay.
- Process: this is the first release where the code change went through a real `feature/` branch and PR into `develop` (PR #1) rather than straight to `main`.

## v3.1 (2026-11-29)
**BLUF:** First release with a real public link. Ships the page itself correctly, adds a shareable city seed, and lands the first new gameplay feature since v3.0.

- Fix: `index.html` now ships as a real document (`<!doctype>`, `<html lang>`, `<meta charset>`, `<meta viewport>`, `<head>`/`<body>`). The Playwright test harness no longer has to inject this before testing, so test results now reflect the file that actually ships.
- Shareable cities: a `?seed=` link reopens the same city layout; the seed is otherwise persisted per browser (an existing save keeps its original city). Pause menu's "Share this city" copies the link and shares/downloads a screenshot (`preserveDrawingBuffer` on the renderer). "Start over" is now "New city" and rerolls the seed.
- Missions generalized: `startDelivery`/`startHeist` now return objects exposing `tick(dt)`/`hud()`; `updateMissions`/`updateHUD` dispatch through those instead of branching on `mission.type`, so a future third mission type (e.g. a race) doesn't require touching either function.
- Added stunt/jump scoring: airtime off anything (a jump, a rooftop fall, or a ramp built from blocks) pays out on landing above a 0.5s threshold, capped at $500. Best-ever airtime (`bestJump`) persists in the save and calls out a new record.
- Branching workflow adopted: `develop` integration branch, feature branches, release PRs into `main` (see CONTRIBUTING.md). This release itself predates that process being followed end-to-end - see CONTRIBUTING.md's note on the gap.
- Published: GitHub Pages now serves `main` at https://avaj845.github.io/Blockwave-Bay/ - the first link anyone can open without being added to a share list.

## v3.0 (2026-11-29)
**BLUF:** Fixes every browser-fixable finding from the five-fellow roast ([docs/FELLOWS-ROAST.md](docs/FELLOWS-ROAST.md)) plus gameplay round 2. No third-party requests; pause and interruptions handled; smarter police and traffic; a reason to spend cash.

Gameplay
- Wanted level renamed **Heat** (HEAT n label + filled/outline pips); BUSTED renamed **CAUGHT**.
- Police speed 24 + 3.6 x Heat (42 m/s at 5). Caught when slow near a cruiser, when two cruisers box you in, or when your car is wrecked.
- Roadblocks (two cruisers across the road ahead) from Heat 3, every 30 s down to 14 s.
- Car damage and wrecks; repairs at the garage.
- Car theft raises Heat by 1 when a pedestrian (28 m) or cop (50 m) witnesses it. Pedestrian hits: Heat cooldown 4 s to 1.5 s.
- Jobs start with USE (E / USE / X) instead of on walk-in.
- Bank job: alarm at 2 s (Heat 2), Heat 3 when cracked, cash only lands at the garage at Heat 0; pays $2,500; cooldown 240 s.
- Delivery timer d/20 + 10 s (was d/13 + 16); chain bonus +25% per consecutive delivery within 45 s.
- Garage shop: engine tunes ($1.5k/$4k/$9k, top speed 42 to 60 m/s), armor ($2k/$5k, crash damage 60%/35%), repairs ($150).
- Pedestrians pop into blocks when hit (no ragdoll); sparks on crashes; block debris on break.
- Parked cars respawn in their lots when out of view.

AI
- Police roles: chase predicted position / cut off ahead / flank. Line-of-sight checks for both seeing and beelining; last-known-position search; heat gain radios the player's position.
- Traffic: one car at a time per intersection (reservation map).
- Pedestrians step aside from speeding cars.

Interface and accessibility
- Pause menu (resume, sound, how to play, start over) with pause button, P/Esc, controller Start; auto-pause on hidden tab, window blur, pointer-lock loss; audio suspended and rendering stopped while paused.
- Landscape title layout; objective collapses after 10 s (tap to pin); edge-flash feedback; ARIA roles, labels and live regions; colour swatch caption; police as squares on the minimap; reduced motion slows flashing.
- Controller support (Gamepad API).
- USE button replaces CAR on touch; sound toggle moved into the pause menu.

Privacy and offline
- three.js vendored to `vendor/three.min.js`; Bungee and Inter embedded as base64 WOFF2. No CDN or Google requests.
- Commits now use the GitHub no-reply address.

Performance
- Integer block keys; block-collision checks gated by the blocks' bounding box.
- Voxel DDA aim raycast; incremental block add/remove.
- Title screen capped near 30 fps; adaptive pixel ratio; peds and cars culled by camera distance; single-sided marker beams.

Fixes found while testing
- Garage shop hint and USE no longer trigger from rooftops.
- The game no longer re-pauses right after resume when the browser reports its own pointer-lock release late.
- Exiting a car avoids spawning inside another car.

Tests: new T11-T17 (pause, shop, wreck, roadblock, voxel ray, particles, heat label); T5/T6 updated for witnesses and press-to-start; harness serves `vendor/three.min.js`.

## v2.1 (2026-11-29)
**BLUF:** Review pass. Three low-risk input/audio fixes, a runnable test harness, and full docs. No gameplay or visual changes.

Code (`index.html`):
- Fix: window `blur` now releases all input via new `releaseInput()` (keys, JUMP/BRAKE hold, mouse drag, look touch, joystick + knob/joystick DOM). Previously only keyboard keys were cleared, so a held joystick or BRAKE could stick after an app switch or notification.
- Fix: `visibilitychange` saves immediately when the page is hidden (iOS does not reliably fire `pagehide`) and resumes the `AudioContext` when visible again. New `resumeAudio()` also runs on any pointer/key down (capture phase), so sound recovers after iOS interrupts or suspends the context.
- Fix: the "Steal / Drive the ..." hint no longer shows when the player is at y >= 2 (rooftop / block tower). `toggleCar()` refuses entry above y = 2, so the hint promised an action that did nothing.

Tooling:
- `tests/instrument.js` builds `tests/inst.html` (exposes `window.__g`).
- `tests/lib.js` shared harness: resolves three.js (`THREE_JS` env or `node_modules/three`), finds Playwright locally or globally, routes cdnjs to the local copy, blocks fonts.
- `package.json` (devDependency `three@0.128.0`; scripts `test`, `test:main`, `test:edge`, `instrument`), `.gitignore`.
- `verify.js` T1 now polls until the bust timer ends (the old fixed 3.6 s wait measured before respawn on slow headless renderers); T8 skips `display:none` swatches; outputs go to `tests/out/`.
- `verify-edge-cases.js` adds V21a (blur releases joystick) and V21b (no car hint on rooftops).

Docs: README rewrite, `docs/ARCHITECTURE.md`, `docs/REVIEW.md`, `docs/TESTING.md`, this file.

## v2 (2026-11-29)
**BLUF:** Fixes from a three-reviewer review (game design, mobile UX/HIG, perf/bugs), each verified with Playwright. Draw calls cut ~5x; phone layout fixed.
- Save loading hardened: field validation, colour index clamp, try/catch fallback to an empty world. A block without a colour index previously hung the game on LOADING.
- `busted()` ejects the player via `toggleCar(true)` before setting `bustedT` (the old order made `toggleCar` early-return, leaving the player in the car). Respawn at Bay PD; bank lockdown >= 30 s after a bust.
- Removal loops iterate a `slice()` copy (removing while iterating skipped cars).
- Static batching: `addStatic`/`flushStatic` merge buildings, neon, lot slabs, grass, parking, umbrellas into one mesh per material set. Cars merged to vertex-coloured geometry (2 draws, +2 police light bars); pedestrians 5 draws.
- Pedestrian render cull at 80 m, pickup cull at 120 m; cached `prefers-reduced-motion`; aim raycast throttled to 15 Hz.
- Phone layout: landscape `#tr` row-reverse and 96 px map, 44 pt+ targets (52 px swatch, 44 px mute), single swatch that cycles colour on touch, edge guard (22 px sides, 36 px top) to leave iOS system gestures alone, 13 px minimum text, toast moved to 38% height.
- Result: draw calls 1,624 -> 257 (title), 821 -> 152 (street); 0 landscape overlaps; no page errors.

## v1 (2026-11-29)
Initial build: island city, traffic and police AI, wanted stars, delivery and heist jobs, garage, gems, block building, day/night sky, WebAudio, local save, desktop and touch controls.
