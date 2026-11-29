# Review

**BLUF:** v2 fixed every confirmed crash/stuck/layout/perf finding from the three-reviewer review; draw calls dropped ~5-7x and phone layout is clean. v2.1 adds three input/audio fixes. What remains is gameplay balance (cops never catch a fast car, free car theft, generous auto-start heist, nothing to spend cash on) plus a few perf/GC items.

## Findings: before (v1) and after (v2 / v2.1)
| Finding | v1 measured | Verdict | After |
|---|---|---|---|
| Busted while driving leaves player in car (bustedT set before `toggleCar`, which early-returns) | In car, 226 m from PD | Confirmed | Fixed v2: ejected, respawn 0 m from PD |
| Landscape 844x390 HUD overlaps | 5 (#cash/#stars under #pal, #mute under #bBreak/#bPlace, #clock under #bBreak) | Confirmed | 0 |
| Draw calls (iOS target < 150) | 1,624 title / 821 street | Confirmed, worse than estimated | 257 / 152 (v2), 221 / 111 (v2.1 run) |
| Player vs police speed | 33.7 vs 35.5 m/s at 5 stars | Partly true | Open. Code check: player asymptote 42 m/s, so a straight road always escapes |
| Civilian car theft gives 0 stars | 0 | Confirmed | Open |
| Heist auto-starts, $4,000, clears stars, 60 s cd | As stated | Confirmed | Open |
| Only 2 cash sinks (plates, fine) | 2 | Confirmed | Open |
| Tap targets < 44 pt | Palette 26x26, mute 85x21 | Confirmed | None (swatch 52, mute 44) |
| Edge touch grabs joystick (iOS swipe-back) | 3 px grabbed | Confirmed | Ignored (22 px sides, 36 px top) |
| Fonts 11-12 px; portrait toast overlaps HUD | Yes | Confirmed | 13 px min; no overlap |
| Corrupt save hangs on LOADING | Hung | Confirmed | Loads |
| Removing cars while iterating skips | Code only | Confirmed by reading | Fixed (`slice()`) |

## v2.1 review (this pass)
Claims above were re-checked against the code and re-measured (see TESTING.md). One test artifact found: the old T1 read player position after a fixed 3.6 s wall wait, which on SwiftShader is before the 3 s game-time respawn, so it always reported ~226 m. Now polls `bustedT`.

| New finding | Severity | Status |
|---|---|---|
| `blur` cleared keys only; joystick, BRAKE/JUMP hold and look touch could stick after app switch | Med (touch) | Fixed: `releaseInput()` |
| AudioContext never resumed after iOS suspends/interrupts it; save only on `pagehide` (unreliable on iOS) | Med (iOS) | Fixed: `resumeAudio()` on visible + any input; save on hidden |
| Car hint shows on rooftops though `toggleCar` refuses above y = 2 | Low | Fixed |
| Parking-lot cars removed beyond 240 m are never respawned; city empties of parked cars over a session | Low | Open |
| Car exit placement tests only buildings/blocks, not other cars | Low | Open |
| Pickups (21) and markers (4 x 3) are separate meshes, ~30 draws when near | Low (perf) | Open |

## Open issues, ranked
| # | Issue | Proposed fix |
|---|---|---|
| 1 | Cops cannot catch a car at full speed; bust needs speed < 2.5 | Police v = 24 + 4 x stars (44 at 5) with catch-up boost when > 60 m; at 4+ stars add roadblocks (parked cruisers across a lane ahead on the player's road); bust if speed < 6 while touching a cruiser for 1.5 s |
| 2 | Stealing a civilian car is free | +1 star if a ped is within 25 m or a car is within 40 m (witness), else 0; flee ped already spawned |
| 3 | Heist auto-starts and is generous | Press-to-start prompt (E / CAR) in the ring; payout 1500 + 400 x stars; 3 stars at crack rising to 4 after 20 s; cooldown 180 s |
| 4 | No cash sinks | Garage shop: engine tiers (+4 m/s top speed, $1.5k/$4k/$9k), respray without star clear, block packs; safehouse that sets respawn |
| 5 | No pause menu | Esc / pause button: pauses `update`, shows controls, mute, reset save; auto-pause on `visibilitychange` |
| 6 | Police stale nav node after `reroute`/chase toggles | Clear `c.nav`/`prevNav` when chase starts and when distance to `nav` grows for > 2 s |
| 7 | Ped-hit stars: `hitCd` 4 s gates stars only | Add 1-star cap per 10 s for repeat ped hits and a cash penalty to make it a cost |
| 8 | Aim raycast is AABB + three.js raycast; block keys are strings | DDA voxel walk over the `blocks` grid; integer keys `(x+2048)*2^20 + y*4096 + (z+2048)` to cut GC |
| 9 | Per-frame DOM writes (`hidden`, classList, style) and `PT()` allocations | Cache last values like `setText`; reuse a single PT object |
| 10 | Parked cars never respawn | In `upkeep`, refill `parkSpots` lots > 120 m away and out of view |
| 11 | Pickups/markers not batched | InstancedMesh for gems; merge marker parts |
