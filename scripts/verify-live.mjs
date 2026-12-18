// Checks the live GitHub Pages deploy at 393x852: assets 200, app opens straight to the workout,
// Volume tab, persistence, offline reload. Writes docs/evidence/live/live-check.json and screenshots.
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';
const BASE = (process.argv[2] || 'https://camphagood-web.github.io/ppl-tracker/').replace(/\/?$/, '/');
const OUT = 'docs/evidence/live';
await mkdir(OUT, { recursive: true });
const checks = [];
const check = (id, name, pass, detail) => { checks.push({ id, name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  [${id}] ${name}  ${JSON.stringify(detail ?? '')}`); };

// 1. assets of what the server actually ships
const assets = ['', 'index.html', 'app.js', 'app.css', 'sw.js', 'manifest.webmanifest', 'icon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', '.nojekyll'];
const status = {};
let rootRel = [];
for (const a of assets) {
  const r = await fetch(BASE + a, { cache: 'no-store' });
  status[a || '/'] = r.status;
  if (/(^|\.html|\.js|\.css|\.webmanifest)$/.test(a)) {
    const t = await r.text();
    if (a === '' || a === 'index.html') rootRel = rootRel.concat((t.match(/(?:href|src)="\/[^/"][^"]*"/g) || []));
  }
}
check('L-HTTP', 'All live assets return HTTP 200', Object.values(status).every((s) => s === 200), status);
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
await p.evaluate(() => navigator.serviceWorker.ready);
await p.waitForTimeout(800);
await p.screenshot({ path: `${OUT}/live-app-393x852.png` });
const un = await p.evaluate(() => ({ title: document.getElementById('title').textContent, cards: document.querySelectorAll('.card').length, lockGone: !document.getElementById('lock') && !document.getElementById('watchDrawer'), scrollW: document.documentElement.scrollWidth }));
check('L-OPEN', 'Opens straight to the workout (no lock screen, no Watch history), no horizontal scroll', un.cards > 0 && un.lockGone && un.scrollW <= 393, un);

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
{ // press and hold the red button; the first hold of a fresh day starts the workout, the next logs a set
  const hold = async () => {
    const bb = await p.locator('#cta').boundingBox();
    await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
    await p.mouse.down(); await p.waitForTimeout(1150); await p.mouse.up();
    await p.waitForTimeout(700);
  };
  if ((await p.locator('#ctaK').textContent()) === 'Start workout') await hold();
  await hold();
}
await p.waitForTimeout(300);
await p.click('#viewNav [data-view="volume"]');
await p.waitForTimeout(900);
const v1 = await volHero();
check('L-VOLLIVE', 'Logging a set updates Volume live (sets +1, pounds not down; a bodyweight first set adds 0)', v1.sets === v0.sets + 1 && v1.lbs >= v0.lbs, { before: { sets: v0.sets, lbs: v0.lbs }, after: v1 });
await p.click('#viewNav [data-view="calendar"]');
await p.waitForTimeout(600);
const cal = await p.evaluate(() => ({ days: document.querySelectorAll('.cal-day:not(.is-blank)').length, today: !!document.querySelector('.cal-day.is-today'), projection: document.getElementById('calProject').getAttribute('aria-pressed'), scrollW: document.documentElement.scrollWidth }));
await p.screenshot({ path: `${OUT}/live-calendar-393x852.png` });
check('L-CALENDAR', 'Calendar tab shows this month with today marked, projection off, no horizontal scroll', cal.days >= 28 && cal.today && cal.projection === 'false' && cal.scrollW <= 393, cal);
await p.click('#viewNav [data-view="workout"]');
await p.waitForTimeout(300);

await p.reload();
await p.waitForTimeout(600);
check('L-PERSIST', 'Logged set persists across reload', await p.evaluate(() => window.__ppl.state && JSON.stringify(window.__ppl.state).length > 0 && document.querySelectorAll('.pill[aria-pressed="true"]').length >= 1));

await ctx.setOffline(true);
await p.reload();
await p.waitForTimeout(800);
const off = await p.evaluate(() => ({ cards: document.querySelectorAll('.card').length, controlled: !!navigator.serviceWorker.controller }));
check('L-OFFLINE', 'Offline reload works (service worker)', off.cards > 0 && off.controlled, off);
await ctx.setOffline(false);
check('L-ERR', 'No console errors or failed requests (besides none expected)', !errors.length && !bad.length, { errors, httpErrors: bad });
await b.close();

const passed = checks.filter((c) => c.pass).length;
const result = { url: BASE, checkedAt: new Date().toISOString(), passed, total: checks.length, checks };
await writeFile(`${OUT}/live-check.json`, JSON.stringify(result, null, 2));
console.log(`\n${passed}/${checks.length} live checks passed`);
process.exit(passed === checks.length ? 0 : 1);
