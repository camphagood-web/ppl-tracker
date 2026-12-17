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

## Using it

- **Routine switch** at the top: Gym PPL or Home Pilot. Home Pilot is the default Dec 21, 2026 – Jan 3, 2027. A manual switch sticks for that day only.
- **Today's split** is auto-selected (America/New_York): Mon Push, Tue Pull, Wed Legs, Thu Push, Fri Pull. Sat/Sun show Monday's split (Push). Any tab can be opened.
- **One-thumb logging:** the big crimson button at the bottom logs the next set. You can also tap any set pill directly. After each set, the rest timer starts and the next set is highlighted. When an exercise is done, its card collapses with a check and the list glides to the next exercise.
- **Weights:** −5 / +5 (press and hold to repeat), or tap the number to type it. A weight pre-fills from the last logged value for that exercise in that routine, otherwise from the starting weight. Bodyweight and timed items have no weight control.
- **Rest timer:** 90 s by default (change it in Menu). Tap **+30s** or **Skip**. At zero it shows GO, pulses and vibrates where the device supports it.
- **Completion:** when every set is checked, the session is logged and a completion screen offers Share / Copy / Email. A "workout complete" banner stays on the page.
- **Apple Watch history:** the collapsed drawer at the bottom shows the 7 synced sessions (Nov 17 – Dec 14). It's read-only.

### Rules worth knowing
- **Streak** = consecutive scheduled training days (Mon–Fri) with a completed session. Weekends never break it, and weekend sessions don't add to it. Today counts once it's done; an unfinished today doesn't break the streak until the day is over. Apple Watch history doesn't count toward the streak or the session count.
- **Session count** = sessions logged in this app.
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
npm run build && npm test && npm run e2e   # rebuild site/ and verify
git add -A && git commit -m "..."
git push origin main
npm run deploy                              # pushes site/ to gh-pages
node scripts/verify-live.mjs                # live check at 393x852, including offline
```

The service worker's cache name changes with every build, so phones pick up the new version on the next launch.

## Development

```bash
npm install          # only dev dependency: playwright (for tests and icons)
npm run build        # src/ -> site/ and dist-single/ppl-tracker.html
npm test             # unit tests: schedule, streak, store, summary, backup merge
npm run e2e          # build + headless checks at 393x852, writes docs/evidence/
npm run serve        # serve site/ at http://localhost:8080
npm run icons        # re-render PNG icons from src/icons/icon.svg
```

For testing, add `?date=YYYY-MM-DD` to the URL to pretend it's another day. The header then shows "test date".
