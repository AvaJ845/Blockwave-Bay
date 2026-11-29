# Changelog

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
