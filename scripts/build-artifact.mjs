// Builds dist-artifact/index.html: a fully clickable prototype of the app for a Claude artifact,
// used to iterate on look and feel. Generated from dist-single/ppl-tracker.html (run `npm run build` first),
// so it always matches src/. Never edit the output by hand: change src/ and rebuild.
//
// Differences from the real app, all applied here and nowhere in src/:
//   - Sample data, generated at load relative to today: ~4 weeks of history plus today's workout in progress.
//   - Nothing is saved: storage is an in-memory map, so a reload starts over from the sample.
//   - Share session and Email to me copy the summary (the artifact frame blocks the share sheet and mailto:).
//   - Export backup saves through the artifact's downloads capability, else copies the JSON.
//   - confirm() is blocked in the artifact frame, so the import / clear prompts are skipped.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let html = await readFile(path.join(root, 'dist-single/ppl-tracker.html'), 'utf8');

function patch(name, find, replace) {
  const n = html.split(find).length - 1;
  if (n !== 1) throw new Error(`build-artifact: anchor for "${name}" found ${n} times (expected 1); update scripts/build-artifact.mjs`);
  html = html.replace(find, () => replace);
}

// Runs inside the bundle's scope, before startApp(), so it can use the store and schedule functions.
const SEED = String.raw`
// ---- prototype (scripts/build-artifact.mjs) ----
(function seedPrototype() {
  const today = nyToday();
  const state = emptyState();
  const iso = (date, min) => new Date(Date.parse(date + 'T11:15:00.000Z') + min * 60000).toISOString();
  let n = 0;
  const RAMP = { 'bench-press': 10, 'barbell-rows': 10, 'back-squats': 10, 'lat-pulldown': 5 }; // lb added each set
  // a couple of missed training days so it looks lived-in (the 7th and 13th most recent), which caps the streak at 6
  const weekdays = [];
  for (let back = 1; back <= 28; back++) if (isTrainingDay(addDays(today, -back))) weekdays.push(addDays(today, -back));
  const skip = new Set([weekdays[6], weekdays[12]]);
  for (let back = 28; back >= 1; back--) {
    const d = addDays(today, -back);
    if (!isTrainingDay(d) || skip.has(d)) continue;
    const routine = defaultRoutine(d), split = suggestedSplit(state, d); // follows the rotation
    const progressLb = Math.floor((28 - back) / 7) * 5; // +5 lb a week
    let t = 0;
    exerciseList(routine, split).forEach((ex, xi) => {
      if (ex.type === 'weight') setWeight(state, d, routine, split, ex, Math.max(5, ex.weight - 15 + progressLb), iso(d, t));
      const sets = setCount(ex);
      for (let i = 0; i < sets; i++) {
        const missed = (n + xi) % 9 === 0 && i === sets - 1 && sets > 1; // the odd last set left undone
        t += ex.type === 'timed' ? 12 : 3;
        // a few lifts ramp up a set at a time, to show per-set weights
        const ramp = RAMP[ex.id];
        if (ramp && i > 0) setWeight(state, d, routine, split, ex, Math.max(5, ex.weight - 15 + progressLb) + i * ramp, iso(d, t));
        if (!missed) setSet(state, d, routine, split, ex, i, true, iso(d, t));
      }
    });
    completeSession(state, d, routine, split, iso(d, t + 2));
    n++;
  }
  // Today: workout in progress, started 24 minutes ago, two exercises done and one set into the third.
  const routine = defaultRoutine(today), split = suggestedSplit(state, today);
  const start = Date.now() - 24 * 60000;
  let t = 0;
  exerciseList(routine, split).slice(0, 3).forEach((ex, xi) => {
    const sets = xi < 2 ? setCount(ex) : 1;
    for (let i = 0; i < sets; i++) {
      const at = new Date(start + t * 60000).toISOString();
      if (RAMP[ex.id] && ex.type === 'weight') setWeight(state, today, routine, split, ex, ex.weight - 10 + i * RAMP[ex.id], at);
      setSet(state, today, routine, split, ex, i, true, at); t += 3;
    }
  });
  const mem = new Map([[STORAGE_KEY, JSON.stringify(state)]]);
  window.__pplProto = {
    store: { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } },
    downloads: () => (window.claude && window.claude.use ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : Promise.resolve(null)),
  };
  window.__pplProto.downloads(); // warm it so the click doesn't wait
  window.confirm = () => true;
})();
`;

patch('seed', '\nstartApp();\n})();', `${SEED}\nstartApp();\n})();`);
patch('storage', 'try { storage = window.localStorage;', 'try { storage = window.__pplProto.store;');
patch('share', '    const text = summaryText();\n', "    const text = summaryText();\n    kind = 'copy'; // prototype: no share sheet or mailto: in the artifact frame\n");
patch('export', "    const coarse = window.matchMedia('(pointer: coarse)').matches;\n", `    { // prototype: artifact downloads capability, else copy the JSON
      const dl = await window.__pplProto.downloads();
      if (dl) { try { await dl.save({ filename: name, data: json }); toast(\`Exported \${name}\`); } catch { toast('Export cancelled'); } return; }
      toast((await copyText(json)) ? 'Download unavailable here. Backup copied.' : 'Export unavailable here.');
      return;
    }
`);
patch('search meta', '<title>PPL Tracker</title>', '<title>PPL Tracker</title>\n<meta name="claude:search" content="A clickable prototype of a dark navy Push/Pull/Legs workout tracker for iPhone. Tap through today\'s exercise cards, hold the red button to start and log sets, and switch to the Volume and Calendar views. Filled with sample workouts; nothing is saved.">');

// The menu as it looks signed in on the live site (the prototype has no Firebase; Sign out is left out).
patch('sync-shown', "box.hidden = st.status === 'unavailable' || st.status === 'off';", "st = { status: 'synced', email: 'Sample: sync runs on the live site' }; box.hidden = false;");
patch('sync-signout', "$('signOutBtn').hidden = st.status === 'signed-out';", "$('signOutBtn').hidden = true;");

await mkdir(path.join(root, 'dist-artifact'), { recursive: true });
await writeFile(path.join(root, 'dist-artifact/index.html'), html);
console.log(`built dist-artifact/index.html (${(html.length / 1024).toFixed(1)} KB)`);
