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

## Lock screen and encryption (2026-12-17)

Unit tests: 14/14, including PBKDF2/AES-GCM round trip, wrong-password and tamper rejection, and the committed vault opening with the local password. E2E: 58/58.
- ENC1: no plaintext Watch history in `site/app.js`, `site/index.html`, `dist-single/ppl-tracker.html`, `src/vault.js`, `src/exercises.js`.
- LOCK1–9: the lock screen shows on fresh load with `autocomplete="username"` and `autocomplete="current-password"`. A wrong password shows an inline error. Unlocking makes zero network requests. The correct password renders the app and all 7 Watch sessions. The unlock persists across reload. Menu → Lock re-locks. With "Keep unlocked" off, nothing is stored.
- ENC2: committed evidence contains no Watch records and no password. Screenshots of decrypted history are in the gitignored `docs/evidence/private/`.
- Screens: `00-lock-screen.png`, `00b-lock-wrong-password.png`, `00c-unlocked-app.png`.
- Live: `docs/evidence/live/live-check.json`, `live-lock-screen-393x852.png`, `live-unlocked-393x852.png` (from `node scripts/verify-live.mjs`).

Known limit: earlier commits in this public repo (before the lock screen) contain the Watch history in plaintext. It's gone from the current files and the live site, but stays in git history unless the history is rewritten.

## Hold-to-confirm red button and Back (2026-12-17, branch `feat/hold-to-confirm`)

Unit tests: 31/31, including 6 new undo tests in `test/undo.test.js`. Browser: `e2e.mjs` 58/58 and `e2e-volume.mjs` 27/27, both now pressing and holding the red button, plus the new `e2e-hold.mjs` at 24/24. Results are in `docs/evidence/hold/results.json`.
- H1–H3c, H7, H8: a quick tap (80 ms) and releases at 600 and ~940 ms do nothing; a 1.2 s hold logs exactly one set; holding 3 s still confirms once; sliding off the button cancels; a plain click never acts; the "Workout complete" state also needs a hold. All use real mouse pointer events.
- H4, H5: real touch events (CDP) and keyboard (Space or Enter held) behave the same way. H6: no text selection, touch callout or context menu. H10: works with reduced motion.
- B0–B3: Back is hidden until something is confirmed. It restores the exact stored state in all six routine/split combinations, and repeated Backs walk back step by step. B2: Back after the confirm that completes a workout returns the session count, streak, progress and Volume totals to their earlier values.
- L1: no horizontal overflow at 393 px with Back and the rest timer showing; Back is 79 × 58 pt.
- Frames: `hold/01-quick-tap-hint.png`, `hold/02-fill-*.png`, `hold/03-confirm-check-pop.png`, `hold/04-after-confirm-back.png`, `hold/05-back-visible-with-rest-timer.png`, `hold/06-completed.png` … `hold/08-after-back-restored.png`. Recording: `hold/hold-and-back-393x852.webm`.
