# PPL Tracker

**The workout lives in `workouts.md`.** To change exercises, sets, reps, weights, muscle groups, training days or the rotation, edit that file only and follow "Changing the workout" in AGENTS.md.

@AGENTS.md

## Claude only: artifact prototype (UI iteration)
- Claude artifact "PPL Tracker" is a clickable prototype for iterating on look and feel. Camp comments on it; Claude changes `src/` (never the artifact). Each round is just `npm run build:artifact` and republishing `dist-artifact/index.html` to the same artifact with publish_files. The full suite (`npm test`, `npm run e2e`, `npm run e2e:artifact`) runs once before committing or deploying, not every round.
- Prototype-only differences live in `scripts/build-artifact.mjs` and nowhere in `src/`: generated sample data (following the rotation), an in-memory store, Share/Email that copy instead, Export through the artifact downloads capability, and confirm() skipped. If a src/ change breaks one of its anchors, the build fails loudly; update the anchor.
- The lock screen, Apple Watch history and rest timer were removed. `PASSWORD.txt` and `private/` may still exist locally; nothing reads them now.
