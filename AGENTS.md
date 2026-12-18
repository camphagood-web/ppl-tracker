# PPL Tracker: instructions for agents

A private single-user Push/Pull/Legs workout tracker for iPhone Safari. It's a pure client-side static app, local-first (`localStorage` key `ppl.v1`), and works offline. No server, accounts or network calls. Live at https://camphagood-web.github.io/ppl-tracker/.

## Changing the workout: edit `workouts.md` only

**Everything workout-related lives in [`workouts.md`](workouts.md)** at the repo root: exercises, sets, reps, starting weights, muscle groups, training days, the Push/Pull/Legs rotation, both routines and the Home Pilot dates. The build turns it into `src/plan.js` (generated; never edit it by hand). Don't change exercises anywhere else.

Rules for editing it:
- **Keep an exercise's `id` when you rename it or change its numbers.** Logged history and remembered weights are stored by id, so a new id starts that exercise from scratch.
- **A new exercise gets a new id**: lowercase words joined by dashes (`cable-crossover`). An id may appear in both routines, but it must keep the same Muscle everywhere.
- **Type** is `weight` (needs a number in Start lb), `bodyweight` (Start lb blank) or `timed` (1 set, details like `20 min · 3.3 mph` in the Reps column, Muscle blank because it is cardio).
- **Muscle** must be one of the names under "Muscle groups". Add a group there first if you need a new one.
- **Reps** may be a number, a range (`8-10`) or blank. The volume goal counts ranges at the low end, and blanks at "Reps counted when none given".
- Keep the table columns exactly as they are, and keep exactly two routines: one with `Dates | default`, one with a date range.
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
- **Weekly volume goal** (Volume tab, This Week): this Mon–Sun as planned. That's the workouts finished so far plus the rotation over the remaining training days, every set at its rep target, at the current weight of each exercise. Bodyweight and timed work count 0 lbs. It is not editable.
- **Calendar tab:** finished workouts by split, today's suggested split, tap a day for its details, and an optional "Show upcoming" projection (off by default).

## Layout
- `workouts.md`: the workout (source of truth). `test/fixtures/workouts.md`: a frozen copy that tests and e2e build from. Leave it alone when changing the workout.
- `scripts/plan.mjs`: parses and checks `workouts.md`, writes `src/plan.js`.
- `src/`: `plan.js` (generated), `exercises.js` (routines from the plan), `schedule.js` (NY dates, training days, rotation helpers, Home Pilot window, streak), `store.js` (state, persistence, rotation suggestion, summary, backup merge), `volume.js` (muscle map, tonnage, planned week), `volume-ui.js` + `volume.css` (Volume view), `calendar-ui.js` + `calendar.css` (Calendar view), `app.js` (UI, view switching), `app.css`, `index.html`, `icons/`.
- `scripts/build.mjs` concatenates the modules into one classic script and writes `site/` and `dist-single/ppl-tracker.html` (both committed). `--plan FILE --out DIR` builds another plan into another folder (used for `.e2e/`, gitignored).
- `scripts/build-artifact.mjs` makes `dist-artifact/index.html`, a clickable prototype with sample data (committed).
- `test/` unit tests (node:test). `scripts/e2e.mjs`, `e2e-volume.mjs` (Volume + Calendar), `e2e-hold.mjs`, `e2e-artifact.mjs` are Playwright checks that write `docs/evidence/`.

## Rules
- Do: keep the single file self-contained and working from `file://` (no module imports, no fetches, no service worker in it).
- Do: run `npm test` and `npm run e2e` once before committing or deploying, and rebuild before committing so `src/plan.js`, `site/`, `dist-single/` and `dist-artifact/` match the sources.
- Do: keep the design rules: navy #0B1D3A, white, crimson #D92638 only on interactive highlights; 1px lines; no shadows or gradients; tap targets of 44pt or more; no horizontal scroll at 393px; respect prefers-reduced-motion.
- Don't: add a backend, accounts, analytics or any network call without Camp asking.
- Don't: give module-level names in `src/*.js` the same name across files (the build concatenates them into one scope).
- Don't: read or print `.env*` files, keys or tokens. Remote: `camphagood-web/ppl-tracker`. Agents may push `main` and deploy for workout changes; for anything else, push only when asked.
