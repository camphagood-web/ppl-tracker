# PPL Tracker

A private single-user Push/Pull/Legs workout tracker for iPhone Safari. It's a pure client-side static app, local-first (`localStorage` key `ppl.v1`), and works offline. No server, accounts or network calls.

## Layout
- `src/` is the source: `exercises.js` (routine data), `crypto.js` (PBKDF2 + AES-GCM), `vault.js` (GENERATED encrypted Watch history, safe to commit), `schedule.js` (NY dates, split, Home Pilot window, streak), `store.js` (state, persistence, summary, backup merge), `volume.js` (muscle-group map, tonnage, weekly and planned volume math), `volume-ui.js` + `volume.css` (Volume view), `app.js` (UI), `app.css`, `index.html` (template), `icons/`.
- `scripts/build.mjs` concatenates the modules into one classic script and writes `site/` and `dist-single/ppl-tracker.html`. Both outputs are committed.
- `test/` has unit tests (node:test). `scripts/e2e.mjs` runs the Playwright checks and writes `docs/evidence/`; `scripts/e2e-volume.mjs` checks the Volume view (`npm run e2e:volume`). `scripts/e2e-hold.mjs` checks the hold-to-confirm red button and Back (`npm run e2e:hold`, writes `docs/evidence/hold/`).

## Commands
- Build: `npm run build`. Test: `npm test`. E2E + evidence: `npm run e2e`. Serve site: `npm run serve`.
- Deploy: GitHub Pages (https://camphagood-web.github.io/ppl-tracker/) serves the `gh-pages` branch, which holds `site/` at its root. After committing on `main`, run `npm run deploy` (git subtree push), then `node scripts/verify-live.mjs`. Keep every asset path relative (`./`) for the `/ppl-tracker/` subpath.

## Rules
- Secrets: `PASSWORD.txt` (unlock password) and `private/watch-sessions.json` (plaintext Watch history) are gitignored and local only. Never print, commit or log either. `scripts/seal-watch.mjs` (run by the build) encrypts the history into `src/vault.js`. Without those files the build reuses the committed vault.
- Do: keep the single file self-contained and working from `file://` (no module imports, no fetches, no service worker in it).
- Do: run `npm test` and `npm run e2e` after changes, and rebuild before committing so `site/` and `dist-single/` match `src/`.
- Do: keep the design rules: navy #0B1D3A, white, crimson #D92638 only on interactive highlights; 1px lines; no shadows or gradients; tap targets of 44pt or more; no horizontal scroll at 393px; respect prefers-reduced-motion.
- Don't: add a backend, accounts, analytics or any network call without Camp asking. Cloudflare was explicitly dropped.
- Don't: put plaintext Watch data in tracked files or committed evidence. Screenshots that show decrypted data go in `docs/evidence/private/` (gitignored).
- Don't: give module-level names in `src/*.js` the same name across files (the build concatenates them into one scope).
- Don't: read or print `.env*` files, keys or tokens. Push only when asked (remote: `camphagood-web/ppl-tracker`).
