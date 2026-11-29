# Blockwave Bay

An open-world voxel crime sandbox that runs in the browser: a sunset island city of blocks where you steal cars, outrun the police, run delivery jobs, crack the bank, and build with blocks.

Single file, no build step. Open `index.html` in a browser (three.js r128 loads from cdnjs).

## Controls
- **Desktop:** WASD + mouse, Shift run, Space jump/handbrake, E enter/steal car, left click break, right click place, 1–6 block colour.
- **Touch:** left thumb moves/steers, right thumb looks; CAR, JUMP/BRAKE, BUILD, BREAK buttons; tap the colour swatch to cycle blocks.

## Tests
`tests/` holds Playwright checks used during development (draw calls, busted flow, save hardening, phone layout). They expect an instrumented copy of the game that exposes `window.__g`; see the scripts for details.

## Known next steps
- Faster police, car damage, roadblocks
- Stars for any car theft; press-to-accept jobs
- Garage shop (engine upgrades, safehouse) so cash has a use
