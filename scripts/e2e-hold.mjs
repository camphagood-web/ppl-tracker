// Headless checks for the hold-to-confirm red button and Back (undo) at 393 x 852, single-file build.
// Uses real pointer events (mouse and CDP touch) and real key presses. Writes docs/evidence/hold/.
import { chromium } from 'playwright';
import { mkdir, rm, readFile, writeFile, readdir, rename } from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import { ROUTINES } from '../.e2e/src/exercises.js';
import { emptyState, setSet, completeSession, STORAGE_KEY } from '../.e2e/src/store.js';

// Gym / Home lives in the menu as Mode: open whichever menu button is showing, pick the routine; the menu closes itself
const setMode = async (page, id) => {
  await page.locator('#menuBtn:visible, [data-menu]:visible').first().click(); await page.waitForTimeout(400);
  await page.click(`#routineSeg [data-routine="${id}"]`); await page.waitForTimeout(700);
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'docs/evidence/hold');
const SINGLE = path.join(root, '.e2e/dist-single/ppl-tracker.html');
const url = (date) => pathToFileURL(SINGLE).href + (date ? `?date=${date}` : '');
const shot = (n) => path.join(OUT, n);
// read into memory only; never printed or written

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const checks = [];
function check(id, name, pass, detail) {
  checks.push({ id, name, pass: !!pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  [${id}] ${name}${detail !== undefined ? '  ' + JSON.stringify(detail) : ''}`);
}

const VIEWPORT = { width: 393, height: 852 };
const device = { viewport: VIEWPORT, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const STUBS = () => {
  window.__vib = [];
  navigator.vibrate = (p) => { window.__vib.push(p); return true; };
};
const browser = await chromium.launch();

async function newPage(opts = {}) {
  const ctx = await browser.newContext({ ...device, ...opts });
  await ctx.addInitScript(STUBS);
  const page = await ctx.newPage();
  page.__errors = [];
  page.on('pageerror', (e) => page.__errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.__errors.push(m.text()); });
  return { ctx, page };
}
const wait = (page, ms) => page.waitForTimeout(ms);
// Opens the app. On a day with nothing logged the red button first reads "Start workout";
// unless start is false, hold it once so the next hold logs a set.
async function go(page, u, start = true) {
  await page.goto(u);
  if (!start) return;
  await wait(page, 500);
  if ((await page.locator('#ctaK').textContent()) === 'Start workout') { await mouseHold(page, 1000); await wait(page, 700); }
}
async function seed(page, state) {
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [STORAGE_KEY, JSON.stringify(state)]);
  await page.reload();
  await wait(page, 500);
}
// Stored state for exact comparisons. Back stamps the day's updatedAt (so other synced devices take the
// undo too), so that one field is left out; everything else must match exactly.
const snap = (page) => page.evaluate(() => {
  const s = window.__ppl.state;
  for (const d of Object.values(s.days)) delete d.updatedAt;
  return s;
});
const doneSets = (page) => page.evaluate(() => {
  const s = window.__ppl.state;
  return Object.values(s.days).reduce((a, d) => a + Object.values(d.ex).reduce((b, e) => b + (e.sets || []).filter(Boolean).length, 0), 0);
});
async function ctaCenter(page) { const b = await page.locator('#cta').boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }
async function mouseHold(page, ms) {
  const c = await ctaCenter(page);
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await wait(page, ms);
  await page.mouse.up();
}
async function touchHold(page, ms) {
  const c = await ctaCenter(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y, id: 1 }] });
  await wait(page, ms);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}
const fillScale = (page) => page.evaluate(() => {
  const m = getComputedStyle(document.getElementById('ctaFill')).transform;
  const v = m && m !== 'none' ? m.match(/^matrix\(([^,]+)/) : null;
  return v ? Number(parseFloat(v[1]).toFixed(3)) : 0;
});
const stat = (page) => page.evaluate(() => ({ sessions: document.getElementById('statSessions').textContent, streak: document.getElementById('statStreak').textContent, prog: document.getElementById('progLabel').textContent }));
async function volHero(page) {
  await page.click('#viewNav [data-view="volume"]');
  await wait(page, 1200);
  const h = await page.evaluate(() => ({ lbs: document.getElementById('volLbs').dataset.value, sets: document.getElementById('volSets').dataset.value, sessions: document.getElementById('volSessions').dataset.value }));
  await page.click('#viewNav [data-view="workout"]');
  await wait(page, 300);
  return h;
}
function logAll(s, date, routine, split, except = 0) {
  const list = ROUTINES[routine].splits[split];
  const n = list.length - except;
  for (const ex of list.slice(0, n)) for (let i = 0; i < (ex.type === 'timed' ? 1 : ex.sets); i++) setSet(s, date, routine, split, ex, i, true, `${date}T20:00:00.000Z`);
}
const vibCount = (page, v) => page.evaluate((v) => window.__vib.filter((x) => JSON.stringify(x) === JSON.stringify(v)).length, v);

// ---------------------------------------------------------------------------
// 1. Pointer: a quick tap and an early release do nothing; the first full hold starts the workout, the next logs one set.
{
  const { ctx, page } = await newPage();
  await go(page, url('2026-12-14'), false);
  await wait(page, 600);
  check('B0', 'Back is hidden before anything is confirmed', await page.locator('#backBtn').isHidden());

  await mouseHold(page, 80);
  await wait(page, 120);
  const tap = { sets: await doneSets(page), hint: await page.locator('#ctaHint').textContent(), hintShown: await page.evaluate(() => document.getElementById('ctaHint').classList.contains('show')) };
  await page.screenshot({ path: shot('01-quick-tap-hint.png') });
  check('H1', 'Quick tap (80 ms, mouse) before the workout starts does nothing and shows "Hold to start"', tap.sets === 0 && tap.hint === 'Hold to start' && tap.hintShown, tap);

  const c = await ctaCenter(page);
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await wait(page, 600);
  const mid = await fillScale(page);
  await page.mouse.up();
  await wait(page, 30);
  const justAfter = await fillScale(page);
  await wait(page, 800);
  const rel = { sets: await doneSets(page), fillAt600: mid, fillJustAfterRelease: justAfter, fillAfterSpring: await fillScale(page), holding: await page.evaluate(() => document.getElementById('cta').classList.contains('holding')) };
  check('H2', 'Release at 600 ms: fill was part-way, springs back to empty, nothing logged', rel.sets === 0 && rel.fillAt600 > 0.25 && rel.fillAt600 < 0.98 && rel.fillAfterSpring < 0.02 && !rel.holding, rel);

  // release at 640 ms, just under the 0.7 s threshold
  await mouseHold(page, 640);
  await wait(page, 700);
  check('H2b', 'Release at ~640 ms still does nothing', (await doneSets(page)) === 0 && (await page.locator('#ctaK').textContent()) === 'Start workout', { sets: await doneSets(page) });

  // first full hold starts the workout clock and logs nothing
  await mouseHold(page, 1000);
  await wait(page, 700);
  const started = { sets: await doneSets(page), k: await page.locator('#ctaK').textContent(), startedAt: await page.evaluate(() => Object.values(window.__ppl.state.days).some((d) => d.startedAt)), elapsed: await page.locator('#statTime').textContent() };
  check('H-START', 'The first full hold starts the workout (clock on, button now logs set 1), no set logged', started.sets === 0 && started.startedAt && /^Log set 1/.test(started.k) && /^0:0\d$/.test(started.elapsed), started);
  const vib0 = await vibCount(page, 35);
  await page.mouse.move(0, 0);
  await page.evaluate(() => { const h = document.getElementById('ctaHint'); h.classList.remove('show'); });
  await mouseHold(page, 80);
  await wait(page, 120);
  check('H1b', 'After the start, a quick tap shows "Hold to confirm"', (await page.locator('#ctaHint').textContent()) === 'Hold to confirm');

  await mouseHold(page, 1200);
  await wait(page, 150);
  const full = { sets: await doneSets(page), confirmedClass: await page.evaluate(() => document.getElementById('cta').classList.contains('confirmed')), firmHaptic: await vibCount(page, 35), pressed: await page.locator('.card[data-ex="bench-press"] .pill[data-i="0"]').getAttribute('aria-pressed') };
  check('H3', 'Full 1.2 s hold logs exactly one set, with the check pop and one firm haptic', full.sets === 1 && full.confirmedClass && full.firmHaptic - vib0 === 1 && full.pressed === 'true', full);
  await wait(page, 800);
  await mouseHold(page, 3000);
  await wait(page, 300);
  check('H3b', 'Holding 3 s confirms only once (no repeat while held)', (await doneSets(page)) === 2 && (await vibCount(page, 35)) - vib0 === 2, { sets: await doneSets(page) });

  // dragging off the button cancels
  await wait(page, 200);
  const c2 = await ctaCenter(page);
  await page.mouse.move(c2.x, c2.y);
  await page.mouse.down();
  await wait(page, 300);
  await page.mouse.move(c2.x, c2.y - 140, { steps: 4 });
  await wait(page, 1000);
  await page.mouse.up();
  await wait(page, 300);
  check('H3c', 'Sliding the finger off the button mid-hold cancels it', (await doneSets(page)) === 2, { sets: await doneSets(page) });

  // selection / callout
  const sel = await page.evaluate(() => {
    const cs = getComputedStyle(document.getElementById('cta'));
    const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    document.getElementById('cta').dispatchEvent(ev);
    return { userSelect: cs.userSelect || cs.webkitUserSelect, callout: cs.webkitTouchCallout ?? cs.getPropertyValue('-webkit-touch-callout'), contextMenuBlocked: ev.defaultPrevented, selection: String(window.getSelection()) };
  });
  check('H6', 'No text selection or callout: user-select none, touch-callout none, context menu blocked, nothing selected after holds', sel.userSelect === 'none' && sel.contextMenuBlocked && sel.selection === '' && (sel.callout === 'none' || sel.callout === ''), sel);

  // plain programmatic click never acts
  await page.evaluate(() => document.getElementById('cta').click());
  await wait(page, 200);
  check('H7', 'A plain click event (no hold) does nothing', (await doneSets(page)) === 2);
  check('HERR1', 'No console or page errors', page.__errors.length === 0, page.__errors);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 2. Touch (CDP touch events) and keyboard (Space / Enter held)
{
  const { ctx, page } = await newPage();
  await go(page, url('2026-12-21')); // Home Pilot Monday (workout started by go())
  await wait(page, 600);
  await touchHold(page, 90);
  await wait(page, 200);
  const t1 = await doneSets(page);
  await touchHold(page, 1250);
  await wait(page, 300);
  const t2 = await doneSets(page);
  check('H4', 'Touch: a quick tap does nothing; a 1.25 s touch hold logs one set (Home Pilot)', t1 === 0 && t2 === 1, { afterTap: t1, afterHold: t2, routine: (await page.evaluate(() => window.__ppl.view)).routine });

  await page.focus('#cta');
  await page.keyboard.down('Enter');
  await wait(page, 120);
  await page.keyboard.up('Enter');
  await wait(page, 300);
  const k1 = await doneSets(page);
  await page.keyboard.down(' ');
  await wait(page, 1200);
  await page.keyboard.up(' ');
  await wait(page, 300);
  const k2 = await doneSets(page);
  await page.focus('#cta');
  await page.keyboard.down('Enter');
  await wait(page, 1200);
  await page.keyboard.up('Enter');
  await wait(page, 300);
  const k3 = await doneSets(page);
  check('H5', 'Keyboard: a quick Enter does nothing; holding Space or Enter ~1.2 s confirms once each', k1 === 1 && k2 === 2 && k3 === 3, { quickEnter: k1, holdSpace: k2, holdEnter: k3 });
  check('HERR2', 'No console or page errors', page.__errors.length === 0, page.__errors);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 3. Back restores the earlier state exactly (mid-workout, every split, both routines)
{
  const { ctx, page } = await newPage();
  await go(page, url('2026-12-14'));
  await wait(page, 500);
  const results = [];
  for (const [date, routine] of [['2026-12-14', 'gym'], ['2026-12-21', 'home']]) {
    await go(page, url(date));
    await wait(page, 400);
    for (const split of ['Push', 'Pull', 'Legs']) {
      const cur = await page.evaluate(() => window.__ppl.view);
      if (cur.routine !== routine) await setMode(page, routine);
      if ((await page.evaluate(() => window.__ppl.view)).split !== split) { await page.click(`#splitTabs [data-split="${split}"]`); await wait(page, 400); }
      await mouseHold(page, 1150); // one set first, so Back has an earlier non-empty state to return to
      await wait(page, 250);
      const before = await snap(page);
      const ui0 = await stat(page);
      await mouseHold(page, 1150);
      await wait(page, 300);
      const mid = await stat(page);
      const backVisible = await page.locator('#backBtn').isVisible();
      await page.click('#backBtn');
      await wait(page, 400);
      const after = await snap(page);
      const ui1 = await stat(page);
      results.push({ routine, split, equal: JSON.stringify(before) === JSON.stringify(after), backVisible, progBefore: ui0.prog, progAfterConfirm: mid.prog, progAfterBack: ui1.prog });
    }
  }
  check('B1', 'Every split in both routines: Back after a confirm restores state exactly and the progress label', results.every((r) => r.equal && r.backVisible && r.progBefore === r.progAfterBack && r.progAfterConfirm !== r.progBefore), results);

  // several Backs in a row
  await go(page, url('2026-12-14'));
  await wait(page, 400);
  await page.click('#splitTabs [data-split="Legs"]').catch(() => {});
  await wait(page, 300);
  const legs0 = await snap(page);
  for (let i = 0; i < 3; i++) { await mouseHold(page, 1150); await wait(page, 200); }
  await page.screenshot({ path: shot('05-back-visible.png') });
  const layout = await page.evaluate(() => {
    const b = document.getElementById('backBtn').getBoundingClientRect(), c = document.getElementById('cta').getBoundingClientRect();
    return { scrollW: document.documentElement.scrollWidth, back: { w: Math.round(b.width), h: Math.round(b.height) }, cta: { left: Math.round(c.left), right: Math.round(c.right), w: Math.round(c.width) } };
  });
  check('L1', 'At 393 px with Back showing: no horizontal overflow, Back ≥ 44 pt, button fully on screen', layout.scrollW <= 393 && layout.back.w >= 44 && layout.back.h >= 44 && layout.cta.right <= 393 && layout.cta.left >= 0, layout);
  for (let i = 0; i < 3; i++) { await page.click('#backBtn'); await wait(page, 250); }
  const legs1 = await snap(page);
  check('B3', 'Three confirms then three Backs returns to the starting state; Back hides when nothing is left', JSON.stringify(legs0) === JSON.stringify(legs1) && await page.locator('#backBtn').isHidden(), { depth: await page.evaluate(() => window.__ppl.undoDepth) });
  check('HERR3', 'No console or page errors', page.__errors.length === 0, page.__errors);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 4. Back after the confirm that completes a workout: session, streak and Volume come back too
{
  const { ctx, page } = await newPage();
  await go(page, url('2026-12-14'));
  await wait(page, 400);
  const s = emptyState();
  logAll(s, '2026-12-11', 'gym', 'Legs'); // Friday Legs done -> streak 1, Monday's rotation is Push
  completeSession(s, '2026-12-11', 'gym', 'Legs', '2026-12-11T21:00:00.000Z');
  logAll(s, '2026-12-14', 'gym', 'Push', 1); // Monday: everything but the walk
  await seed(page, s);
  const before = await snap(page);
  const ui0 = await stat(page);
  const vol0 = await volHero(page);
  await mouseHold(page, 1200); // marks the walk done -> session logged
  await page.waitForSelector('#complete:not([hidden])', { timeout: 5000 });
  await wait(page, 1600);
  await page.screenshot({ path: shot('06-completed.png') });
  await page.click('#cDone');
  await wait(page, 500);
  const ui1 = await stat(page);
  const vol1 = await volHero(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(page, 200);
  await page.screenshot({ path: shot('07-after-complete-back-visible.png') });
  await page.click('#backBtn');
  await wait(page, 700);
  const after = await snap(page);
  const ui2 = await stat(page);
  const vol2 = await volHero(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(page, 200);
  await page.screenshot({ path: shot('08-after-back-restored.png') });
  const banner = await page.locator('#doneBanner').isHidden();
  check('B2', 'Back after completing: session count, streak, progress, Volume totals and stored state all return to before',
    JSON.stringify(before) === JSON.stringify(after) && ui1.sessions === '2' && ui1.streak === '2' && ui2.sessions === ui0.sessions && ui2.streak === ui0.streak && ui2.prog === ui0.prog
    && JSON.stringify(vol2) === JSON.stringify(vol0) && JSON.stringify(vol1) !== JSON.stringify(vol0) && banner,
    { before: { ...ui0, vol: vol0 }, completed: { ...ui1, vol: vol1 }, afterBack: { ...ui2, vol: vol2 }, stateEqual: JSON.stringify(before) === JSON.stringify(after), bannerHidden: banner });
  // and the workout can be completed again (exactly once)
  await mouseHold(page, 1200);
  await page.waitForSelector('#complete:not([hidden])', { timeout: 5000 });
  await page.click('#cDone');
  await wait(page, 400);
  const again = await page.evaluate(() => window.__ppl.state.sessions.length);
  check('B2b', 'Holding again re-completes the workout exactly once', again === 2, { sessions: again });
  // the "Workout complete" state of the button also needs a hold to open the share screen
  await mouseHold(page, 100);
  await wait(page, 300);
  const tapAlt = await page.locator('#complete').isHidden();
  await mouseHold(page, 1200);
  await wait(page, 500);
  const holdAlt = await page.locator('#complete').isVisible();
  check('H8', '"Workout complete" button: a tap does nothing, a hold opens the share screen', tapAlt && holdAlt, { tapKeptClosed: tapAlt, holdOpened: holdAlt });
  check('HERR4', 'No console or page errors', page.__errors.length === 0, page.__errors);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 5. Fill frames (real-time screenshots of the dock while holding)
{
  const { ctx, page } = await newPage();
  await go(page, url('2026-12-14'));
  await wait(page, 600);
  const clip = { x: 0, y: 852 - 120, width: 393, height: 120 };
  const c = await ctaCenter(page);
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  const t0 = Date.now();
  const frames = [];
  for (const target of [80, 330, 580, 830]) {
    const dt = target - (Date.now() - t0);
    if (dt > 0) await wait(page, dt);
    const sc = await fillScale(page);
    await page.screenshot({ path: shot(`02-fill-${String(target).padStart(4, '0')}ms.png`), clip });
    frames.push({ ms: target, fill: sc });
  }
  await wait(page, Math.max(0, 1080 - (Date.now() - t0)));
  await page.screenshot({ path: shot('03-confirm-check-pop.png'), clip });
  await page.mouse.up();
  await wait(page, 900);
  await page.screenshot({ path: shot('04-after-confirm-back.png') });
  const rising = frames.every((f, i) => i === 0 || f.fill >= frames[i - 1].fill);
  check('H9', 'Fill sweeps forward while held (frames saved)', rising && frames[frames.length - 1].fill > 0.6, frames);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 6. Reduced motion: hold still works
{
  const { ctx, page } = await newPage({ reducedMotion: 'reduce' });
  await go(page, url('2026-12-14'));
  await wait(page, 500);
  await mouseHold(page, 200);
  await wait(page, 200);
  const a = await doneSets(page);
  await mouseHold(page, 1200);
  await wait(page, 400);
  const b = await doneSets(page);
  check('H10', 'prefers-reduced-motion: tap does nothing, hold confirms once', a === 0 && b === 1, { afterTap: a, afterHold: b });
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 7. Screen recording: tap hint, early release, full hold + check pop, Back; then complete + Back
{
  const vdir = path.join(OUT, 'video-tmp');
  const ctx = await browser.newContext({ ...device, deviceScaleFactor: 2, recordVideo: { dir: vdir, size: VIEWPORT } });
  await ctx.addInitScript(STUBS);
  const page = await ctx.newPage();
  await go(page, url('2026-12-14'));
  await wait(page, 1200);
  await mouseHold(page, 90); await wait(page, 1600);          // quick tap -> hint
  await mouseHold(page, 550); await wait(page, 1400);         // early release -> springs back
  await mouseHold(page, 1250); await wait(page, 1500);        // full hold -> fill, check pop, set logged
  await wait(page, 500);
  await mouseHold(page, 1250); await wait(page, 1400);        // second set
  await page.click('#backBtn'); await wait(page, 1400);       // Back
  await page.click('#backBtn'); await wait(page, 1400);       // Back again
  const s = emptyState();
  logAll(s, '2026-12-11', 'gym', 'Legs');
  completeSession(s, '2026-12-11', 'gym', 'Legs', '2026-12-11T21:00:00.000Z');
  logAll(s, '2026-12-14', 'gym', 'Push', 1);
  await seed(page, s);
  await wait(page, 1000);
  await mouseHold(page, 1250); await wait(page, 3000);        // completes the workout
  await page.click('#cDone'); await wait(page, 900);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await wait(page, 900);
  await page.click('#backBtn'); await wait(page, 2200);       // Back: session, streak and progress return
  await ctx.close();
  const vids = (await readdir(vdir)).filter((f) => f.endsWith('.webm'));
  if (vids[0]) await rename(path.join(vdir, vids[0]), shot('hold-and-back-393x852.webm'));
  await rm(vdir, { recursive: true, force: true });
  check('VIDEO', 'Recording of the hold fill and Back saved', !!vids[0], 'docs/evidence/hold/hold-and-back-393x852.webm');
}

await browser.close();
const passed = checks.filter((c) => c.pass).length;
const out = JSON.stringify({ ranAt: new Date().toISOString(), viewport: VIEWPORT, passed, total: checks.length, checks }, null, 2);
await writeFile(shot('results.json'), out);
console.log(`\n${passed}/${checks.length} hold/back checks passed`);
process.exit(passed === checks.length ? 0 : 1);
