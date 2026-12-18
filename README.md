# PPL Workout Tracker

**Live:** https://camphagood-web.github.io/ppl-tracker/ (GitHub Pages, served from the `gh-pages` branch)

A private, single-user Push / Pull / Legs tracker for iPhone Safari. It has no server, no accounts and no network calls. Everything is saved on the device in `localStorage`, and it works fully offline.

## What you get

| Path | What it is |
|---|---|
| `dist-single/ppl-tracker.html` | **One self-contained file.** CSS, JS and icon are inlined. Open it straight from disk. |
| `site/` | The same app as a normal static site (`index.html`, `app.css`, `app.js`, `manifest.webmanifest`, icons, `sw.js`) for Add to Home Screen if it's ever served over HTTPS. The service worker is optional and only registers when served over http(s). The single file never registers one. |
| `src/` | Source. Edit here, then run `npm run build`. |

## Getting it onto the iPhone (honest version)

**This hasn't been tried on a real iPhone yet.** Here's what to expect from how iOS behaves:

1. **Recommended: serve `site/` over HTTPS once, then Add to Home Screen.** Upload the `site/` folder to any free static host (for example Netlify Drop, which takes a drag-and-drop of the folder, or GitHub Pages). Open the URL in Safari, then tap Share → **Add to Home Screen**. After the first load, the service worker caches the app, so it opens instantly and works offline at the gym. Data stays on the phone. iOS gives home-screen apps their own storage and doesn't apply Safari's 7-day cleanup to an app you open regularly.
2. **The single HTML file works well on a Mac** (double-click it) and as a portable copy. On iPhone, the Files app opens `.html` files in a preview that, as far as I know, doesn't run the app's JavaScript or keep its data. Treat it as a Mac copy and a fallback, not the main iPhone path.
3. **Mac on home Wi-Fi (not for the gym):** `npm run serve`, then open `http://<your-mac-name>.local:8080` on the phone. This only works while the Mac is awake and on the same network. Plain HTTP means no offline cache, so don't rely on it at the gym.

Whichever way you use it, **export a backup now and then** (Menu → Export backup). Data lives only on the device it was logged on.

## Add to Home Screen

In Safari: open the served URL → Share button → **Add to Home Screen** → Add. The app opens full screen with the navy status bar. The home-screen app has its own storage, separate from Safari tabs. To carry data over, use Export / Import backup.

## Changing the workout

The whole workout is in [`workouts.md`](workouts.md): exercises, sets, reps, starting weights, muscle groups, training days, the rotation and both routines. Edit it (or have an agent edit it), then `npm run build`. A mistake stops the build with the line number. See AGENTS.md for the rules (keep each exercise's id when renaming it) and the deploy steps.

## Using it

- **Three views at the top:** Workout, Volume and Calendar.
- **Routine switch:** Gym PPL or Home Pilot. Home Pilot is the default Dec 21, 2026 – Jan 3, 2027. A manual switch sticks for that day only.
- **Today's split follows the rotation** (Push → Pull → Legs, repeating): it's the split after the last workout you finished, tagged "Today" ("Next" on weekends). Skipping a day doesn't move it. Any split can still be opened, including the same one twice in a row; the next suggestion follows what you actually did.
- **Hold to start:** before the first set, the big crimson button reads "Start workout". Hold it 0.7 s to start the Elapsed clock.
- **One-thumb logging:** then hold the same button 0.7 s to log the next set. A crimson fill sweeps across while you hold, and it confirms with a check and a haptic. Letting go early or a quick tap does nothing. Holding Space or Enter works too. You can also tap a set circle directly (they sit on the right for the thumb).
- **Back:** after the red button logs a set, **‹ Back** appears beside it and undoes the last thing the button did, including finishing a workout.
- **Weights:** −5 / +5 (press and hold to repeat), or tap the number to type it. A weight pre-fills from the last logged value for that exercise in that routine, otherwise from the starting weight.
- **Timing:** there is no rest timer (use the Watch). The Elapsed stat counts from the start of the workout.
- **Completion:** when every set is checked, the session is logged and a completion screen offers Share / Copy / Email.

## Volume view
- **Work done:** pounds moved, hard sets and sessions, for **This Week** (Mon–Sun) or **All Time**.
- **Weekly goal (This Week):** the pounds your planned week adds up to. That's the workouts finished this week plus the rotation over the remaining training days, every set at its rep target at your current weights. Bodyweight and walks count 0. There's nothing to set: it moves with your plan and your weights.
- **Muscle volume:** a bar per muscle group against a 10 sets/week target. Toggle **Logged This Week** or **Planned This Week** (the same week the goal uses).

## Calendar view
- A month grid with each finished workout marked by its split, today outlined with the split that's next, and rest days dimmed.
- Tap any day to see that workout: duration, sets, pounds moved, and every exercise with sets done and weight. Today's panel has a button to open its split.
- **Show upcoming** (off by default) projects the rotation over the coming training days.

### Rules worth knowing
- **Streak** = consecutive training days (Mon–Fri) with a completed session. Weekends never break it, and weekend sessions don't add to it. An unfinished today doesn't break it until the day is over.
- A session is logged once per date + routine + split. Unchecking a set afterwards doesn't un-log it.

## Share, export and backup

- **Share session** opens the iOS share sheet with a plain-text summary: date, routine, split, each exercise with sets done and weight, and duration.
- **Copy summary** puts the same text on the clipboard.
- **Email to me** opens Mail with subject `PPL session <date> <split>` and the summary as the body. No address is filled in, so you choose the recipient.
- **Export backup** saves `ppl-backup-YYYY-MM-DD.json`. On iPhone this goes through the share sheet (Save to Files / AirDrop); on desktop it downloads.
- **Import backup** merges a backup into this device. For each weight and day, the latest change wins; sessions are combined. Importing the same file twice adds nothing.

**Backing up the "database":** the database is the `ppl.v1` key in the browser's localStorage. Menu → Export backup is the backup. Keep the JSON in Files, iCloud Drive or email. To restore it, or to move to a new phone, use Menu → Import backup.

## Deploy

The app is live on GitHub Pages at https://camphagood-web.github.io/ppl-tracker/. Pages serves the `gh-pages` branch, whose root is the contents of `site/`. All asset paths are relative (`./`), so the `/ppl-tracker/` subpath works, and `.nojekyll` turns off Jekyll processing.

To publish a change:

```bash
npm run build && npm test && npm run e2e   # rebuild and verify
git add -A && git commit -m "..."
git push origin main
npm run deploy                              # pushes site/ to gh-pages
node scripts/verify-live.mjs                # live check at 393x852, including offline
```

The service worker's cache name changes with every build, so phones pick up the new version on the next launch.

## Development

```bash
npm install          # only dev dependency: playwright (for tests and icons)
npm run build        # workouts.md -> src/plan.js, then src/ -> site/ and dist-single/ppl-tracker.html
npm run plan:check   # check workouts.md only
npm test             # unit tests: plan, rotation, schedule, streak, store, volume, backup merge
npm run e2e          # build + headless checks (workout, volume, calendar, hold) at 393x852, writes docs/evidence/
npm run e2e:volume   # Volume and Calendar checks only
npm run e2e:hold     # hold-to-confirm and Back checks only (writes docs/evidence/hold/)
npm run serve        # serve site/ at http://localhost:8080
npm run icons        # re-render PNG icons from src/icons/icon.svg
```

For testing, add `?date=YYYY-MM-DD` to the URL to pretend it's another day. The header then shows "test date".
