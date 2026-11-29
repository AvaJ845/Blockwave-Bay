# Architecture

**BLUF:** Everything lives in `index.html`: CSS HUD (top), DOM (HUD, title), one `'use strict'` IIFE script. World is generated once from a seeded RNG, batched into a few static meshes, then a single `requestAnimationFrame` loop runs `update(dt)` (or `titleUpdate(dt)`), `updateSky(dt)` and renders. dt is clamped to 0.05 s. Line numbers are as of v2.1 and will drift.

## Code map
| Section (approx line) | Key functions / objects | Notes |
|---|---|---|
| renderer (160) | `renderer`, `scene`, `camera`, `resize` | DPR capped 1.5 touch / 2 desktop; no AA on touch |
| seeded RNG (170) | `mulberry(20261129)`, `R`, `pick` | City layout deterministic; `mr`=Math.random for runtime |
| textures / materials (179-222) | `noiseTex`, `facadeTex`, `toTex`, `M`, `facadeMats`, `neonMats` | Canvas pixel textures, nearest filtering |
| lights & sky (223) | `hemi`, `sunL`, `sky` ShaderMaterial (`skyU.top/hor`), `sunDisk`, `starPts` | Gradient sky sphere follows camera |
| ground (241) | `sandBox`, `roadP`, `water`, lane dash InstancedMesh | |
| static batching (254) | `addStatic(geo,mats,slotOf)`, `flushStatic()`, `mergeColored(parts)` | Merges by material set into one Mesh with groups; `mergeColored` builds vertex-colour geometry for cars/peds |
| buildings / world gen (274) | `addBuilding`, `addNeon`, `addAC`, `addSign`, `palm`, `SPECIAL`, `SPOT` | Lot types: bank, garage, police, depot, park, parking, towers, small blocks. `buildings[]` = AABBs for collision |
| minimap (335) | `mapOff` | Pre-rendered offscreen canvas |
| cars (340) | `makeCar`, `carGeo`, `removeCar`, `placeOn`, `reroute`, `neighbors`, `nearestNode`, `spawnTraffic` | Road graph nodes = grid intersections (0..N)^2 |
| people (375) | `makePerson`, `animPerson`, `spawnPed`, `pathPos`, `lotPath` | Peds walk the perimeter of a lot |
| player (398) | `player` | Same person rig + car ref, hurt knockback |
| blocks (403) | `blocks` Map (`"x,y,z"` keys), `blockMesh` InstancedMesh, `rebuildBlocks`, `hl` | Full rebuild on every edit |
| markers & pickups (415) | `makeMarker`, `MK`, `pickups[]` | 14 street gems, 7 roof gems |
| game state & save (429) | `load()`, `save()`, `spawnPlayerAt` | See save format |
| audio (449) | `initAudio`, `blip`, `resumeAudio`, `updateAudio` | Oscillators only |
| input (460) | key/pointer handlers, `joy`, `look`, `holdBtn`, `releaseInput`, `selectBlock` | Pointer lock on desktop; touch split left 45% joystick / rest look; edge guard |
| helpers (499) | `PT()`, `visible()`, `toast()`, `addStars()` | |
| collision (507) | `nearBoxes`, `hitBox`, `circleBox`, `collideStatic`, `carCollisions` | Player = AABB vs boxes; cars = circle r 1.45 vs AABBs and blocks at y 0-1 |
| AI driving (530) | `aiDrive`, `blockedAhead`, `trafficAI`, `policeAI`, `spawnPolice` | Police: direct pursuit < 32 m, else greedy node walk toward player |
| player on foot / driving (559, 583) | `walkPlayer`, `drivePlayer`, `toggleCar(force)` | |
| peds (610) | `updatePeds`, `respawnPed` | Modes walk / flee / ko |
| wanted (627) | `updateWanted`, `busted` | Spawning, evasion, bust timer, light bar flash |
| missions (643) | `updateMissions` | Garage, delivery, heist state machine |
| pickups / upkeep (663, 670) | `updatePickups`, `upkeep` | Upkeep every 0.5 s: spawn/despawn traffic, drop far parked cars |
| build actions (677) | `computeAim`, `act('place'|'break')` | Ray vs ground, building AABBs, block InstancedMesh; reach 8 m |
| camera (699) | `updateCamera` | Orbit with building occlusion pull-in, auto-follow behind car |
| sky update (715) | `updateSky` | Hour, sun/moon, fog, window emissive, neon, stars, water scroll |
| HUD (732) | `drawMap`, `updateHUD`, `setText/setHTML` cache | Objective text, hint, buttons |
| main loop (776) | `update`, `titleUpdate`, `loop`, `start` | |

## Key constants
| Name | Value | Meaning |
|---|---|---|
| `B` | 44 | Block pitch (m) |
| `RW` | 12 | Road width |
| `N` | 8 | Blocks per side; city = 352 m |
| `LANE` | 3 | Lane offset from road centre |
| `LO`/`HI` | -40 / 392 | World clamp |
| Walk / run / joystick | 4.3 / 7.6 / 7 x mag m/s | Jump vy 8.6, gravity 26 |
| Player car | accel 15(1-v/42) | Asymptote 42 m/s (151 km/h); reverse cap 11 |
| Traffic / police patrol | 11 / 13 m/s | |
| Police chase | 18 + 3.5 x stars | 35.5 m/s at 5 stars |
| Police count | min(6, stars + (stars>=3)) | Spawn 75-150 m away, cd max(0.8, 2.6-0.35 x stars) s |
| Evade | 5 + 1.5 x stars s | No cop within 55 m; lose 1 star |
| Bust | 2.2 s close | On foot < 4.8 m; in car < 6.2 m and speed < 2.5 |
| Busted fine | max($100, 10%) | 3 s overlay, respawn Bay PD, heistCd >= 30 |
| Star cooldowns | ram cop 3 s, hit ped 4 s | |
| Delivery | timer d/13+16 s | Pay round((150 + 2.2d + 10 x timeLeft)/10)x10 |
| Heist | crack 6 s within 4.2 m | Abandon > 30 m (cd 8 s); 3 stars; pay 2500 + 500 x stars; cd 60 s |
| Plates | $400 | Clears stars at garage, cd 4 s |
| Gems | $100 street / $500 roof | Respawn 120 s |
| Day | 0.05 h per s | 8 min per day; starts 17:18 |
| Traffic | 26 target | Despawn > 210 m unseen; parked removed > 240 m |
| Peds | 34 | Render cull 80 m, respawn > 150 m |
| Blocks | `MAXB` 4096 | y 0-90 |
| Rates | map 20 Hz, aim 15 Hz, save <= every 4 s when dirty | |

## Per-frame order (`update(dt)`)
1. Bust timer tick; on expiry hide overlay, respawn at `SPOT.police`.
2. `drivePlayer` or `walkPlayer`.
3. AI for every non-player car: `trafficAI` / `policeAI` / parked coast.
4. `carCollisions`, then `collideStatic` + mesh sync per car; player follows car.
5. `updatePeds` -> `updateWanted` -> `updateMissions` -> `updatePickups` -> `upkeep`.
6. Marker spin/visibility; `updateCamera`; `computeAim` (15 Hz); `updateHUD` (map 20 Hz); `updateAudio`.
7. Save if dirty and cooldown elapsed.
Then `loop` runs `updateSky(dt)` and `renderer.render`. Title screen runs `titleUpdate` (traffic, peds, orbit camera).

## Save format
`localStorage['blockwave_v1'] = {"cash": number, "blocks": [[x, y, z, colourIndex], ...]}`. `load()` clamps cash to 0..1e9, drops non-integer or out-of-range blocks (y 0-90, |x|,|z| <= 2000), wraps colour index into 0..5, caps at 4,096; any exception yields an empty world. Saved on change (throttled), `pagehide`, and `visibilitychange` hidden.

## v3.0 additions
| System | Functions / state | Notes |
|---|---|---|
| Pause and lifecycle | `pause`, `resume`, `paused`, `frozen`, `lockedAt`, `wasLocked` | Loop skips `update` and renders once when paused; AudioContext suspended; unlock events the game caused itself are ignored |
| Interact | `interact` | Job rings, then garage shop (on foot, ground level, Heat 0), then `toggleCar` |
| Garage shop | `up {engine, armor}`, `ENG_COST`, `ARM_COST`, `ARMOR`, `openShop`, `renderShop`, `buy`, `shopCar` | Engine raises the top-speed asymptote 42 + 6 x tier; armor scales `damageCar` |
| Car damage | `c.hp`, `c.wrecked`, `damageCar`, material `VCW` | Wall hits above 10 m/s and player car collisions above 6 m/s |
| Heat | `updateWanted`, `lastSeen`, `seenNow`, `hasLOS`, `segBox`, `spawnRoadblock`, `policeSerial` | LOS = 2D segment vs ground-building AABBs (`groundB`, built lazily) |
| Police | `policeAI`, `navStep`, `c.role`, `c.flank`, `c.wander` | Roles 0 chase lead point, 1 cut off ahead, 2 flank |
| Traffic | `trafficAI`, `resv`, `c.heldK` | Node reservation, key `i*16+j`, released 8 m into the next segment |
| Missions | `startDelivery`, `startHeist`, `chain`, `chainT` | Press-to-start; heist completes only at Heat 0 |
| Particles | `poof`, `updateParts`, `partMesh` (160 instances) | Pedestrian pops, sparks, block debris |
| Blocks | `bkey` (integer), `addBlock`, `removeBlock`, `writeInst`, `bb`, `voxelRay` | Swap-remove keeps the instance buffer dense |
| Gamepad | `gp`, `pollPad` | Standard mapping; polled every frame, including while paused (Start) |
| Perf | `MAXDPR`, `dpr`, frame-time averaging in `loop` | Pixel ratio steps 0.25 every 90 frames between 1.0 and max |

Save format (v3): `{"cash": n, "up": {"engine": 0-3, "armor": 0-2}, "blocks": [[x, y, z, colourIndex], ...]}`. Older saves without `up` load with no upgrades.
