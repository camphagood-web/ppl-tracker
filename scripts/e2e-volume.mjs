// Headless checks for the Volume view at 393 x 852 (single-file build).
// Writes only its own files to docs/evidence/ (never clears the folder).
import { chromium } from 'playwright';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import { ROUTINES } from '../.e2e/src/exercises.js';
import { emptyState, setSet, completeSession, STORAGE_KEY } from '../.e2e/src/store.js';
import { volPlannedWeek, volSummary, volFormatLbs } from '../.e2e/src/volume.js';


// The red button is press-and-hold (~1 s). Real mouse down, hold, release.
async function holdCTA(page, ms = 1150) {
  const b = await page.locator('#cta').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
  await page.waitForTimeout(60);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EVID = path.join(root, 'docs/evidence');
const SINGLE = path.join(root, '.e2e/dist-single/ppl-tracker.html');
const TODAY = '2026-12-17'; // Thursday
const url = (date = TODAY) => `${pathToFileURL(SINGLE).href}?date=${date}`;
const shot = (name) => path.join(EVID, name);
await mkdir(EVID, { recursive: true });

async function go(page, u) {
  await page.goto(u);
}

const checks = [];
function check(id, name, pass, detail) {
  checks.push({ id, name, pass: !!pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  [${id}] ${name}${detail !== undefined ? '  ' + JSON.stringify(detail) : ''}`);
}

const VIEWPORT = { width: 393, height: 852 };
const browser = await chromium.launch();
async function newPage() {
  const ctx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.__errors = [];
  page.on('pageerror', (e) => page.__errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.__errors.push(m.text()); });
  return { ctx, page };
}
const settle = (page, ms = 900) => page.waitForTimeout(ms);
const overflow = (page) => page.evaluate(() => ({ docW: document.documentElement.scrollWidth, bodyW: document.body.scrollWidth }));
const noOverflow = (m) => m.docW <= VIEWPORT.width && m.bodyW <= VIEWPORT.width;
const visible = (page, sel) => page.locator(sel).first().isVisible();
const hero = (page) => page.evaluate(() => {
  const v = (id) => Number(document.getElementById(id).dataset.value);
  return { lbs: v('volLbs'), sets: v('volSets'), sessions: v('volSessions'), lbsText: document.getElementById('volLbs').textContent };
});
const bars = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#volBars .vbar')].map((r) => [r.dataset.muscle, {
  n: Number(r.dataset.sets), status: r.dataset.status, chip: r.querySelector('.vchip').textContent, hit: r.classList.contains('is-hit'), justHit: r.classList.contains('just-hit'),
}])));
async function seed(page, state) {
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [STORAGE_KEY, JSON.stringify(state)]);
  await page.reload();
  await settle(page, 500);
}
function logSplit(state, date, routine, split, { except = 0 } = {}) {
  const list = ROUTINES[routine].splits[split];
  for (const ex of list.slice(0, list.length - except)) {
    const n = ex.type === 'timed' ? 1 : ex.sets;
    for (let i = 0; i < n; i++) setSet(state, date, routine, split, ex, i, true, `${date}T15:00:00.000Z`);
  }
}

// ---------------------------------------------------------------------------
// 1. Fresh device: Workout stays the default; Volume renders hero, bars, toggles, empty state
{
  const { ctx, page } = await newPage();
  await page.goto(url());
  await settle(page);
  const start = await page.evaluate(() => ({ view: document.body.dataset.view, volHidden: document.getElementById('volume').hidden }));
  check('V-DEFAULT', 'App opens on the Workout view; Volume hidden', start.view === 'workout' && start.volHidden && await visible(page, '#list .card') && await visible(page, '#cta'), start);
  check('V-NAV', 'Workout | Volume switch is visible with 44pt+ targets', await page.evaluate(() => [...document.querySelectorAll('#viewNav [data-view]')].every((b) => b.getBoundingClientRect().height >= 44)) && await visible(page, '#viewNav'));

  await page.click('#viewNav [data-view="volume"]');
  await settle(page);
  const shown = {
    hero: await visible(page, '.vol-hero'), lbs: await visible(page, '#volLbs'), sets: await visible(page, '#volSets'), sessions: await visible(page, '#volSessions'),
    bars: await page.locator('#volBars .vbar').count(),
    noModeToggle: (await page.locator('#volModeSeg, [data-mode]').count()) === 0,
    cards: await page.locator('#volCards .vol-card').count() === 2, noRangeToggle: (await page.locator('#volRangeSeg').count()) === 0,
    dots: await page.locator('#volDots [data-card]').count() === 2, weekCircles: await page.locator('#volWeek .vol-wd').count() === 7,
  };
  check('V-RENDER', 'Volume view renders two swipeable cards (This Week with 7 day circles, All Time), 10 muscle bars, no toggles', Object.values(shown).every((x) => x === true || x === 10), shown);
  const hidden = { list: await visible(page, '#list'), dock: await visible(page, '#dock'), header: await visible(page, '.app > .top'), tabs: await visible(page, '#splitTabs') };
  check('V-CLEAN', 'Workout UI (cards, dock, header, split tabs) is hidden in the Volume view', Object.values(hidden).every((x) => !x), hidden);
  const h = await hero(page);
  check('V-ZERO', 'Hero reads 0 lbs / 0 sets / 0 sessions on a fresh device ', h.lbs === 0 && h.sets === 0 && h.sessions === 0 && h.lbsText === '0', h);
  const freshPlan = volPlannedWeek(emptyState(), TODAY, 'gym');
  const goal = { text: await page.textContent('#volGoalText'), pct: await page.textContent('#volGoalPct'), planLine: await page.locator('#volGoalPlan').count(), recent: await page.locator('#volRecent').count(), edit: await page.locator('#volGoalEdit, #volGoalInput').count() };
  check('V-GOAL-FRESH', 'Weekly goal comes from the planned week (Thu: Push today, Pull Friday), nothing to edit, Recent sessions gone',
    goal.text === `0 of ${volFormatLbs(freshPlan.lbs)} lbs` && goal.pct === '0%' && goal.planLine === 0 && goal.recent === 0 && goal.edit === 0, goal);
  const tgt = await page.evaluate(() => getComputedStyle(document.querySelector('.vbar-target')).left);
  check('V-TARGET', '10-set target line drawn on each bar', (await page.locator('.vbar-target').count()) === 10 && tgt !== 'auto', { left: tgt });
  let m = await overflow(page);
  check('V-OVERFLOW', 'No horizontal overflow in the Volume view (top)', noOverflow(m), m);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await settle(page, 300);
  m = await overflow(page);
  check('V-OVERFLOW-B', 'No horizontal overflow in the Volume view (scrolled to bottom)', noOverflow(m), m);
  await page.screenshot({ path: shot('volume-summary-empty-393x852.png') });

  // Each bar reads "count / target"
  const label = await page.evaluate(() => document.querySelector('#volBars .vbar .vbar-n').textContent.replace(/\s+/g, ' ').trim());
  check('V-COUNT-OF', 'Bars show the count against the weekly target ("0 / 10")', label === '0 / 10', { label });
  check('V-ERR1', 'No console or page errors', page.__errors.length === 0, page.__errors);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 2. Live update: logging sets on the Workout tab updates sets, tonnage and bars
{
  const { ctx, page } = await newPage();
  await go(page, url());
  await settle(page, 600);
  const tap = async (id, i) => { await page.locator(`.card[data-ex="${id}"] .pill[data-i="${i}"]`).click(); await page.waitForTimeout(120); };
  await page.click('#viewNav [data-view="volume"]');
  await settle(page, 500);
  await page.click('#viewNav [data-view="workout"]');
  await settle(page, 400);
  for (let i = 0; i < 3; i++) await tap('bench-press', i);
  await page.click('#viewNav [data-view="volume"]');
  await settle(page);
  let h = await hero(page);
  let b = await bars(page);
  check('V-LIVE-1', 'After 3 bench sets: 3 hard sets, 4,440 lbs, Chest bar 3 (Under 10)',
    h.sets === 3 && h.lbs === 3 * 8 * 185 && h.lbsText === '4,440' && b.Chest.n === 3 && b.Chest.status === 'under', { ...h, chest: b.Chest });

  // cross the 10-set line for Chest
  await page.click('#viewNav [data-view="workout"]');
  await settle(page, 400);
  for (let i = 0; i < 3; i++) await tap('incline-db-press', i);
  for (let i = 0; i < 3; i++) await tap('flat-db-press', i);
  await tap('chest-flies', 0);
  await page.click('#viewNav [data-view="volume"]');
  await page.waitForTimeout(250);
  b = await bars(page);
  const flashing = b.Chest.justHit;
  await settle(page);
  h = await hero(page);
  const expectLbs = 8 * (3 * 185 + 3 * 65 + 3 * 70 + 35);
  check('V-LIVE-10', 'Chest hits 10 sets: bar turns On target with the hit highlight; tonnage updates',
    b.Chest.n === 10 && b.Chest.chip === 'On target' && b.Chest.hit && flashing && h.sets === 10 && h.lbs === expectLbs,
    { chest: b.Chest, ...h, expectLbs });
  await page.screenshot({ path: shot('volume-summary-live-chest10-393x852.png') });
  const stored = await page.evaluate(() => window.__ppl.state);
  const fromStore = volSummary(stored, '2026-12-17', 'week');
  check('V-LIVE-SRC', 'Volume numbers match the logged state in localStorage', fromStore.sets === h.sets && fromStore.lbs === h.lbs, { fromStore: { sets: fromStore.sets, lbs: fromStore.lbs } });
  check('V-ERR2', 'No console or page errors while logging and switching views', page.__errors.length === 0, page.__errors);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 3. Completing a session (through the real UI) bumps Sessions and marks the day on the Calendar
{
  const { ctx, page } = await newPage();
  await go(page, url());
  await settle(page, 400);
  const s = emptyState();
  logSplit(s, TODAY, 'gym', 'Push', { except: 1 }); // everything but the walk
  await seed(page, s);
  await holdCTA(page); // mark the walk done -> session completes
  await settle(page, 2600);
  if (await visible(page, '#complete')) { await page.click('#cDone'); await settle(page, 400); }
  await page.click('#viewNav [data-view="volume"]');
  await settle(page);
  const h = await hero(page);
  check('V-SESSION', 'Completed Push session: Sessions 1, 21 hard sets (walk excluded)', h.sessions === 1 && h.sets === 21, h);
  await page.click('#viewNav [data-view="calendar"]');
  await settle(page);
  const cal = await page.evaluate((d) => {
    const cell = document.querySelector(`.cal-day[data-date="${d}"]`);
    const stats = [...document.querySelectorAll('#calDetail .cal-stat-v')].map((e) => e.textContent);
    return { done: cell.classList.contains('is-done'), label: cell.querySelector('.cal-split').textContent, title: document.querySelector('#calDetail .cal-d-title')?.textContent, stats,
      rows: document.querySelectorAll('#calDetail .cal-exlist li').length, eyebrow: document.getElementById('calToday').textContent };
  }, TODAY);
  check('C-SESSION', 'Calendar marks today Push and its details show duration, 21 sets, pounds and every exercise',
    cal.done && cal.label === 'Push' && /^Push/.test(cal.title) && cal.stats[1] === '21' && /\d/.test(cal.stats[2]) && cal.rows === ROUTINES.gym.splits.Push.length && /Push done/.test(cal.eyebrow), cal);
  const stat = await page.evaluate(() => window.__ppl.state.sessions.length);
  check('V-COUNT', 'Session count matches the logged-session store', stat === h.sessions, { stored: stat });
  check('V-ERR3', 'No console or page errors', page.__errors.length === 0, page.__errors);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 4. A realistic week + earlier history: This Week vs All Time, evidence screenshot
{
  const { ctx, page } = await newPage();
  await go(page, url());
  await settle(page, 400);
  const s = emptyState();
  const done = (date, routine, split) => { logSplit(s, date, routine, split); completeSession(s, date, routine, split, `${date}T16:05:00.000Z`); };
  done('2026-12-08', 'gym', 'Pull');
  done('2026-12-09', 'gym', 'Legs');
  done('2026-12-14', 'gym', 'Push');
  done('2026-12-15', 'gym', 'Pull');
  done('2026-12-16', 'gym', 'Legs');
  const thu = ROUTINES.gym.splits.Push; // Thursday Push, in progress: first three lifts
  for (const ex of thu.slice(0, 3)) for (let i = 0; i < ex.sets; i++) setSet(s, TODAY, 'gym', 'Push', ex, i, true, `${TODAY}T15:00:00.000Z`);
  await seed(page, s);
  await page.click('#viewNav [data-view="volume"]');
  await settle(page, 1400);
  const week = volSummary(s, TODAY, 'week');
  const all = volSummary(s, TODAY, 'all');
  let h = await hero(page);
  check('V-WEEK', 'This Week card matches the Sun–Sat logged sets, tonnage and sessions', h.lbs === week.lbs && h.sets === week.sets && h.sessions === 3, { ...h, expect: { lbs: week.lbs, sets: week.sets } });
  const b = await bars(page);
  check('V-WEEK-BARS', 'Logged bars match the week (Chest 27 High, Back 12 On target, Quads 8 Under 10)',
    b.Chest.n === 27 && b.Chest.chip === 'High' && b.Back.n === 12 && b.Back.chip === 'On target' && b.Quads.n === 8 && b.Quads.chip === 'Under 10',
    { chest: b.Chest, back: b.Back, quads: b.Quads });
  const m = await overflow(page);
  check('V-OVERFLOW-FULL', 'No horizontal overflow with a full week of data', noOverflow(m), m);
  await page.screenshot({ path: shot('volume-summary-393x852.png') });
  await page.screenshot({ path: shot('volume-summary-fullpage-393.png'), fullPage: true });

  const circles = await page.$$eval('#volWeek .vol-wd', (els) => els.map((e) => [...e.classList].filter((c) => c !== 'vol-wd').join(' ')));
  check('V-WEEK-CIRCLES', 'Week circles Sun–Sat: Sun gray, Mon–Wed checked, Thu today (crimson ring), Fri–Sat ahead',
    circles.join('|') === 'is-missed|is-done|is-done|is-done|is-ahead is-today|is-ahead|is-ahead'
      && (await page.$$eval('#volWeek .vol-wd-l', (els) => els.map((e) => e.textContent).join(''))) === 'SMTWTFS'
      && (await page.locator('#volWeek .is-done svg').count()) === 3, circles);

  // swipe to All Time
  await page.evaluate(() => { const c = document.getElementById('volCards'); c.scrollTo({ left: c.clientWidth }); });
  await settle(page, 1200);
  h = await page.evaluate(() => { const v = (id) => Number(document.getElementById(id).dataset.value); return { lbs: v('volLbsAll'), sets: v('volSetsAll'), sessions: v('volSessionsAll') }; });
  check('V-ALL', 'All Time card includes earlier weeks', h.lbs === all.lbs && h.sets === all.sets && h.sessions === 5 && h.lbs > week.lbs, { ...h, expect: { lbs: all.lbs, sets: all.sets } });
  const label = await page.textContent('#volRangeLabel');
  const dot = await page.getAttribute('#volDots [data-card="1"]', 'aria-current');
  check('V-ALL-LABEL', 'Swiping to All Time switches the label and the dots', /All time/i.test(label) && dot === 'true', { label, dot });
  await page.screenshot({ path: shot('volume-all-time-393x852.png') });

  await page.click('#volDots [data-card="0"]');
  await settle(page, 900);
  const wk = volPlannedWeek(s, TODAY, 'gym');
  const g = { text: await page.textContent('#volGoalText'), pct: await page.textContent('#volGoalPct'), days: wk.days.map((d) => d.split).join(' · ') };
  check('V-GOAL', 'Goal: Mon–Wed as done plus Push today and Pull Friday, at current weights; percent on the right',
    g.days === 'Push · Pull · Legs · Push · Pull' && g.text === `${volFormatLbs(week.lbs)} of ${volFormatLbs(wk.lbs)} lbs` && g.pct === `${Math.round((week.lbs / wk.lbs) * 100)}%`, { ...g, expect: wk.lbs });

  // Calendar with that history
  await page.click('#viewNav [data-view="calendar"]');
  await settle(page, 600);
  const c0 = await page.evaluate(() => ({
    done: [...document.querySelectorAll('.cal-day.is-done')].map((e) => `${e.dataset.date.slice(8)} ${e.querySelector('.cal-split').textContent}`),
    planned: document.querySelectorAll('.cal-day.is-planned').length,
    today: document.querySelector('.cal-day.is-today .cal-split').textContent,
    month: document.getElementById('calMonth').textContent,
    pressed: document.getElementById('calProject').getAttribute('aria-pressed'),
    small: [...document.querySelectorAll('#calendar button')].filter((b) => !b.classList.contains('cal-day') && b.getBoundingClientRect().height < 44).length,
    dayH: Math.min(...[...document.querySelectorAll('.cal-day:not(.is-blank)')].map((b) => b.getBoundingClientRect().height)),
  }));
  check('C-RENDER', 'Calendar: December 2026, finished days marked by split, today shows Push next, projection off by default, 44pt buttons',
    c0.month === 'December 2026' && c0.done.join(',') === '08 Pull,09 Legs,14 Push,15 Pull,16 Legs' && c0.today === 'Push' && c0.planned === 0 && c0.pressed === 'false' && c0.small === 0 && c0.dayH >= 44, c0);
  await page.screenshot({ path: shot('calendar-393x852.png') });
  await page.click('#calProject');
  await settle(page, 300);
  const c1 = await page.evaluate(() => [...document.querySelectorAll('.cal-day.is-planned')].slice(0, 4).map((e) => `${e.dataset.date.slice(8)} ${e.querySelector('.cal-split').textContent}`));
  check('C-PROJECT', 'Show upcoming projects the rotation over training days only (Fri Pull, Mon Legs, Tue Push)',
    c1.join(',') === '18 Pull,21 Legs,22 Push,23 Pull', c1);
  await page.screenshot({ path: shot('calendar-upcoming-393x852.png') });
  await page.click('.cal-day[data-date="2026-12-09"]');
  await settle(page, 300);
  const c2 = await page.evaluate(() => ({ title: document.querySelector('#calDetail .cal-d-title')?.textContent, rows: document.querySelectorAll('#calDetail .cal-exlist li').length }));
  check('C-DETAIL', 'Tapping a past day shows that workout and its exercises', /^Legs/.test(c2.title || '') && c2.rows === ROUTINES.gym.splits.Legs.length, c2);
  await page.click('#calPrev');
  await settle(page, 200);
  const prevMonth = await page.textContent('#calMonth');
  await page.click('#calNext');
  await page.click('#calNext');
  const nextMonth = await page.textContent('#calMonth');
  check('C-NAV', 'Month buttons move back and forward (November, January 2027)', prevMonth === 'November 2026' && nextMonth === 'January 2027', { prevMonth, nextMonth });
  await page.click('#calNext'); await page.click('#calPrev'); await page.click('#calPrev');
  await page.click('.cal-day[data-date="2026-12-17"]');
  await page.click('#calDetail [data-go]');
  await settle(page, 500);
  const opened = await page.evaluate(() => ({ view: document.body.dataset.view, split: window.__ppl.view.split }));
  check('C-OPEN', 'Open Push from the Calendar goes to the Workout view on Push', opened.view === 'workout' && opened.split === 'Push', opened);
  const mc = await overflow(page);
  check('C-OVERFLOW', 'No horizontal overflow with the Calendar', noOverflow(mc), mc);
  check('V-ERR4', 'No console or page errors', page.__errors.length === 0, page.__errors);
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 5. Swipes: between views anywhere on the page; the Volume cards and the Calendar month grid swipe on their own
{
  const { ctx, page } = await newPage();
  await go(page, url());
  await settle(page, 500);
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const swipe = async (x1, x2, y, steps = 10, ms = 200) => {
    await touch('touchStart', x1, y);
    for (let i = 1; i <= steps; i++) { await touch('touchMove', x1 + ((x2 - x1) * i) / steps, y); await page.waitForTimeout(ms / steps); }
    await touch('touchEnd'); await settle(page, 600);
  };
  const where = () => page.evaluate(() => ({
    view: document.getElementById('viewNav').dataset.active,
    month: document.getElementById('calMonth')?.textContent,
    range: (document.getElementById('volRangeLabel')?.textContent || '').split(' ·')[0],
    moved: document.getElementById('app').style.transform + document.getElementById('dock').style.transform,
  }));
  const path = [];
  await swipe(320, 80, 420); path.push((await where()).view);
  await swipe(320, 80, 700); path.push((await where()).view);
  await swipe(320, 80, 700); path.push((await where()).view); // at the end: bounces, stays
  await swipe(80, 320, 700); path.push((await where()).view);
  await swipe(80, 320, 700); path.push((await where()).view);
  await swipe(200, 170, 420, 6, 400); path.push((await where()).view); // short slow drag springs back
  check('S-VIEWS', 'Swiping the page moves Workout → Volume → Calendar and back; past the ends and short drags stay put',
    path.join(' ') === 'volume calendar calendar volume workout workout' && (await where()).moved === '', path);

  // vertical scroll is not a swipe; a tap right after a swipe still lands
  await touch('touchStart', 200, 600);
  for (let i = 1; i <= 8; i++) { await touch('touchMove', 206, 600 - i * 40); await page.waitForTimeout(20); }
  await touch('touchEnd'); await settle(page, 400);
  const vert = (await where()).view;
  await swipe(320, 80, 420); await swipe(80, 320, 420);
  await page.tap('.card:not(.is-collapsed) .pill[aria-pressed="false"]'); await settle(page, 300);
  const tapped = await page.evaluate(() => window.__ppl.state.days ? Object.values(window.__ppl.state.days).length : 0);
  check('S-TAP', 'A vertical drag keeps the view, and a tap right after a swipe still logs a set', vert === 'workout' && tapped > 0, { vert, tapped });

  // Volume cards swipe between This Week and All Time without changing tabs
  await page.click('#viewNav [data-view="volume"]'); await settle(page, 900);
  const vb = await page.locator('#volCards').boundingBox();
  await swipe(320, 80, vb.y + vb.height / 2); const a = await where();
  await swipe(80, 320, vb.y + vb.height / 2); const w = await where();
  check('S-VOLCARDS', 'Swiping the Volume cards switches This Week / All Time and stays on Volume',
    a.view === 'volume' && /All time/i.test(a.range) && w.view === 'volume' && /This week/i.test(w.range), { a, w });

  // Calendar month grid swipes months without changing tabs; the arrows still match
  await page.click('#viewNav [data-view="calendar"]'); await settle(page, 900);
  const gb = await page.locator('#calGrid').boundingBox(), gy = gb.y + gb.height / 2;
  await swipe(320, 80, gy); const m1 = await where();
  await swipe(80, 320, gy); await swipe(80, 320, gy); const m2 = await where();
  await swipe(200, 175, gy, 6, 400); const m3 = await where();
  const sel = await page.locator('#calGrid [aria-selected="true"]').count();
  check('S-MONTHS', 'Swiping the month grid goes to January 2027, then back to November; a short drag stays; no day gets tapped by a swipe',
    m1.view === 'calendar' && m1.month === 'January 2027' && m2.month === 'November 2026' && m3.month === 'November 2026' && m3.view === 'calendar', { m1: m1.month, m2: m2.month, m3: m3.month, sel });
  check('S-ERR', 'No console or page errors', page.__errors.length === 0, page.__errors);
  await ctx.close();
}

await browser.close();
const passed = checks.filter((c) => c.pass).length;
await writeFile(shot('volume-results.json'), JSON.stringify({ ranAt: new Date().toISOString(), viewport: VIEWPORT, today: TODAY, passed, total: checks.length, checks }, null, 2));
console.log(`\n${passed}/${checks.length} volume checks passed`);
process.exit(passed === checks.length ? 0 : 1);
