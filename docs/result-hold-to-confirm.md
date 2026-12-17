# Result: hold-to-confirm red button + Back

**Branch:** `feat/hold-to-confirm` (not merged, not deployed). **Date:** 2026-12-17.

**Scope:** Camp dropped the stick figures mid-build, so none of that code, CSS, tests or evidence is on this branch, and Home Pilot cards look the same as on main. The old `feat/home-pilot-figures` branch had no commits, was never pushed and has been deleted. This branch was created fresh from main (df0281d), which amounts to the requested rename. Done-when 1–5 no longer apply.

## What the red button does today (confirmed in `src/app.js`)
The bottom button `#cta` does one of two things:
1. **Log set:** checks the next unchecked set. That starts the rest timer and moves to the next set. If it was the last set, it also logs the session, which updates the session count, streak and Volume, and opens the completion screen.
2. **Workout complete:** opens the share/completion screen.
Both now require the hold. What the button does hasn't changed.

## Plan (as built)
1. **Hold-to-confirm** on `#cta` in every routine and split. On press, the button dims to a crimson tint and a solid crimson fill sweeps left to right over 1.0 s (Web Animations, transform only). When the fill completes, the press confirms once, with a firm haptic (one 35 ms buzz where `navigator.vibrate` exists, a double tick on iOS) and a white check that pops in while the label fades. It doesn't repeat while you keep holding. Letting go early springs the fill back with no action and shows a small "Hold to confirm" hint above the button. Sliding the finger more than 24 px off the button cancels. Works with touch, mouse and keyboard (hold Space or Enter). `user-select` and `-webkit-touch-callout` are off, the context menu is blocked, and a plain click never acts. Screen readers get "Press and hold for one second to confirm" through `aria-describedby`.
2. **Back:** a **‹ Back** button sits to the left of the red button in the bottom dock. It appears only when there's something to undo for the current day, routine and split.
3. **Undo logic** lives in `src/store.js` (`undoBegin`, `undoCommit`, `undoApply`) as pure functions with unit tests. Before each confirm the app takes a small snapshot, and afterwards it records what changed: the set, that exercise's entry, the day's start and update times, logged weights, and any session the confirm created. Back puts each of those back, but only where the value still matches what the confirm left. So Back undoes the confirm exactly, yet a weight you edited afterwards survives. The session count, streak and Volume are calculated from stored data, so they return automatically.
4. **Tests** cover all of this with real pointer, touch and keyboard events, and the existing suites were switched from clicking to holding.

## Why Back is a button in the dock
- It sits next to the red button, so it's reachable with one thumb and you can see it at the moment you notice an accidental hold.
- An undo toast would disappear after a couple of seconds and would compete with the rest timer in the same spot.
- The header scrolls away and is far from the thumb.
- Its style (1 px line border, white text, 58 pt tall, rounded like the red button) matches the existing buttons. It animates in when it appears.
- It's a stack: each tap steps back one confirm.
- Back's history is kept per day, routine and split, and lives only in memory. A reload, an import, "Clear this workout's sets", or the date rolling over clears it.
- Opening the share screen isn't put on the Back stack. It changes no data, and the screen already has Done.

## Files changed
- `src/app.js`: hold controller (pointer, touch, keyboard), confirm action, Back stack and `goBack()`. The completion-screen timer is now cancelled if Back comes first. Adds the `undoDepth` test hook.
- `src/index.html`: dock row with `#backBtn`, the fill, check and hint elements, and screen-reader instructions.
- `src/app.css`: hold, fill, check pop, hint and Back styles (crimson only on the interactive button).
- `src/store.js`: `undoBegin`, `undoCommit`, `undoApply`.
- `test/undo.test.js`: 6 new unit tests.
- `scripts/e2e-hold.mjs` (new suite, `npm run e2e:hold`, part of `npm run e2e`).
- `scripts/e2e.mjs` and `scripts/e2e-volume.mjs` now hold instead of click; `e2e.mjs` keeps `docs/evidence/hold/`.
- `scripts/verify-live.mjs` holds too, which still works against the current live build.
- `package.json`, `README.md`, `CLAUDE.md`, `docs/verification.md`: documentation and scripts.
- Rebuilt `site/` and `dist-single/`. `src/vault.js` is unchanged.

## Evidence for Done-when 6–10
| # | Done-when | Result | Evidence |
|---|---|---|---|
| 6 | Existing unit and browser suites still pass; new checks added | PASS | `npm test` 31/31 (6 new); `e2e.mjs` 58/58; `e2e-volume.mjs` 27/27; `e2e-hold.mjs` 24/24 (`docs/evidence/results.json`, `volume-results.json`, `hold/results.json`) |
| 7 | Quick tap or release under 1 s does nothing; full hold confirms exactly once (real pointer events) | PASS | H1, H2, H2b, H3, H3b, H3c, H4 (touch), H5 (keyboard), H7, H8, H10; `hold/01-quick-tap-hint.png` |
| 8 | Back undoes the last confirm and restores the earlier state, including streak, session and Volume | PASS | B1 (all 6 routine/split combos, exact state), B2 (completion: sessions 2→1, streak 2→1, Volume sessions 1→0, state identical), B3; unit tests in `test/undo.test.js`; `hold/06-completed.png`, `07-after-complete-back-visible.png`, `08-after-back-restored.png` |
| 9 | Recording of the hold fill and of Back; Camp judges it "satisfying" | **Pending Camp** | `docs/evidence/hold/hold-and-back-393x852.webm`; frames `hold/02-fill-*.png`, `hold/03-confirm-check-pop.png` |
| 10 | Commit on the branch with a result note; no merge or deploy | PASS | this note; branch `feat/hold-to-confirm` pushed to origin; main and gh-pages untouched |

## Open questions for Camp
1. **Hold length:** it's 1.0 s now (`HOLD_MS` in `src/app.js`). Say if it should be shorter or longer.
2. **Rest timer on Back:** Back stops the rest timer that the undone set started. It doesn't bring back a timer that was already running before the hold. Want that restored too?
3. **The set pills:** they still respond to a single tap, as before; only the red button changed. Should they also need a hold?
4. **Real-iPhone check:** headless Chromium can't feel haptics, so the iOS double tick needs a real-device check.
