// Clicks through dist-artifact/index.html (the Claude artifact prototype) at 393 x 852.
// Checks the sample data, that every main control works, and that nothing reaches real storage.
// Writes screenshots and results to docs/evidence/artifact/.
import { chromium } from 'playwright';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';

// Gym / Home lives in the menu as Mode: open whichever menu button is showing, pick the routine; the menu closes itself
const setMode = async (page, id) => {
  await page.locator('#menuBtn:visible, [data-menu]:visible').first().click(); await page.waitForTimeout(400);
  await page.click(`#routineSeg [data-routine="${id}"]`); await page.waitForTimeout(700);
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'docs/evidence/artifact');
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const shot = (n) => path.join(OUT, n);

const checks = [];
function check(id, name, pass, detail) {
  checks.push({ id, name, pass: !!pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  [${id}] ${name}${detail !== undefined ? '  ' + JSON.stringify(detail) : ''}`);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => {
  window.__copied = [];
  try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__copied.push(t); } }, configurable: true }); } catch {}
  // Stand-in for the artifact runtime's downloads capability.
  window.__saved = [];
  window.claude = { use: async (n) => (n === 'downloads' ? { save: async (f) => { window.__saved.push(f.filename); } } : null) };
});
const page = await ctx.newPage();
const errors = [], requests = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('request', (r) => requests.push(r.url()));
const wait = (ms) => page.waitForTimeout(ms);
async function hold(ms = 1150) {
  const b = await page.locator('#cta').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down(); await wait(ms); await page.mouse.up(); await wait(150);
}

await page.goto(pathToFileURL(path.join(root, 'dist-artifact/index.html')).href);
await wait(800);
await page.screenshot({ path: shot('01-open-mid-workout.png') });
const open = await page.evaluate(() => ({
  lockGone: !document.getElementById('lock') && !document.getElementById('watchDrawer'),
  cards: document.querySelectorAll('.card').length,
  prog: document.getElementById('progLabel').textContent,
  sessions: window.__ppl.state.sessions.length,
  scrollW: document.documentElement.scrollWidth,
  ls: localStorage.length,
}));
const [done, total] = open.prog.match(/\d+/g).map(Number);
check('A-OPEN', 'Opens straight to the workout, no lock screen or Watch history', open.lockGone && open.cards > 0, open);
check('A-MID', 'Today is mid-workout (some sets done, not all)', done > 0 && done < total, { prog: open.prog });
check('A-HIST', 'Sample history has 15+ logged sessions', open.sessions >= 15, { sessions: open.sessions });
check('A-WIDTH', 'No horizontal scroll at 393px', open.scrollW <= 393, { scrollW: open.scrollW });

await hold();
await page.screenshot({ path: shot('02-after-hold-back.png') });
const after = await page.evaluate(() => ({ prog: document.getElementById('progLabel').textContent, back: !document.getElementById('backBtn').hidden, undo: window.__ppl.undoDepth }));
check('A-HOLD', 'Holding the red button logs a set and shows Back', Number(after.prog.match(/\d+/)[0]) === done + 1 && after.back, after);
await page.click('#backBtn'); await wait(300);
const undone = await page.evaluate(() => document.getElementById('progLabel').textContent);
check('A-BACK', 'Back undoes the last set', Number(undone.match(/\d+/)[0]) === done, { prog: undone });

await page.click('#menuBtn'); await wait(500);
await page.screenshot({ path: shot('03-menu.png') });
// each menu action closes the sheet, so reopen it between taps
const menuTap = async (sel) => { if (!(await page.locator('#menu').isVisible())) { await page.click('#menuBtn'); await wait(500); } await page.click(sel); await wait(300); };
const menu = await page.evaluate(() => ({
  share: document.querySelectorAll('#menu [data-share]').length,
  sync: document.querySelector('#syncBtn span').textContent, syncShown: !document.getElementById('syncGroup').hidden,
  importShown: !document.getElementById('importBtn').hidden,
  rows: [...document.querySelectorAll('#menu .row')].filter((b) => b.offsetParent).map((b) => b.querySelector('span').textContent),
}));
check('A-MENU', 'Menu is Sync, Export backup and Clear sets (no share rows, no Import when synced)',
  menu.share === 0 && menu.syncShown && menu.sync === 'Synced' && !menu.importShown && menu.rows.join('|') === "Synced|Export backup|Clear this workout's sets", menu);
await menuTap('#exportBtn');
const saved = await page.evaluate(() => window.__saved);
check('A-EXPORT', 'Export backup saves through the downloads capability', saved.length === 1 && /^ppl-backup-.*\.json$/.test(saved[0]), { saved });
if (await page.locator('#menu').isVisible()) { await page.click('#menu .sheet-close'); await wait(400); }

for (const s of ['Pull', 'Legs', 'Push']) { await page.click(`#splitTabs [data-split="${s}"]`); await wait(250); }
await setMode(page, 'home');
await page.screenshot({ path: shot('04-home-pilot.png') });
await setMode(page, 'gym');

await page.click('#viewNav [data-view="volume"]'); await wait(900);
await page.screenshot({ path: shot('05-volume.png'), fullPage: true });
const vol = await page.evaluate(() => ({ sets: Number(document.getElementById('volSets').dataset.value), sessions: Number(document.getElementById('volSessions').dataset.value), empty: !!document.querySelector('.vol-empty') }));
check('A-VOLUME', 'Volume view shows sample sets and sessions', vol.sets > 0 && vol.sessions > 0 && !vol.empty, vol);
await page.click('#viewNav [data-view="workout"]'); await wait(300);

// finish today's workout to reach the completion screen
for (let i = 0; i < 40 && await page.evaluate(() => document.getElementById('complete').hidden); i++) await hold();
await wait(1800);
await page.screenshot({ path: shot('06-complete.png') });
check('A-DONE', 'Finishing every set opens the completion screen', await page.evaluate(() => !document.getElementById('complete').hidden));
await page.click('#cDone'); await wait(400);

const ls = await page.evaluate(() => localStorage.length);
check('A-NOSAVE', 'Nothing is written to real storage', ls === 0 && open.ls === 0, { localStorageKeys: ls });
await page.reload(); await wait(700);
const reloaded = await page.evaluate(() => document.getElementById('progLabel').textContent);
check('A-RESET', 'Reload starts over from the sample', reloaded === open.prog, { reloaded });
const external = requests.filter((u) => !u.startsWith('file:') && !u.startsWith('data:'));
check('A-NET', 'No network requests', external.length === 0, external);
check('A-ERR', 'No console or page errors', errors.length === 0, errors);
await browser.close();

const passed = checks.filter((c) => c.pass).length;
await writeFile(shot('results.json'), JSON.stringify({ ranAt: new Date().toISOString(), passed, total: checks.length, checks }, null, 2));
console.log(`\n${passed}/${checks.length} artifact checks passed`);
process.exit(passed === checks.length ? 0 : 1);
