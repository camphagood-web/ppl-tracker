# PPL Tracker: instructions for agents

A private single-user Push/Pull/Legs workout tracker for iPhone Safari. It's a client-side static app, local-first (`localStorage` key `ppl.v1`), and works offline. The hosted site can also sync to Camp's Cloud Firestore (see "Cloud sync and reading history"). Live at https://camphagood-web.github.io/ppl-tracker/.

## Changing the workout: edit `workouts.md` only

**Everything workout-related lives in [`workouts.md`](workouts.md)** at the repo root: exercises, sets, reps, starting weights, muscle groups, training days, the Push/Pull/Legs rotation, both routines and the Home Pilot dates. The build turns it into `src/plan.js` (generated; never edit it by hand). Don't change exercises anywhere else.

Rules for editing it:
- **Keep an exercise's `id` when you rename it or change its numbers.** Logged history and remembered weights are stored by id, so a new id starts that exercise from scratch.
- **A new exercise gets a new id**: lowercase words joined by dashes (`cable-crossover`). An id may appear in both routines, but it must keep the same Muscle everywhere.
- **Type** is `weight` (needs a number in Start lb), `bodyweight` (Start lb blank) or `timed` (1 set, details like `20 min · 3.3 mph` in the Reps column, Muscle blank because it is cardio).
- **Muscle** must be one of the names under "Muscle groups". Add a group there first if you need a new one.
- **Reps** may be a number, a range (`8-10`) or blank. The volume goal counts ranges at the low end, and blanks at "Reps counted when none given".
- Keep the table columns exactly as they are. Have one routine with `Dates | default` and at most one pilot routine with a date range.
- **Pilot:** the dated routine shows as Menu → Mode and as dots on the Calendar (in pilot mode) until its end date, then the app hides it by itself. To remove it entirely, delete its section from `workouts.md`; see the note in that section about Volume history.
- Home Pilot exercises must use only what's in [`home-gym.md`](home-gym.md) (the home equipment list). Update that file when the equipment changes.
- Weights already logged on the phone win over Start lb. Changing Start lb only affects exercises never logged before.

Then ship it (Camp has OK'd agents deploying workout changes live):

```bash
npm run plan:check   # quick: checks workouts.md and names the line of any mistake
npm run build        # regenerates src/plan.js, site/, dist-single/
npm test             # unit tests (they run on a frozen copy of the plan, so workout edits don't break them)
npm run e2e          # browser checks, also on the frozen copy
git add -A && git commit -m "Workout: <what changed>"
git push origin main
npm run deploy       # pushes site/ to the gh-pages branch
node scripts/verify-live.mjs
```

If `npm test` fails on "the committed src/plan.js matches it", you forgot `npm run build`. If the build stops with `workouts.md:<line>: ...`, fix that line.

## How the app reads the plan
- **Rotation:** today's split is the one after the last workout finished (Push → Pull → Legs → Push…). Skipped days don't advance it. Any split can still be opened and done, including the same one twice; the next suggestion follows what was actually finished.
- **Training days** (Mon–Fri) drive the streak, the calendar projection and the weekly goal. Rest days never break the streak.
- **Weekly volume goal** (Volume tab, This Week): this Sunday–Saturday week as planned (the same week the Calendar rows show). That's the workouts finished so far plus the rotation over the remaining training days, every set at its rep target, at the current weight of each exercise. Bodyweight and timed work count 0 lbs. It is not editable.
- **Calendar tab:** finished workouts by split, today's suggested split, tap a day for its details, and an optional "Show upcoming" projection (off by default).

## Cloud sync and reading history
- Firebase project `ppl-tracker-b44ba`, free Spark plan. Camp signs in with Google from Menu → Sync. Everything is saved on the phone first; `src/sync.js` copies it to Firestore and merges changes from other devices (latest change wins, same as Import backup). Logging offline works and syncs later.
- Firestore layout under `users/{uid}`: `days/{date|routine|split}`, `sessions/{date|routine|split}`, `meta/weights`, `meta/settings`. Same shapes as the app's state and backups (`src/store.js`). Sessions hold each exercise's `setWeights` (the weight of each checked set).
- Security rules are in `firestore.rules`, locked to Camp's uid. Changing them means pasting the file into Firebase console → Databases & Storage → Firestore → Rules → Publish.
- **To read Camp's history** (to suggest weights, review volume, etc.): `node scripts/history.mjs --key <path to the grokbot-reader JSON key> --out history.json`. The key is read-only (Cloud Datastore Viewer). Never commit, print or paste the key, and don't commit `history.json`. Agents cannot write to Firestore; workout changes still go through `workouts.md`.
- Firebase is bundled from `scripts/firebase-entry.js` by esbuild into `site/firebase.js`, loaded only by the hosted site. The single file and the artifact prototype have no Firebase and no sync. Never add Analytics.

## Layout
- `workouts.md`: the workout (source of truth). `test/fixtures/workouts.md`: a frozen copy that tests and e2e build from. Leave it alone when changing the workout.
- `scripts/plan.mjs`: parses and checks `workouts.md`, writes `src/plan.js`.
- `src/`: `plan.js` (generated), `exercises.js` (routines from the plan), `schedule.js` (NY dates, training days, rotation helpers, Home Pilot window, streak), `store.js` (state, persistence, rotation suggestion, summary, backup merge), `volume.js` (muscle map, tonnage, planned week), `volume-ui.js` + `volume.css` (Volume view), `calendar-ui.js` + `calendar.css` (Calendar view), `sync.js` (Firestore sync), `app.js` (UI, view switching), `app.css`, `index.html`, `icons/`.
- `scripts/build.mjs` concatenates the modules into one classic script and writes `site/` and `dist-single/ppl-tracker.html` (both committed). `--plan FILE --out DIR` builds another plan into another folder (used for `.e2e/`, gitignored).
- `scripts/build-artifact.mjs` makes `dist-artifact/index.html`, a clickable prototype with sample data (committed).
- `test/` unit tests (node:test). `scripts/e2e.mjs`, `e2e-volume.mjs` (Volume + Calendar), `e2e-hold.mjs`, `e2e-artifact.mjs` are Playwright checks that write `docs/evidence/`.

## Rules
- Do: keep the single file self-contained and working from `file://` (no module imports, no fetches, no service worker in it).
- Do: run `npm test` and `npm run e2e` once before committing or deploying, and rebuild before committing so `src/plan.js`, `site/`, `dist-single/` and `dist-artifact/` match the sources.
- Do: keep the design rules: navy #0B1D3A, white, crimson #D92638 only on interactive highlights; 1px lines; no shadows or gradients; tap targets of 44pt or more; no horizontal scroll at 393px; respect prefers-reduced-motion.
- Don't: add analytics, new services or network calls beyond Firebase Auth and Firestore sync without Camp asking.
- Don't: give module-level names in `src/*.js` the same name across files (the build concatenates them into one scope).
- Don't: read or print `.env*` files, keys or tokens. Remote: `camphagood-web/ppl-tracker`. Agents may push `main` and deploy for workout changes; for anything else, push only when asked.
