// Checks the live GitHub Pages deploy at 393x852: assets 200, no plaintext Watch history in the shipped files,
// lock screen on fresh load, unlock with PASSWORD.txt (never printed), persistence, offline reload.
// Writes docs/evidence/live/live-check.json and screenshots. Decrypted views go to the gitignored private/ folder.
import { chromium } from 'playwright';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const BASE = (process.argv[2] || 'https://camphagood-web.github.io/ppl-tracker/').replace(/\/?$/, '/');
const OUT = 'docs/evidence/live';
await mkdir(OUT, { recursive: true });
await mkdir('docs/evidence/private', { recursive: true });
const PASSWORD = (await readFile('PASSWORD.txt', 'utf8')).trim();
const WATCH = JSON.parse(await readFile('private/watch-sessions.json', 'utf8'));
const MARKERS = [...WATCH.map((w) => w.date), ...WATCH.map((w) => `${w.kcal} kcal`), ...WATCH.map((w) => `"kcal":${w.kcal}`), ...WATCH.map((w) => `kcal: ${w.kcal}`)];
const checks = [];
const check = (id, name, pass, detail) => { checks.push({ id, name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  [${id}] ${name}  ${JSON.stringify(detail ?? '')}`); };

// 1. assets + plaintext scan of what the server actually ships
const assets = ['', 'index.html', 'app.js', 'app.css', 'sw.js', 'manifest.webmanifest', 'icon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', '.nojekyll'];
const status = {};
let leak = 0, rootRel = [];
for (const a of assets) {
  const r = await fetch(BASE + a, { cache: 'no-store' });
  status[a || '/'] = r.status;
  if (/(^|\.html|\.js|\.css|\.webmanifest)$/.test(a)) {
    const t = await r.text();
    leak += MARKERS.filter((m) => t.includes(m)).length;
    if (a === '' || a === 'index.html') rootRel = rootRel.concat((t.match(/(?:href|src)="\/[^/"][^"]*"/g) || []));
  }
}
check('L-HTTP', 'All live assets return HTTP 200', Object.values(status).every((s) => s === 200), status);
check('L-ENC', 'No plaintext Watch history in live HTML/JS/CSS/manifest', leak === 0, { markerHits: leak, markersChecked: MARKERS.length });
check('L-PATH', 'Live index.html has no root-relative asset paths', rootRel.length === 0, rootRel);

// 2. browser flow
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'allow' });
const p = await ctx.newPage();
const errors = [], bad = [];
p.on('pageerror', (e) => errors.push(e.message));
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
p.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
await p.goto(BASE, { waitUntil: 'networkidle' });
await p.waitForTimeout(500);
await p.screenshot({ path: `${OUT}/live-lock-screen-393x852.png` });
const locked = await p.evaluate(() => ({ navHidden: !document.getElementById('viewNav')?.offsetParent, volHidden: !document.getElementById('volume')?.offsetParent, listHidden: !document.getElementById('list')?.offsetParent, locked: document.documentElement.classList.contains('locked'), user: document.querySelector('input[name=username]')?.getAttribute('autocomplete'), pass: document.querySelector('input[name=password]')?.getAttribute('autocomplete'), rows: document.querySelectorAll('#watchList li').length, html: document.documentElement.outerHTML }));
check('L-LOCK', 'Fresh load shows the lock screen (username + current-password autocomplete), no Watch rows in DOM',
  locked.locked && locked.navHidden && locked.volHidden && locked.listHidden && locked.user === 'username' && locked.pass === 'current-password' && locked.rows === 0 && MARKERS.every((m) => !locked.html.includes(m)), { locked: locked.locked, workoutAndVolumeHidden: locked.navHidden && locked.volHidden && locked.listHidden, user: locked.user, pass: locked.pass, rows: locked.rows });

await p.fill('#lockPass', 'wrong-password-123');
await p.click('#lockSubmit');
await p.waitForSelector('#lockError:not([hidden])', { timeout: 20000 });
check('L-WRONG', 'Wrong password shows an error and stays locked', await p.evaluate(() => document.documentElement.classList.contains('locked')));

await p.fill('#lockPass', PASSWORD);
await p.click('#lockSubmit');
await p.waitForFunction(() => !document.documentElement.classList.contains('locked'), null, { timeout: 20000 });
await p.evaluate(() => navigator.serviceWorker.ready);
await p.waitForTimeout(800);
await p.screenshot({ path: `${OUT}/live-unlocked-393x852.png` });
const un = await p.evaluate(() => ({ title: document.getElementById('title').textContent, cards: document.querySelectorAll('.card').length, rows: document.querySelectorAll('#watchList li').length, scrollW: document.documentElement.scrollWidth }));
check('L-UNLOCK', 'Correct password unlocks: workouts and 7 Watch sessions render, no horizontal scroll', un.cards > 0 && un.rows === WATCH.length && un.scrollW <= 393, un);
await p.evaluate(() => { document.getElementById('watchDrawer').open = true; window.scrollTo(0, document.body.scrollHeight); });
await p.waitForTimeout(300);
await p.screenshot({ path: 'docs/evidence/private/live-watch-history.png' });

// Volume tab: hero stats, muscle bars, Logged/Planned toggle, and live update after logging a set
await p.evaluate(() => window.scrollTo(0, 0));
await p.click('#viewNav [data-view="volume"]');
await p.waitForTimeout(900);
const vis = (sel) => p.locator(sel).first().isVisible();
const volHero = () => p.evaluate(() => ({ sets: Number(document.getElementById('volSets').dataset.value), lbs: Number(document.getElementById('volLbs').dataset.value) }));
const v0 = { hero: await vis('.vol-hero'), bars: await p.locator('#volBars .vbar').count(), logged: await vis('#volModeSeg [data-mode="logged"]'), planned: await vis('#volModeSeg [data-mode="planned"]'), ...(await volHero()) };
await p.click('#volModeSeg [data-mode="planned"]');
await p.waitForTimeout(500);
const plannedOn = await p.locator('#volModeSeg [data-mode="planned"]').getAttribute('aria-selected');
await p.click('#volModeSeg [data-mode="logged"]');
await p.screenshot({ path: `${OUT}/live-volume-393x852.png` });
check('L-VOLUME', 'Volume tab renders hero stats, muscle-group bars and the Logged/Planned toggle', v0.hero && v0.bars >= 10 && v0.logged && v0.planned && plannedOn === 'true', { ...v0, plannedSelectable: plannedOn === 'true' });
await p.click('#viewNav [data-view="workout"]');
await p.waitForTimeout(500);
{ // press-and-hold ~1 s (works on the hold-to-confirm build and on the older tap build)
  const bb = await p.locator('#cta').boundingBox();
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await p.mouse.down(); await p.waitForTimeout(1150); await p.mouse.up();
}
await p.waitForTimeout(300);
await p.click('#viewNav [data-view="volume"]');
await p.waitForTimeout(900);
const v1 = await volHero();
check('L-VOLLIVE', 'Logging a set updates Volume live (sets +1, pounds up)', v1.sets === v0.sets + 1 && v1.lbs > v0.lbs, { before: { sets: v0.sets, lbs: v0.lbs }, after: v1 });
await p.click('#viewNav [data-view="workout"]');
await p.waitForTimeout(300);

await p.reload();
await p.waitForTimeout(600);
check('L-PERSIST', 'Unlocked state persists across reload', await p.evaluate(() => !document.documentElement.classList.contains('locked') && document.querySelectorAll('#watchList li').length === 7));

await ctx.setOffline(true);
await p.reload();
await p.waitForTimeout(800);
const off = await p.evaluate(() => ({ unlocked: !document.documentElement.classList.contains('locked'), cards: document.querySelectorAll('.card').length, rows: document.querySelectorAll('#watchList li').length, controlled: !!navigator.serviceWorker.controller }));
check('L-OFFLINE', 'Offline reload works (service worker), still unlocked', off.unlocked && off.cards > 0 && off.rows === 7 && off.controlled, off);
await ctx.setOffline(false);
check('L-ERR', 'No console errors or failed requests (besides none expected)', !errors.length && !bad.length, { errors, httpErrors: bad });
await b.close();

const passed = checks.filter((c) => c.pass).length;
const result = { url: BASE, checkedAt: new Date().toISOString(), passed, total: checks.length, checks };
if (JSON.stringify(result).includes(PASSWORD)) throw new Error('refusing to write evidence containing the password');
await writeFile(`${OUT}/live-check.json`, JSON.stringify(result, null, 2));
console.log(`\n${passed}/${checks.length} live checks passed`);
process.exit(passed === checks.length ? 0 : 1);
