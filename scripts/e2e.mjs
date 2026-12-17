// Headless verification of the single-file build (and the optional site/ build) at 393 x 852.
// Writes screenshots, a screen recording and results.json to docs/evidence/.
import { chromium } from 'playwright';
import { mkdir, rm, readFile, writeFile, readdir, rename } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import { ROUTINES } from '../src/exercises.js';
import { emptyState, setSet, STORAGE_KEY } from '../src/store.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EVID = path.join(root, 'docs/evidence');
const SINGLE = path.join(root, 'dist-single/ppl-tracker.html');
const url = (date) => pathToFileURL(SINGLE).href + (date ? `?date=${date}` : '');
const shot = (name) => path.join(EVID, name);
const PRIV = path.join(EVID, 'private'); // gitignored: evidence that shows decrypted Watch data
const pshot = (name) => path.join(PRIV, name);

// The password is read into memory only; it is never logged or written to evidence.
const PASSWORD = (await readFile(path.join(root, 'PASSWORD.txt'), 'utf8')).trim();
const WATCH = JSON.parse(await readFile(path.join(root, 'private/watch-sessions.json'), 'utf8'));
// Plaintext markers that must never appear in a shipped bundle or committed evidence.
const MARKERS = [
  ...WATCH.map((w) => w.date),
  ...WATCH.map((w) => `${w.kcal} kcal`),
  ...WATCH.map((w) => `"kcal":${w.kcal}`),
  ...WATCH.map((w) => `kcal: ${w.kcal}`),
];
const leaks = (text) => MARKERS.filter((m) => text.includes(m)).length;
// Evidence uses 2026-12-14 as a test date, so bare dates are not markers there; calorie/duration records are.
const RECORD_MARKERS = MARKERS.filter((m) => m.includes('kcal')).concat(WATCH.map((w) => `"durationMin":${w.durationMin},"kcal"`));
const recordLeaks = (text) => RECORD_MARKERS.filter((m) => text.includes(m)).length;

// keep docs/evidence/live/ (scripts/verify-live.mjs) and docs/evidence/hold/ (scripts/e2e-hold.mjs); regenerate everything else
await mkdir(EVID, { recursive: true });
for (const f of await readdir(EVID)) if (f !== 'live' && f !== 'hold') await rm(path.join(EVID, f), { recursive: true, force: true });
await mkdir(PRIV, { recursive: true });

const checks = [];
function check(id, name, pass, detail) {
  checks.push({ id, name, pass: !!pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  [${id}] ${name}${detail !== undefined ? '  ' + JSON.stringify(detail) : ''}`);
}

const VIEWPORT = { width: 393, height: 852 };
const device = { viewport: VIEWPORT, deviceScaleFactor: 3, isMobile: true, hasTouch: true };

// Stubs for things headless Chrome can't do (share sheet, mailto) so their payloads can be inspected.
const STUBS = () => {
  window.__shares = []; window.__mailto = []; window.__copied = [];
  navigator.share = async (d) => { window.__shares.push({ title: d.title, text: d.text, files: d.files ? d.files.map((f) => f.name) : null }); };
  navigator.canShare = (d) => !(d && d.files);
  try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__copied.push(t); } }, configurable: true }); } catch {}
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.href.startsWith('mailto:')) { window.__mailto.push(this.href); return; } return orig.call(this); };
};

const browser = await chromium.launch();

async function newPage(opts = {}) {
  const ctx = await browser.newContext({ ...device, ...opts });
  await ctx.addInitScript(STUBS);
  const page = await ctx.newPage();
  page.__errors = [];
  page.__requests = [];
  page.on('pageerror', (e) => page.__errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.__errors.push(m.text()); });
  page.on('request', (r) => page.__requests.push(r.url()));
  return { ctx, page };
}

async function unlockUI(page, password = PASSWORD) {
  await page.fill('#lockPass', password);
  await page.click('#lockSubmit');
  await page.waitForFunction(() => !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
}
async function go(page, u) {
  await page.goto(u);
  if (await page.evaluate(() => document.documentElement.classList.contains('locked'))) await unlockUI(page);
}
// The red button is press-and-hold (~1 s). Real mouse down, hold, release.
async function holdCTA(page, ms = 1150) {
  const b = await page.locator('#cta').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
  await page.waitForTimeout(60);
}
async function settle(page, ms = 700) { await page.waitForTimeout(ms); }
const txt = (page, sel) => page.locator(sel).first().textContent();

// Freeze every running animation/transition at time t (ms) for deterministic frame captures.
async function freezeAt(page, t) {
  await page.evaluate((t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t; } }, t);
}
async function unfreeze(page) {
  await page.evaluate(() => { for (const a of document.getAnimations()) { try { a.finish(); } catch { a.play(); } } });
}

// ---------------------------------------------------------------------------
// 0. Lock screen + encryption: no plaintext Watch data shipped, real unlock with the password
{
  for (const f of ['site/app.js', 'site/index.html', 'dist-single/ppl-tracker.html', 'src/vault.js', 'src/exercises.js']) {
    const n = leaks(await readFile(path.join(root, f), 'utf8'));
    check('ENC1', `No plaintext Watch history in ${f}`, n === 0, { markerHits: n, markersChecked: MARKERS.length });
  }
  const { ctx, page } = await newPage();
  await page.goto(url('2026-12-14'));
  await settle(page, 500);
  await page.screenshot({ path: shot('00-lock-screen.png') });
  const fresh = await page.evaluate(() => {
    const u = document.querySelector('#lockForm input[name="username"]');
    const p = document.querySelector('#lockForm input[name="password"]');
    return {
      locked: document.documentElement.classList.contains('locked'),
      lockVisible: !!document.getElementById('lock').offsetParent,
      appVisible: !!document.getElementById('app').offsetParent,
      form: document.getElementById('lockForm').tagName,
      username: { type: u.type, autocomplete: u.getAttribute('autocomplete'), value: u.value, visible: !!u.offsetParent },
      password: { type: p.type, autocomplete: p.getAttribute('autocomplete'), required: p.required },
      submit: document.querySelector('#lockForm button[type="submit"]')?.textContent.trim(),
      keepChecked: document.getElementById('lockKeep').checked,
      watchRows: document.querySelectorAll('#watchList li').length,
      html: document.documentElement.outerHTML,
    };
  });
  check('LOCK1', 'Fresh load shows the lock screen; app hidden', fresh.locked && fresh.lockVisible && !fresh.appVisible);
  check('LOCK2', 'Semantic form: username (autocomplete=username, value camp, visible) + password (current-password, required) + submit Unlock + keep checked',
    fresh.form === 'FORM' && fresh.username.type === 'text' && fresh.username.autocomplete === 'username' && fresh.username.value === 'camp' && fresh.username.visible
    && fresh.password.type === 'password' && fresh.password.autocomplete === 'current-password' && fresh.password.required && fresh.submit === 'Unlock' && fresh.keepChecked,
    { username: fresh.username, password: fresh.password, submit: fresh.submit, keepChecked: fresh.keepChecked });
  check('LOCK3', 'Locked page DOM contains no plaintext Watch history', fresh.watchRows === 0 && leaks(fresh.html) === 0, { watchRows: fresh.watchRows, markerHits: leaks(fresh.html) });

  // wrong password
  const reqsBefore = page.__requests.length;
  await page.fill('#lockPass', 'definitely-not-it');
  await page.click('#lockSubmit');
  await page.waitForSelector('#lockError:not([hidden])', { timeout: 15000 });
  await settle(page, 500);
  await page.screenshot({ path: shot('00b-lock-wrong-password.png') });
  const wrong = await page.evaluate(() => ({ locked: document.documentElement.classList.contains('locked'), error: document.getElementById('lockError').textContent, invalid: document.getElementById('lockPass').getAttribute('aria-invalid') }));
  check('LOCK4', 'Wrong password shows an inline error and stays locked', wrong.locked && /Wrong password/.test(wrong.error) && wrong.invalid === 'true', wrong);
  check('LOCK5', 'Unlock attempt makes zero network requests', page.__requests.length === reqsBefore, { newRequests: page.__requests.slice(reqsBefore) });

  // correct password
  const t0 = Date.now();
  await unlockUI(page);
  const unlockMs = Date.now() - t0;
  await settle(page, 500);
  await page.screenshot({ path: shot('00c-unlocked-app.png') });
  await page.evaluate(() => { document.getElementById('watchDrawer').open = true; window.scrollTo(0, document.body.scrollHeight); });
  await settle(page, 400);
  await page.screenshot({ path: pshot('00d-unlocked-watch-history.png') });
  const un = await page.evaluate(() => ({
    locked: document.documentElement.classList.contains('locked'),
    cards: document.querySelectorAll('.card').length,
    rows: [...document.querySelectorAll('#watchList li')].map((l) => l.textContent.replace(/\s+/g, ' ').trim()),
    stored: !!localStorage.getItem('ppl.unlock'),
  }));
  const expectRows = WATCH.length;
  const rowsMatch = un.rows.length === expectRows && WATCH.every((w) => un.rows.some((r) => r.includes(`${w.kcal} kcal`) && r.includes(`${w.durationMin} min`) && r.includes(w.split)));
  check('LOCK6', 'Correct password (from PASSWORD.txt) unlocks: workouts render and the Watch history decrypts to all 7 sessions', !un.locked && un.cards === 8 && rowsMatch && un.stored, { cards: un.cards, watchRows: un.rows.length, rowsMatchPrivateData: rowsMatch, keptUnlocked: un.stored, unlockMs });

  await page.reload();
  await settle(page, 400);
  const re = await page.evaluate(() => ({ locked: document.documentElement.classList.contains('locked'), rows: document.querySelectorAll('#watchList li').length }));
  check('LOCK7', 'Unlocked state persists across reload (Keep unlocked)', !re.locked && re.rows === 7, re);

  await holdCTA(page); // log a set so there is workout data to keep
  await page.click('#restSkip');
  await page.click('#menuBtn');
  await settle(page, 500);
  await page.click('#lockBtn');
  await settle(page, 300);
  const relock = await page.evaluate(() => ({ locked: document.documentElement.classList.contains('locked'), rows: document.querySelectorAll('#watchList li').length, stored: !!localStorage.getItem('ppl.unlock'), workoutsKept: !!localStorage.getItem('ppl.v1') }));
  await page.reload();
  const relockReload = await page.evaluate(() => document.documentElement.classList.contains('locked'));
  check('LOCK8', 'Menu → Lock re-locks (clears decrypted history, keeps workouts) and stays locked after reload', relock.locked && relock.rows === 0 && !relock.stored && relock.workoutsKept && relockReload, { ...relock, lockedAfterReload: relockReload });

  // Keep unlocked unchecked -> unlocked for this visit only
  await page.uncheck('#lockKeep', { force: true });
  await unlockUI(page);
  const noKeep = await page.evaluate(() => !!localStorage.getItem('ppl.unlock'));
  await page.reload();
  const noKeepReload = await page.evaluate(() => document.documentElement.classList.contains('locked'));
  check('LOCK9', 'With "Keep unlocked" unchecked, nothing is stored and reload asks again', !noKeep && noKeepReload, { stored: noKeep, lockedAfterReload: noKeepReload });
  check('ERR0', 'No console or page errors on the lock screen flow', page.__errors.length === 0, page.__errors);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 1. Layout at 393 x 852, no horizontal scroll, self-contained (no network)
{
  const { ctx, page } = await newPage();
  await go(page, url('2026-12-14'));
  await settle(page);
  await page.screenshot({ path: shot('01-layout-monday-393x852.png') });
  const m = await page.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, bodyW: document.body.scrollWidth }));
  check('DW1', 'No horizontal scroll at 393x852', m.scrollW <= 393 && m.bodyW <= 393, m);
  // scroll through the whole page and re-check at the bottom
  await page.evaluate(() => { document.getElementById('watchDrawer').open = true; window.scrollTo(0, document.body.scrollHeight); });
  await settle(page, 400);
  const m2 = await page.evaluate(() => document.documentElement.scrollWidth);
  check('DW1b', 'No horizontal scroll with drawer open, scrolled to bottom', m2 <= 393, { scrollW: m2 });
  const external = page.__requests.filter((u) => !u.startsWith('file:') && !u.startsWith('data:'));
  check('SELF', 'Single file makes no network requests (CSS, JS and icons inlined)', external.length === 0, { requests: page.__requests.length, external });
  const sw = await page.evaluate(() => ({ dataSw: document.documentElement.dataset.sw ?? null, swRegs: 'serviceWorker' in navigator }));
  check('SW-SINGLE', 'Single file never registers a service worker', sw.dataSw === null, sw);
  check('ERR1', 'No console or page errors', page.__errors.length === 0, page.__errors);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 2. Split auto-select and Home Pilot default
{
  const cases = [
    ['2026-12-14', 'Monday', 'gym', 'Push', '02-split-monday.png'],
    ['2026-12-15', 'Tuesday', 'gym', 'Pull', null],
    ['2026-12-16', 'Wednesday', 'gym', 'Legs', null],
    ['2026-12-17', 'Thursday', 'gym', 'Push', '03-split-thursday.png'],
    ['2026-12-18', 'Friday', 'gym', 'Pull', null],
    ['2026-12-19', 'Saturday', 'gym', 'Push', '04-split-saturday.png'],
    ['2026-12-20', 'Sunday (day before pilot)', 'gym', 'Push', null],
    ['2026-12-21', 'Mon Dec 21 (pilot day 1)', 'home', 'Push', '05-home-pilot-dec21.png'],
    ['2027-01-01', 'Fri Jan 1 (pilot)', 'home', 'Pull', null],
    ['2027-01-03', 'Sun Jan 3 (pilot last day)', 'home', 'Push', null],
    ['2027-01-04', 'Mon Jan 4 (after pilot)', 'gym', 'Push', null],
  ];
  const { ctx, page } = await newPage();
  for (const [date, label, routine, split, file] of cases) {
    await go(page, url(date));
    await settle(page, 250);
    const v = await page.evaluate(() => window.__ppl.view);
    const selTab = await page.locator('.tab[aria-selected="true"]').getAttribute('data-split');
    const selRoutine = await page.locator('.seg-btn[aria-selected="true"]').getAttribute('data-routine');
    check('DW2', `${label} ${date} -> ${routine} ${split}`, v.routine === routine && v.split === split && selTab === split && selRoutine === routine, { view: v, selTab, selRoutine });
    if (file) await page.screenshot({ path: shot(file) });
  }
  // weekend note
  await go(page, url('2026-12-19'));
  const note = await txt(page, '#dayNote');
  check('DW2b', 'Saturday shows rest-day note with next split', /Next up: Push/.test(note), note);
  // manual switch works and sticks for that day
  await go(page, url('2026-12-22'));
  await page.click('.seg-btn[data-routine="gym"]');
  await settle(page, 300);
  await page.reload();
  const after = await page.evaluate(() => window.__ppl.view.routine);
  await go(page, url('2026-12-23'));
  const nextDay = await page.evaluate(() => window.__ppl.view.routine);
  check('DW2c', 'Manual routine switch sticks for the day, default returns next day', after === 'gym' && nextDay === 'home', { after, nextDay });
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 3. Interactions, persistence, completion, streak, prefill, share/export/import
{
  const { ctx, page } = await newPage();
  await go(page, url('2026-12-14'));
  await settle(page);

  // weight +5 then check two sets
  await page.locator('.card[data-ex="bench-press"] [data-act="plus"]').click();
  await settle(page, 200);
  const benchPill = (i) => page.locator(`.card[data-ex="bench-press"] .pill[data-i="${i}"]`);

  // --- check animation frames (deterministic: freeze animations at fixed times)
  await benchPill(0).click();
  await freezeAt(page, 0);
  const clip = await page.locator('.card[data-ex="bench-press"]').boundingBox();
  const c = { x: 0, y: Math.max(0, clip.y - 8), width: 393, height: Math.min(852, clip.height + 16) };
  for (const t of [0, 60, 120, 200, 320, 600]) {
    await freezeAt(page, t);
    await page.screenshot({ path: shot(`06-check-anim-${String(t).padStart(3, '0')}ms.png`), clip: c });
  }
  await unfreeze(page);
  await settle(page, 300);
  await page.screenshot({ path: shot('07-rest-timer-running.png') });
  const restVisible = await page.locator('#rest').isVisible();
  const restTime = await txt(page, '#restTime');
  check('REST1', 'Checking a set starts a visible 90s rest countdown', restVisible && /^1:(29|30)$/.test(restTime), { restVisible, restTime });
  // +30s
  await page.click('#restAdd');
  const plus30 = await txt(page, '#restTime');
  check('REST2', '+30s adds time', /^(1:59|2:00)$/.test(plus30), plus30);
  // focus moved to next set
  const nextIs = await page.locator('.pill.is-next').getAttribute('aria-label');
  check('FLOW1', 'After a tap, the next set is highlighted', /Bench Press set 2/.test(nextIs), nextIs);
  // skip
  await page.click('#restSkip');
  check('REST3', 'Skip hides the rest timer', !(await page.locator('#rest').isVisible()));

  await benchPill(1).click();
  await settle(page, 300);
  await page.screenshot({ path: shot('08-persist-before-reload.png') });
  const before = await page.evaluate(() => ({ w: document.querySelector('.card[data-ex="bench-press"] input').value, sets: [...document.querySelectorAll('.card[data-ex="bench-press"] .pill')].map((p) => p.getAttribute('aria-pressed')) }));
  await page.reload();
  await settle(page);
  const after = await page.evaluate(() => ({ w: document.querySelector('.card[data-ex="bench-press"] input').value, sets: [...document.querySelectorAll('.card[data-ex="bench-press"] .pill')].map((p) => p.getAttribute('aria-pressed')) }));
  await page.screenshot({ path: shot('09-persist-after-reload.png') });
  check('DW3a', 'Weight and checked sets survive reload', before.w === '190' && after.w === '190' && JSON.stringify(after.sets) === JSON.stringify(['true', 'true', 'false']), { before, after });

  // finish bench via the CTA -> card collapses, next exercise becomes current
  await holdCTA(page);
  await settle(page, 900);
  await page.screenshot({ path: shot('10-progression-bench-done.png') });
  const prog = await page.evaluate(() => ({
    benchDone: document.querySelector('.card[data-ex="bench-press"]').classList.contains('is-done'),
    benchCollapsed: document.querySelector('.card[data-ex="bench-press"]').classList.contains('is-collapsed'),
    current: document.querySelector('.card.is-current')?.dataset.ex,
    fill: document.getElementById('progFill').style.transform,
  }));
  check('FLOW2', 'Finished exercise collapses with a check; next exercise is highlighted', prog.benchDone && prog.benchCollapsed && prog.current === 'incline-db-press', prog);

  // rest timer reaching zero (fast-forward the clock)
  await page.clock.install();
  await holdCTA(page); // incline set 1
  await page.clock.fastForward(91000);
  await page.waitForTimeout(120);
  await page.screenshot({ path: shot('11-rest-timer-zero-cue.png') });
  const goState = await page.evaluate(() => ({ cls: document.getElementById('rest').className, label: document.getElementById('restLabel').textContent, time: document.getElementById('restTime').textContent }));
  check('REST4', 'At zero the timer shows GO with a pulse cue', /is-go/.test(goState.cls) && goState.time === '0:00' && /^Go/.test(goState.label), goState);

  // complete the rest of the workout via the one-thumb CTA
  const statsBefore = await page.evaluate(() => ({ s: document.getElementById('statSessions').textContent, k: document.getElementById('statStreak').textContent }));
  for (let i = 0; i < 40; i++) {
    const done = await page.evaluate(() => window.__ppl.state.sessions.length > 0);
    if (done) break;
    await holdCTA(page);
  }
  await page.waitForSelector('#complete:not([hidden])');
  // completion frames
  for (const t of [100, 450, 800, 1100, 1800]) {
    await freezeAt(page, t);
    await page.screenshot({ path: shot(`12-completion-${String(t).padStart(4, '0')}ms.png`) });
  }
  await unfreeze(page);
  const comp = await page.evaluate(() => ({ title: document.getElementById('cTitle').textContent, session: document.getElementById('cSession').textContent, streak: document.getElementById('cStreak').textContent, sets: document.getElementById('cSets').textContent }));
  check('DONE1', 'Completion moment shows title, session #, streak, sets', comp.title === 'Push complete' && comp.session === '#1' && comp.streak === '1' && comp.sets === '22', comp);

  // share / copy / email from completion screen
  await page.click('#complete [data-share="share"]');
  await page.click('#complete [data-share="copy"]');
  await settle(page, 150);
  await page.screenshot({ path: shot('13-share-copied-toast.png') });
  await page.click('#complete [data-share="email"]');
  const shared = await page.evaluate(() => ({ shares: window.__shares, mailto: window.__mailto, copied: window.__copied }));
  const s0 = shared.shares[0];
  check('SHARE1', 'Share sends a plain-text summary to navigator.share', s0 && /PPL · Push · Gym PPL/.test(s0.text) && /Mon Dec 14, 2026 · \d+ min/.test(s0.text) && /Bench Press: 3\/3 sets @ 190 lb/.test(s0.text), s0);
  check('SHARE2', 'Copy puts the same summary on the clipboard', shared.copied[0] === s0?.text);
  const mail = shared.mailto[0] || '';
  const mu = new URL(mail.replace('mailto:', 'http://x/'));
  check('SHARE3', 'Email opens mailto with no address, subject "PPL session <date> <split>", summary as body',
    mail.startsWith('mailto:?') && mu.searchParams.get('subject') === 'PPL session 2026-12-14 Push' && mu.searchParams.get('body') === s0?.text, { href: mail.slice(0, 90) + '…' });
  await writeFile(shot('session-summary.txt'), s0?.text || '');

  await page.click('#cDone');
  await settle(page, 400);
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page, 300);
  await page.screenshot({ path: shot('14-after-complete-banner.png') });
  const statsAfter = await page.evaluate(() => ({ s: document.getElementById('statSessions').textContent, k: document.getElementById('statStreak').textContent }));
  check('DW3b', 'Finishing a session bumps session count and streak', statsBefore.s === '0' && statsAfter.s === '1' && Number(statsAfter.k) > Number(statsBefore.k), { statsBefore, statsAfter });

  // Tuesday: finish Pull -> count 2, streak 2
  await go(page, url('2026-12-15'));
  await settle(page, 300);
  for (let i = 0; i < 40; i++) {
    if (await page.evaluate(() => window.__ppl.state.sessions.length > 1)) break;
    await holdCTA(page);
  }
  await page.waitForSelector('#complete:not([hidden])');
  await page.click('#cDone');
  const tue = await page.evaluate(() => ({ s: document.getElementById('statSessions').textContent, k: document.getElementById('statStreak').textContent }));
  check('DW3c', 'Second weekday session: count 2, streak 2', tue.s === '2' && tue.k === '2', tue);

  // Thursday Push: pre-filled from Monday's logged weight, sets fresh
  await go(page, url('2026-12-17'));
  await settle(page);
  await page.screenshot({ path: shot('15-prefill-thursday.png') });
  const pre = await page.evaluate(() => ({ w: document.querySelector('.card[data-ex="bench-press"] input').value, anyChecked: !!document.querySelector('.pill[aria-pressed="true"]') }));
  check('DW3d', 'Next Push session pre-fills last logged weight (190) with fresh sets', pre.w === '190' && !pre.anyChecked, pre);

  // Watch drawer
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await settle(page, 300);
  await page.screenshot({ path: shot('16-watch-drawer-collapsed.png') });
  const closed = await page.evaluate(() => ({ open: document.getElementById('watchDrawer').open, count: document.getElementById('watchCount').textContent, rows: document.querySelectorAll('#watchList li').length }));
  await page.click('#watchDrawer summary');
  await settle(page, 400);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await settle(page, 200);
  await page.screenshot({ path: pshot('17-watch-drawer-open.png') });
  const rows = await page.$$eval('#watchList li', (ls) => ls.map((l) => l.innerText.replace(/\s+/g, ' ').trim()));
  check('DW4', 'Watch drawer collapsed by default with 7 seeded sessions', !closed.open && closed.count === '7' && closed.rows === 7 && rows.length === 7, { closed, rowsRendered: rows.length });

  // Menu sheet: export / import
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click('#menuBtn');
  await settle(page, 600);
  await page.screenshot({ path: shot('18-menu-sheet.png') });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#exportBtn')]);
  const backupPath = shot('backup-export.json');
  await dl.saveAs(backupPath);
  const backup = JSON.parse(await readFile(backupPath, 'utf8'));
  check('EXP1', 'Export backup downloads a JSON file with all sessions', dl.suggestedFilename() === 'ppl-backup-2026-12-17.json' && backup.app === 'ppl-tracker' && backup.data.sessions.length === 2, { file: dl.suggestedFilename(), sessions: backup.data.sessions.length });

  // Import into a fresh "device"
  const fresh = await newPage();
  await go(fresh.page, url('2026-12-17'));
  await settle(fresh.page, 300);
  const emptyCount = await txt(fresh.page, '#statSessions');
  fresh.page.on('dialog', (d) => d.accept());
  await fresh.page.setInputFiles('#importFile', backupPath);
  await settle(fresh.page, 600);
  await fresh.page.screenshot({ path: shot('19-import-on-fresh-device.png') });
  const imp = await fresh.page.evaluate(() => ({ count: document.getElementById('statSessions').textContent, w: document.querySelector('.card[data-ex="bench-press"] input').value, toast: document.getElementById('toast').textContent }));
  await fresh.page.reload();
  const impReload = await fresh.page.evaluate(() => document.getElementById('statSessions').textContent);
  check('IMP1', 'Import JSON on a fresh device restores sessions and weights (and survives reload)', emptyCount === '0' && imp.count === '2' && imp.w === '190' && impReload === '2', { emptyCount, imp, impReload });
  check('ERR3', 'No console or page errors during the full flow', page.__errors.length === 0 && fresh.page.__errors.length === 0, [...page.__errors, ...fresh.page.__errors]);
  await fresh.ctx.close();
  await ctx.close();
}

// ---------------------------------------------------------------------------
// Press-and-hold on +5 repeats; a single tap on -5 steps once
{
  const { ctx, page } = await newPage();
  await go(page, url('2026-12-14'));
  await settle(page, 300);
  const plus = page.locator('.card[data-ex="bench-press"] [data-act="plus"]');
  await plus.hover();
  await page.mouse.down();
  await page.waitForTimeout(1100);
  await page.mouse.up();
  await settle(page, 200);
  const held = Number(await page.locator('.card[data-ex="bench-press"] input').inputValue());
  await page.locator('.card[data-ex="bench-press"] [data-act="minus"]').click();
  const tapped = Number(await page.locator('.card[data-ex="bench-press"] input').inputValue());
  check('HOLD', 'Press-and-hold +5 repeats; a tap on -5 steps once', held >= 200 && tapped === held - 5, { start: 185, held, tapped });
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 6. Tap targets >= 44pt and crimson only on interactive highlights, in several UI states
{
  const { ctx, page } = await newPage();
  await go(page, url('2026-12-14'));
  await settle(page);
  await page.locator('.card[data-ex="bench-press"] .pill[data-i="0"]').click();
  await settle(page, 700);

  const audit = () => page.evaluate(() => {
    const CRIMSON = /rgba?\(217,\s*38,\s*56/;
    const interactiveSel = 'button, a[href], input, summary, label, [role="tab"], [role="tablist"], [tabindex]';
    const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !el.closest('[hidden], [inert]'); };
    const small = [];
    for (const el of document.querySelectorAll('button, a[href], summary, input:not([type="file"]), [role="tab"]')) {
      if (!visible(el)) continue;
      const target = el.matches('input') && el.closest('label') ? el.closest('label') : el;
      const r = target.getBoundingClientRect();
      if (r.width < 44 - 0.5 || r.height < 44 - 0.5) small.push({ el: el.className || el.tagName, w: Math.round(r.width), h: Math.round(r.height) });
    }
    const uses = [];
    const props = ['color', 'background-color', 'border-top-color', 'border-bottom-color', 'border-left-color', 'border-right-color', 'outline-color', 'fill', 'stroke', 'text-decoration-color'];
    for (const el of document.querySelectorAll('body *')) {
      if (!visible(el)) continue;
      for (const pseudo of [null, '::before', '::after']) {
        const cs = getComputedStyle(el, pseudo);
        if (pseudo && (cs.content === 'none' || cs.content === 'normal')) continue;
        for (const p of props) {
          const v = cs.getPropertyValue(p);
          if (!CRIMSON.test(v)) continue;
          if (p.startsWith('border') && parseFloat(cs.getPropertyValue(p.replace('-color', '-width'))) === 0) continue;
          if (p === 'outline-color' && cs.outlineStyle === 'none') continue;
          if (p === 'color' && ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
          if (p === 'text-decoration-color' && !cs.textDecorationLine.includes('underline')) continue;
          if ((p === 'fill' || p === 'stroke') && !(el instanceof SVGElement)) continue;
          uses.push({ el: (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className) || el.tagName, pseudo, prop: p, interactive: !!el.closest(interactiveSel) });
        }
      }
    }
    return { small, uses, nonInteractive: uses.filter((u) => !u.interactive) };
  });

  const states = {};
  states.workout = await audit();
  await page.screenshot({ path: shot('20-audit-workout-state.png') });
  await page.click('#menuBtn'); await settle(page, 600);
  states.menu = await audit();
  await page.click('.sheet-close'); await settle(page, 400);
  // complete to audit the overlay
  for (let i = 0; i < 40; i++) { if (await page.evaluate(() => window.__ppl.state.sessions.length > 0)) break; await holdCTA(page); }
  await page.waitForSelector('#complete:not([hidden])'); await settle(page, 1800);
  states.completion = await audit();
  await page.click('#cDone'); await settle(page, 400);
  await page.evaluate(() => { document.getElementById('watchDrawer').open = true; });
  states.doneWithDrawer = await audit();
  await page.click('#menuBtn'); await settle(page, 500);
  await page.click('#lockBtn'); await settle(page, 700);
  states.lockScreen = await audit();
  await writeFile(shot('audit-tap-targets-and-crimson.json'), JSON.stringify(states, null, 2));
  const smalls = Object.values(states).flatMap((s) => s.small);
  const bad = Object.values(states).flatMap((s) => s.nonInteractive);
  check('DW6a', 'All visible tap targets >= 44 x 44 pt (5 UI states incl. lock screen)', smalls.length === 0, smalls);
  check('DW6b', 'Crimson appears only on interactive elements (5 UI states incl. lock screen)', bad.length === 0, { totalCrimsonUses: Object.values(states).reduce((a, s) => a + s.uses.length, 0), nonInteractive: bad });
  await ctx.close();
}

// ---------------------------------------------------------------------------
// Reduced motion respected
{
  const { ctx, page } = await newPage({ reducedMotion: 'reduce' });
  await go(page, url('2026-12-14'));
  await settle(page, 300);
  const d = await page.evaluate(() => {
    const p = document.querySelector('.pill');
    return { pill: getComputedStyle(p).transitionDuration, before: getComputedStyle(p, '::before').transitionDuration, nextAnim: getComputedStyle(document.querySelector('.pill.is-next'), '::after').animationName };
  });
  const tiny = (s) => s.split(',').every((x) => parseFloat(x) <= 0.0001);
  check('MOTION', 'prefers-reduced-motion: transitions ~0 and the pulsing ring is off', tiny(d.pill) && tiny(d.before) && d.nextAnim === 'none', d);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// Optional site/ build: service worker registers and the app works offline when served
{
  const SITE = path.join(root, 'site');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
  const notFound = [];
  const server = createServer(async (req, res) => {
    // mimic GitHub Pages project site: only /ppl-tracker/ exists; root-relative asset paths would 404
    const full = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!full.startsWith('/ppl-tracker/')) { notFound.push(full); res.writeHead(404); return res.end(); }
    const p = full.slice('/ppl-tracker'.length);
    const f = path.join(SITE, p === '/' ? 'index.html' : p);
    if (!f.startsWith(SITE)) { res.writeHead(403); return res.end(); }
    try { const b = await readFile(f); res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); res.end(b); }
    catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://localhost:${server.address().port}/ppl-tracker/`;
  const { ctx, page } = await newPage({ serviceWorkers: 'allow' });
  await go(page, base + '?date=2026-12-14');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await settle(page, 500);
  await ctx.setOffline(true);
  await page.reload();
  await settle(page, 500);
  const off = await page.evaluate(() => ({ title: document.getElementById('title').textContent, cards: document.querySelectorAll('.card').length, sw: !!navigator.serviceWorker.controller }));
  await page.screenshot({ path: shot('21-site-build-offline.png') });
  check('SITE', 'site/ build served under /ppl-tracker/: no 404s, service worker caches it, loads offline', off.title === 'Push' && off.cards === 8 && off.sw && notFound.length === 0, { ...off, notFound });
  await ctx.close();
  server.close();
}

// ---------------------------------------------------------------------------
// Screen recording of the core flow (check animation, rest timer, progression, completion, share)
{
  const vdir = path.join(EVID, 'video-tmp');
  const ctx = await browser.newContext({ ...device, deviceScaleFactor: 2, recordVideo: { dir: vdir, size: VIEWPORT } });
  await ctx.addInitScript(STUBS);
  const page = await ctx.newPage();
  await go(page, url('2026-12-14'));
  await page.waitForTimeout(1200);
  await page.locator('.card[data-ex="bench-press"] [data-act="plus"]').click();
  await page.waitForTimeout(700);
  await page.locator('.card[data-ex="bench-press"] .pill[data-i="0"]').click();
  await page.waitForTimeout(2200);
  await page.click('#restAdd');
  await page.waitForTimeout(1000);
  await page.click('#restSkip');
  await page.waitForTimeout(600);
  await holdCTA(page);
  await page.waitForTimeout(1300);
  await holdCTA(page);
  await page.waitForTimeout(2000);
  // jump ahead: seed a state where only the last exercise and the walk are left, then finish
  const seed = emptyState();
  for (const ex of ROUTINES.gym.splits.Push.slice(0, -2)) for (let i = 0; i < ex.sets; i++) setSet(seed, '2026-12-14', 'gym', 'Push', ex, i, true, '2026-12-14T20:00:00.000Z');
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [STORAGE_KEY, JSON.stringify(seed)]);
  await page.reload();
  await page.waitForTimeout(1200);
  for (let i = 0; i < 3; i++) { await holdCTA(page); await page.waitForTimeout(900); }
  await holdCTA(page); // walk -> completion
  await page.waitForTimeout(3200);
  await page.click('#complete [data-share="copy"]');
  await page.waitForTimeout(1600);
  await page.click('#cDone');
  await page.waitForTimeout(1200);
  await ctx.close();
  const vids = (await readdir(vdir)).filter((f) => f.endsWith('.webm'));
  if (vids[0]) await rename(path.join(vdir, vids[0]), shot('flow-recording-393x852.webm'));
  await rm(vdir, { recursive: true, force: true });
  check('VIDEO', 'Screen recording saved', !!vids[0], 'docs/evidence/flow-recording-393x852.webm');
}

await browser.close();
{
  const files = (await readdir(EVID)).filter((f) => /\.(json|txt)$/.test(f));
  let hits = 0;
  for (const f of files) hits += recordLeaks(await readFile(shot(f), 'utf8'));
  const resultsText = JSON.stringify(checks);
  hits += recordLeaks(resultsText);
  check('ENC2', 'Committed evidence (json/txt + results) contains no plaintext Watch history and no password', hits === 0 && !resultsText.includes(PASSWORD), { filesScanned: files.length + 1, markerHits: hits });
}
const passed = checks.filter((c) => c.pass).length;
await writeFile(shot('results.json'), JSON.stringify({ ranAt: new Date().toISOString(), viewport: VIEWPORT, passed, total: checks.length, checks }, null, 2));
console.log(`\n${passed}/${checks.length} checks passed`);
process.exit(passed === checks.length ? 0 : 1);
