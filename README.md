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

## Unlocking (password, Face ID)

The app opens on a lock screen. The password lives only in `PASSWORD.txt` on the Mac (gitignored, never committed). It decrypts the Apple Watch history in the browser, so nothing is sent anywhere and unlocking works offline.

**Easiest way to get Face ID autofill on the iPhone:**
1. On the Mac, open https://camphagood-web.github.io/ppl-tracker/ in Safari. Copy the password from `PASSWORD.txt`, paste it, and tap Unlock. If Safari offers to save the password, accept.
2. If Safari doesn't offer, open the **Passwords** app on the Mac → **+** → Website `camphagood-web.github.io`, User `camp`, Password from `PASSWORD.txt` → Save.
3. iCloud Keychain syncs it to the iPhone. On the phone's lock screen, tap the password field, choose the suggested `camp` login, and Face ID fills it in.

**Keep unlocked on this device** (on by default) remembers the unlock and the decrypted Watch history in this browser's storage, so the app opens straight in, offline too. Menu → **Lock** clears that and asks for the password again; logged workouts stay. Untick the box to unlock for the current visit only.

**What the password does and doesn't protect.** The Watch history ships encrypted (PBKDF2-SHA256 with 600,000 iterations, then AES-256-GCM with a random salt and IV), so the live site and repo don't expose it in readable form. The routine, exercises and starting weights are not secret: they're plain in the app code and the public repo, and the lock screen only hides them from casual viewing. Logged workouts never leave the phone.

**Changing the password:** replace the contents of `PASSWORD.txt` (12+ characters), run `npm run build`, then commit and deploy. The build re-encrypts the history; anyone with "Keep unlocked" on must unlock again.

## Using it

- **Routine switch** at the top: Gym PPL or Home Pilot. Home Pilot is the default Dec 21, 2026 – Jan 3, 2027. A manual switch sticks for that day only.
- **Today's split** is auto-selected (America/New_York): Mon Push, Tue Pull, Wed Legs, Thu Push, Fri Pull. Sat/Sun show Monday's split (Push). Any tab can be opened.
- **One-thumb logging:** press and hold the big crimson button at the bottom for about a second to log the next set. A crimson fill sweeps across while you hold, and it confirms with a check and a haptic when the fill completes. Letting go early, or a quick tap, does nothing (a quick tap shows "Hold to confirm"). Holding Space or Enter works too. You can also tap any set pill directly.
- **Back:** after the red button logs a set, a **‹ Back** button appears beside it. Back undoes the last thing the red button did and returns to the previous step: the set unchecks, the progress bar drops back, and if that set finished the workout, the session, streak and Volume totals go back too. Tap it again to step further back. A weight you changed after logging is kept. After each set, the rest timer starts and the next set is highlighted. When an exercise is done, its card collapses with a check and the list glides to the next exercise.
- **Weights:** −5 / +5 (press and hold to repeat), or tap the number to type it. A weight pre-fills from the last logged value for that exercise in that routine, otherwise from the starting weight. Bodyweight and timed items have no weight control.
- **Rest timer:** 90 s by default (change it in Menu). Tap **+30s** or **Skip**. At zero it shows GO, pulses and vibrates where the device supports it.
- **Completion:** when every set is checked, the session is logged and a completion screen offers Share / Copy / Email. A "workout complete" banner stays on the page.
- **Apple Watch history:** the collapsed drawer at the bottom shows the synced Watch sessions once unlocked. It's read-only.

## Volume view

Switch between **Workout** and **Volume** at the very top. The lock screen covers both.
- **Work done:** total pounds moved, hard sets logged and sessions completed, for **This Week** (Mon–Sun) or **All Time**.
- **Muscle volume:** a bar per muscle group (chest, back, biceps, quads, triceps, rear delts, front/side delts, hamstrings, calves, forearms) against a 10 sets/week target, marked under, on target or high. Toggle **Logged This Week** or **Planned 5-Day Split** (what the full schedule would give you).
- **Recent sessions:** the last few logged sessions with sets and pounds.
- It updates live as you log sets. Only lifting logged in this app counts; Apple Watch history stays separate.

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
npm run build        # src/ -> site/ and dist-single/ppl-tracker.html (re-encrypts the Watch vault if PASSWORD.txt + private/ exist)
npm test             # unit tests: schedule, streak, store, summary, backup merge
npm run e2e          # build + headless checks (lock, workout, volume) at 393x852, writes docs/evidence/ (needs PASSWORD.txt + private/)
npm run e2e:volume   # Volume view checks only
npm run e2e:hold     # hold-to-confirm and Back checks only (writes docs/evidence/hold/)
npm run serve        # serve site/ at http://localhost:8080
npm run icons        # re-render PNG icons from src/icons/icon.svg
```

For testing, add `?date=YYYY-MM-DD` to the URL to pretend it's another day. The header then shows "test date".
