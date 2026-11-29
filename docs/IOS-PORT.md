# iOS Port Plan

**BLUF:** The browser build is App Store-ready in content and offline behaviour, but App Review would still flag a bare web wrapper (Guideline 4.2). A native release needs a thin native shell plus the platform features below. Estimated scope: a small Swift app hosting the bundled game in WKWebView, with bridges for Game Center, iCloud, haptics and controllers.

## Must have before submission
| Item | Why | How |
|---|---|---|
| Bundle the game in the app | 2.5.2, offline | Ship `index.html` + `vendor/` in the app bundle; load with `WKWebView.loadFileURL(_:allowingReadAccessTo:)` |
| Native value beyond the web page | 4.2 minimum functionality | Game Center, iCloud saves, haptics, controller glyphs (below) |
| Lifecycle | Interruptions | Forward `sceneWillResignActive` to the page's `pause()`; `AVAudioSession` category `.ambient` so the silent switch is respected |
| Saves | `localStorage` in WKWebView can be evicted | Bridge `save()`/`load()` to CloudKit or Game Center saved games via `WKScriptMessageHandler` |
| Age rating | Questionnaire | Infrequent/mild cartoon violence, crime themes; likely 12+ |

## Should have
| Item | Detail |
|---|---|
| Game Center | Leaderboard: fastest heist (crack to cash-in). Achievements: all 7 rooftop gems, Heat 5 escape, delivery chain x5, max engine tune |
| Haptics | Core Haptics on crash, CAUGHT, payout, block place (bridge from the existing `flashFx` calls) |
| Controllers | GCController already works through the Gamepad API in WKWebView; add controller glyphs to hints |
| ProMotion | `CADisableMinimumFrameDurationOnPhone` = YES; the adaptive pixel ratio already guards thermals |

## Listing (ASO draft)
- **Name:** Blockwave Bay: Island Sandbox
- **Subtitle:** Build, Drive & Pull the Heist
- **Keywords:** voxel, sandbox, island, builder, heist, cars, open world, block, city, neon
- **Screenshots:** 1 "Build anything. Block by block." 2 "Grab a ride and outrun the Heat." 3 "Crack the vault. Beat your best time."
- **Preview video (15-30 s):** open on a car launching off a block ramp the player just built.
- **Review prompt:** `SKStoreReviewController` after the first successful heist cash-in, never after CAUGHT.
- **Monetization:** premium ($4.99) or free with cosmetic-only IAP (car paints, block palettes). No paid cash.
