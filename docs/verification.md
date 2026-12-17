# Verification (2026-12-16)

`npm test` ran 11 unit tests and all passed. `npm run e2e` ran 42 headless checks at 393×852 against `dist-single/ppl-tracker.html` and all passed. Full results are in `docs/evidence/results.json`.

Server, curl and passcode checks were dropped when Camp switched to a client-only app.

| # | Done-when (as revised for the local-first app) | Result | Evidence |
|---|---|---|---|
| 1 | Opens at 393×852 with no horizontal scroll | PASS | `01-layout-monday-393x852.png`; checks DW1, DW1b; SELF (zero network requests) |
| 2 | Today's split auto-selects for Mon / Thu / Sat; Home Pilot is default Dec 21 – Jan 3 | PASS | unit tests `test/schedule.test.js`; DW2 ×11 dates, DW2b, DW2c; `02-split-monday.png`, `03-split-thursday.png`, `04-split-saturday.png`, `05-home-pilot-dec21.png` |
| 3 | Log weight + sets, reload, still there; finish → count and streak go up; next session pre-fills | PASS | DW3a–d; `08-persist-before-reload.png`, `09-persist-after-reload.png`, `14-after-complete-banner.png`, `15-prefill-thursday.png` |
| 4 | Drawer shows the 7 Watch sessions, collapsed, read-only | PASS | DW4; `16-watch-drawer-collapsed.png`, `17-watch-drawer-open.png` |
| 5 | Passcode gate | Dropped by Camp's pivot | n/a |
| 6 | Tap targets ≥ 44pt; crimson only on interactive highlights | PASS | DW6a, DW6b (scanned in 4 UI states, every element and pseudo-element); `audit-tap-targets-and-crimson.json`, `20-audit-workout-state.png` |
| 7 | README with deploy, backup and Add to Home Screen | PASS | `README.md` |

Interaction evidence:
- Check animation frames: `06-check-anim-000ms.png` … `06-check-anim-600ms.png` (animations frozen at fixed times)
- Rest timer: `07-rest-timer-running.png`, `11-rest-timer-zero-cue.png`; checks REST1–4
- One-thumb flow and progression: FLOW1, FLOW2; `10-progression-bench-done.png`
- Completion moment: `12-completion-0100ms.png` … `12-completion-1800ms.png`; DONE1
- Share / copy / email: SHARE1–3, `13-share-copied-toast.png`, `session-summary.txt`
- Export / import round trip: EXP1, IMP1; `18-menu-sheet.png`, `backup-export.json`, `19-import-on-fresh-device.png`
- Reduced motion: MOTION. Press-and-hold: HOLD
- Optional `site/` build loads offline through the service worker: SITE, `21-site-build-offline.png`
- Screen recording: `flow-recording-393x852.webm`

Not verifiable here: real iPhone behavior (haptics, the share sheet, Files app handling, home-screen install). Headless Chromium stands in for Safari, and the share sheet and mailto were stubbed so their payloads could be checked.

## Live deploy (2026-12-17)

https://camphagood-web.github.io/ppl-tracker/ returns HTTP 200, and so do the manifest, all icons, `app.js`, `app.css`, `sw.js` and `.nojekyll`. The live `index.html` contains no root-relative paths. Headless check at 393×852: renders today's split with no errors, no horizontal scroll and no failed requests, and after going offline it reloads through the service worker. Evidence: `22-live-github-pages-393x852.png`, `live-check.json`.
