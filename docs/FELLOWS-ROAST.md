# Fellows Roast

**BLUF:** Five specialist reviewers (role-based, not real people) roasted v2.1 on 2026-11-29. Grades ranged from C- to B, and App Store rejection risk was rated High. v3.0 fixes every finding that can be fixed in a browser game. The native-only items (Game Center, iCloud saves, haptics, a native shell) are scoped in [IOS-PORT.md](IOS-PORT.md).

| Fellow | Grade (v2.1) | Headline |
|---|---|---|
| Human Interface Design | C- | Tap targets fixed, but no pause, title clipped in landscape, wanted level shown by colour alone, nothing for VoiceOver |
| Machine Learning & AI | C- | Steering rules on a lattice; cops trail in a single file and see through buildings; ML would be overkill |
| Privacy & Security | B | No exploitable bugs; CDN without integrity check, Google Fonts leaks player IPs, owner email in git history |
| App Store & Ecosystem | Risk: High | Web wrapper with nothing native, breaks offline, vocabulary too close to a famous franchise |
| Performance & Scalability | C+ | GPU fine; CPU spent on per-object draws, string-key GC churn, 4,096-instance raycast, no frame cap |

## Findings and what v3.0 did
### Human Interface Design
| Finding | v3.0 |
|---|---|
| No pause; calls/notifications keep the game running | Pause button (44 pt) and P/Esc/Start; auto-pause on hidden tab, window blur, or pointer-lock release; AudioContext suspended while paused; rendering stops while paused |
| Landscape title clipped (logo and how-to cut off) | `max-height:500px` layout: smaller logo, tighter how-to; verified at 844x390 |
| Wanted level by colour only; police dots same red as bank | "HEAT n" text label plus filled vs outline pips; police drawn as squares on the minimap in blue/white; reduced motion slows light-bar and minimap flashing |
| Nothing exposed to VoiceOver | Canvas `role=application` with label; `aria-live` on objective and toasts; `role=alert` on CAUGHT; Heat `aria-label`; sound toggle uses `aria-pressed`; colour swatch labelled with its name plus a visible caption |
| HUD hogs the screen, fixed px | Objective collapses to one line after 10 s (tap to pin open); key hints 13 px. Dynamic Type not supported in a web canvas game (documented) |
| No haptics on web | Screen-edge flash on heat gain, heavy crash, CAUGHT, payouts |

### Machine Learning & AI
| Finding | v3.0 |
|---|---|
| Cops have no tactics, trail in one line | Roles per cruiser: 0 chase the predicted position (lead = distance / speed, capped 2 s), 1 cut off the road ahead, 2 flank on a parallel street |
| Direct chase ignores buildings (ram-reverse loop) | Beeline only with line of sight (segment vs building AABB test); otherwise node navigation; nav state reset when leaving direct chase |
| Perception is distance only | Seen = within 12 m, or within 75 m with line of sight. Cops go to the last known position, then search nearby nodes. Heat gain radios your position |
| No intersection rules | One car at a time per intersection (reservation map); waiting cars stop short of the junction; 4 s deadlock override kept |
| Pedestrians barely react | Pedestrians step toward the lot interior when a car above 8 m/s heads at them; fleeing drivers run for 2.5 s instead of 5 |
| Difficulty is just speed | Speed raised (24 + 3.6 x Heat, 42 m/s at 5) and tactics scale: roadblocks from Heat 3 (every 30 s down to 14 s) |
| ML | Not added, as recommended |

### Privacy & Security
| Finding | v3.0 |
|---|---|
| three.js from CDN without SRI | Vendored as `vendor/three.min.js`, same origin; no CDN request at all |
| Google Fonts leaks IP/referrer | Bungee and Inter embedded as base64 WOFF2; no request to Google |
| No CSP | The artifact host enforces a CSP; a meta CSP placed in `<body>` is ignored by browsers, so none added. Use a header CSP if self-hosting |
| Owner email in git history | New commits use the GitHub no-reply address. Rewriting existing history needs a force push; recommended before making the repo public (see below) |
| Test harness trusts global npm | Documented; local `npm i -D playwright` is preferred and tried first |
| XSS, save tampering, permissions | Checked by the fellow: no attacker-controlled HTML; tampering is single-player cheating only; shop buttons are built with `textContent` |

To scrub the email before going public: `git filter-repo --mailmap` mapping the old address to `AvaJ845@users.noreply.github.com`, then a force push.

### App Store & Ecosystem
| Finding | v3.0 |
|---|---|
| Breaks offline, remote code | three.js and fonts are local; nothing is fetched from third parties |
| Franchise-adjacent vocabulary | "Wanted stars" renamed **Heat**; "BUSTED" renamed **CAUGHT**; pedestrians no longer ragdoll, they pop into blocks ("poof") |
| No lifecycle handling | Pause and audio suspend on background or interruption |
| No native expectations | Controller support via the Gamepad API (stand-in for GCController). Game Center, iCloud, haptics and ProMotion tuning need a native shell: see IOS-PORT.md |
| Age rating | Cartoon impacts with block "poof" effect, crime themes: answer the questionnaire as infrequent/mild cartoon violence (likely 12+) |

### Performance & Scalability
| Finding | v3.0 |
|---|---|
| String `bkey` churn (111 KB/frame at 4,096 blocks) | Integer keys; per-car block checks skipped unless the car is inside the blocks' bounding box |
| Aim raycast scans all 4,096 instances | Voxel-grid DDA traversal (Amanatides-Woo), at most 96 steps |
| Every place/break re-uploads all instances | Incremental add (append) and remove (swap with last) |
| No frame cap or idle throttle | Title screen capped near 30 fps; rendering stops while paused; adaptive pixel ratio (1.0 to 1.5 on phones) from measured frame time |
| Peds culled from the player, not the camera | Peds and cars culled by camera distance, so the title flyover no longer draws all of them |
| Additive beams double-sided | Single-sided |
| Cars/peds still one draw each | Open: full instancing of cars and pedestrians is the next perf step (est. 40 draws total) |
| Blocks drawn as full cubes | Open: 16x16x16 chunk meshing with hidden-face removal |

## Measured after v3.0
See [TESTING.md](TESTING.md). Draw calls 156 title / 134 to 145 street; no page errors.
