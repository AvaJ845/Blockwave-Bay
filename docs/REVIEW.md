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

## v3.0 status of the open issues above
All eleven v2.1 open issues are fixed in v3.0 except #11 (pickups and markers not batched). See [FELLOWS-ROAST.md](FELLOWS-ROAST.md) for the five-fellow review and CHANGELOG.md for details.

## Open issues, ranked (after v3.0)
| # | Issue | Proposed fix |
|---|---|---|
| 1 | Cars and pedestrians still one draw call per part (about 70-90 draws near traffic) | InstancedMesh per car part with instanceColor; 5 instanced meshes for pedestrians (est. 40 draws total) |
| 2 | Blocks drawn as full cubes, never culled | 16x16x16 chunk meshes with hidden-face removal; rebuild only the edited chunk |
| 3 | Native-only expectations (Game Center, iCloud, haptics, native shell) | See [IOS-PORT.md](IOS-PORT.md) |
| 4 | Owner email in early commits | `git filter-repo --mailmap` to the no-reply address and force push before making the repo public |
| 5 | Text sizes are fixed px (no Dynamic Type) | rem-based HUD tied to `-apple-system-body` in a native shell |
| 6 | Pickups and markers are separate meshes (~30 draws when near) | InstancedMesh for gems; merge marker parts |
| 7 | Save is plain JSON (53 KB at 4,096 blocks) | Pack blocks into an Int16Array, store as base64 (about 6x smaller) |
