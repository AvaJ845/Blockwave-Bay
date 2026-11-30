# Blockwave Bay

**BLUF:** An original voxel open-world sandbox that runs in any modern browser with no build step and no third-party requests. Sunset island city, traffic, Heat (wanted level) and police chases, delivery and bank jobs, a garage shop, rooftop gems, and block building. Desktop (mouse + keyboard), phone (touch) and game controllers are all supported.

## Play
- **Hosted:** https://avaj845.github.io/Blockwave-Bay/ — GitHub Pages serving `main`, no build step. Anyone can open it.
- **Local:** serve the folder (`npx serve .`) and open the URL. `index.html` loads `vendor/three.min.js` from the same folder; fonts are embedded. Works offline once loaded.

## Controls
| Action | Desktop | Touch | Controller |
|---|---|---|---|
| Move / steer | WASD or arrows | Left thumb (floating joystick) | Left stick |
| Look | Mouse (click to lock) | Right thumb drag | Right stick |
| Run | Shift | Push joystick further | Push stick further |
| Jump / handbrake | Space | JUMP (BRAKE in a car) | A |
| Gas / brake (in car) | W / S | Joystick up / down | RT / LT |
| Use: cars, jobs, garage shop | E | USE | X |
| Break / place block | Left / right click (Q / F) | BREAK / BUILD | LB / RB |
| Block colour | 1-6, mouse wheel | Tap the swatch | Y |
| Pause | P or Esc | Pause button (top left) | Start |

The game pauses itself when the tab is hidden, the window loses focus, or the mouse lock is released.

## Features
- 8x8 block island city. Seeded: a `?seed=` link reopens the exact same layout; otherwise your city is yours (picked once, remembered) until you choose "New city" in the pause menu. Beaches, parks, parking lots, neon.
- Traffic on a road-node graph with one-car-at-a-time intersections. Pedestrians dodge speeding cars.
- **Heat 0-5:** rises when you hit pedestrians, ram or steal police cars, or are seen jacking a car. Cops see you only with line of sight, radio your last known position, split into chase / cut-off / flank roles, and set roadblocks at Heat 3+. Lose them, or pay $400 at the garage.
- **Jobs (press USE in the ring):** delivery (yellow **D**, timed, chain bonus +25% per consecutive job) and bank heist (red **$**: alarm trips, 3 Heat, cash only lands at the garage once Heat is 0).
- **Stunts:** any airtime over half a second - a jump, a rooftop fall, or off a ramp you built - pays out on landing (up to $500). Best-ever airtime is tracked and called out with its own toast.
- **Fresh Coat Garage (green G):** clears Heat for $400; on foot with no Heat, opens the shop: engine tunes (top speed 42 to 60 m/s), armor (crash damage to 35%), repairs.
- Car damage: hard crashes wear the car down; at 0% it is wrecked.
- 14 street gems ($100) and 7 rooftop gems ($500, reach by stacking blocks).
- Block building: up to 4,096 blocks, 6 colours, solid to cars and players, saved locally. Glass is actually see-through; Gold and Neon actually glow, brighter after dark.
- **Share this city (pause menu):** copies a link that reopens your city, and - if you've built anything - your build too, plus a screenshot. Opening someone else's link shows their build for that visit only; your own save is never overwritten.
- Day/night cycle, gradient sky, lit windows, neon. WebAudio engine and siren synthesis.
- Pause menu: resume, sound, how to play, share this city, new city.
- Save in `localStorage` key `blockwave_v1` (cash, upgrades, best stunt, blocks).

## Repo layout
| Path | What |
|---|---|
| `index.html` | The whole game: CSS (with embedded fonts), HUD markup, one IIFE script |
| `vendor/three.min.js` | three.js r128 (MIT, see `vendor/three.LICENSE`) |
| `tests/` | Playwright verification scripts and harness |
| `docs/ARCHITECTURE.md` | Code map, constants, per-frame order, save format |
| `docs/REVIEW.md` | All review findings with before/after numbers and what is still open |
| `docs/FELLOWS-ROAST.md` | Five-specialist review (interface, AI, privacy, App Store, performance) and the fixes |
| `docs/IOS-PORT.md` | What a native iOS release still needs |
| `docs/TESTING.md` | How to run tests and the latest results |
| `CHANGELOG.md` | Version history |
| `CONTRIBUTING.md` | Branches, PR checklist, release steps |

## Tests
```
npm i                                   # three@0.128.0 for the harness
npm i -g playwright && npx playwright install chromium   # if not installed
npm test
```
Details and caveats: [docs/TESTING.md](docs/TESTING.md).

## Credits
three.js (MIT). Bungee and Inter fonts (SIL Open Font License), embedded from Fontsource.
