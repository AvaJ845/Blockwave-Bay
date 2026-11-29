# Blockwave Bay

**BLUF:** An original voxel open-world crime sandbox that runs in any modern browser from one file (`index.html`, three.js r128, no build step). Sunset island city, traffic, wanted stars and police chases, delivery and bank jobs, rooftop gems, and block building. Desktop (mouse + keyboard) and phone (touch) are both first-class.

## Play
- **Hosted:** published as a private claude.ai artifact. The link only works for people the owner has shared it with (page menu: Share).
- **Local:** open `index.html` in a browser, or serve the folder (`npx serve .`) and open the URL. Needs network access to cdnjs (three.js) and Google Fonts (falls back to system fonts).

## Controls
| Action | Desktop | Touch |
|---|---|---|
| Move / steer | WASD or arrows | Left thumb (floating joystick, left 45% of screen) |
| Look | Mouse (pointer lock; click canvas to lock) | Right thumb drag |
| Run | Shift | Push joystick further |
| Jump / handbrake | Space | JUMP (becomes BRAKE in a car) |
| Enter / steal / exit car | E | CAR |
| Break block | Left click or Q | BREAK |
| Place block | Right click or F | BUILD |
| Block colour | 1-6, mouse wheel | Tap the swatch to cycle |
| Sound | SOUND button | SOUND button |

## Features
- 8x8 block island city, seeded generation (same city every load), beaches, parks, parking lots, neon.
- Traffic AI on a road-node graph; police patrol, chase and bust; 0-5 wanted stars with line-of-sight evasion.
- Jobs: delivery (yellow **D**, timed, pays by distance and time left), bank heist (red **$**, crack the vault, escape to the garage).
- Fresh Coat Garage (green **G**): heist drop-off; clears stars for $400.
- 14 street gems ($100) and 7 rooftop gems ($500, reach by stacking blocks); respawn after 120 s.
- Block building: up to 4,096 blocks, 6 colours, drivable collision, saved locally.
- Day/night cycle (8 real minutes per day) with gradient sky, stars, lit windows, neon at night.
- WebAudio engine and siren synthesis; no audio files.
- Progress (cash + blocks) saved to `localStorage` key `blockwave_v1`.

## Repo layout
| Path | What |
|---|---|
| `index.html` | The whole game: CSS HUD, DOM, and one IIFE script |
| `tests/` | Playwright verification scripts and harness ([docs/TESTING.md](docs/TESTING.md)) |
| `docs/ARCHITECTURE.md` | Code map, constants, per-frame update order |
| `docs/REVIEW.md` | Review findings, before/after measurements, ranked open issues |
| `docs/TESTING.md` | How to run tests and the latest results |
| `CHANGELOG.md` | Version history |

## Tests (short form)
```
npm i                         # three@0.128.0 for offline test runs
npm i -g playwright && npx playwright install chromium   # if not already installed
npm test
```
Details and caveats: [docs/TESTING.md](docs/TESTING.md).
