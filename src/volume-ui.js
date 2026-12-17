// Volume view: Workout | Volume switch, hero "work done" card, muscle-group bars, recent sessions.
// Builds its own markup inside #volume so index.html and app.js only need a mount point and one call.
// Module-level names start with vol/VOL (the build concatenates every module into one scope).
import { ROUTINES } from './exercises.js';
import { formatShort } from './schedule.js';
import {
  VOL_MUSCLES, VOL_TARGET, VOL_HIGH, VOL_WEEK_PLAN, volSummary, volPlanned, volStatus, volRecentSessions, volFormatLbs,
} from './volume.js';

const VOL_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const volEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const volMonDay = (iso) => `${VOL_MON[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;

const VOL_SKELETON = `
  <div class="vol-head">
    <div class="eyebrow" id="volRangeLabel">&nbsp;</div>
    <h1 class="title">Work done</h1>
  </div>
  <div class="seg vol-seg" role="tablist" aria-label="Range" id="volRangeSeg" data-pos="0">
    <span class="seg-thumb" aria-hidden="true"></span>
    <button class="seg-btn press" type="button" role="tab" data-range="week">This Week</button>
    <button class="seg-btn press" type="button" role="tab" data-range="all">All Time</button>
  </div>
  <section class="vol-hero" aria-label="Totals">
    <div class="vol-hero-k">Total moved</div>
    <div class="vol-hero-v"><span class="vol-num" id="volLbs" data-value="0">0</span><span class="vol-unit">lbs</span></div>
    <div class="vol-hero-row">
      <div class="vol-stat"><span class="vol-num vol-stat-v" id="volSets" data-value="0">0</span><span class="stat-k">Hard sets logged</span></div>
      <div class="vol-stat"><span class="vol-num vol-stat-v" id="volSessions" data-value="0">0</span><span class="stat-k">Sessions completed</span></div>
    </div>
  </section>
  <section class="vol-block" aria-labelledby="volBarsTitle">
    <div class="vol-block-head">
      <h2 class="vol-h2" id="volBarsTitle">Muscle volume</h2>
      <span class="vol-target"><i aria-hidden="true"></i>${VOL_TARGET} sets / week</span>
    </div>
    <div class="seg vol-seg vol-seg-sm" role="tablist" aria-label="Muscle volume source" id="volModeSeg" data-pos="0">
      <span class="seg-thumb" aria-hidden="true"></span>
      <button class="seg-btn press" type="button" role="tab" data-mode="logged">Logged This Week</button>
      <button class="seg-btn press" type="button" role="tab" data-mode="planned">Planned 5-Day Split</button>
    </div>
    <ul class="vol-bars" id="volBars">${VOL_MUSCLES.map((m) => `
      <li class="vbar" data-muscle="${volEsc(m)}">
        <div class="vbar-top"><span class="vbar-name">${volEsc(m)}</span><span class="vbar-n">0</span><span class="vchip">–</span></div>
        <div class="vbar-track"><div class="vbar-fill"></div><span class="vbar-target" aria-hidden="true"></span></div>
      </li>`).join('')}
    </ul>
    <p class="vol-note" id="volBarsNote"></p>
  </section>
  <section class="vol-block" aria-labelledby="volRecentTitle">
    <div class="vol-block-head">
      <h2 class="vol-h2" id="volRecentTitle">Recent sessions</h2>
      <span class="drawer-count" id="volRecentCount">0</span>
    </div>
    <div id="volRecent"></div>
  </section>
  <p class="foot">Logged lifting only. Apple Watch sessions stay separate and are never counted here.</p>`;

export function mountVolume({ getState, getToday, getRoutine, haptic = () => {}, reduceMotion }) {
  const root = document.getElementById('volume');
  const nav = document.getElementById('viewNav');
  if (!root || !nav) return null;
  root.innerHTML = VOL_SKELETON;
  const q = (sel) => root.querySelector(sel);
  const ui = { view: 'workout', range: 'week', mode: 'logged' };
  const still = () => !!(reduceMotion && reduceMotion.matches);

  // Baseline for the "just hit 10" highlight: logged sets per muscle as of the last render (or mount).
  let lastLogged = volSummary(getState(), getToday(), 'week').muscles;

  function countTo(el, to, fmt = String) {
    const from = Number(el.dataset.value) || 0;
    el.dataset.value = String(to);
    cancelAnimationFrame(el.__raf);
    if (still() || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 750;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(from + (to - from) * e));
      if (p < 1) el.__raf = requestAnimationFrame(step);
    };
    el.__raf = requestAnimationFrame(step);
  }

  function setSeg(seg, attr, value) {
    const btns = [...seg.querySelectorAll(`[${attr}]`)];
    btns.forEach((b) => b.setAttribute('aria-selected', String(b.getAttribute(attr) === value)));
    seg.dataset.pos = String(Math.max(0, btns.findIndex((b) => b.getAttribute(attr) === value)));
  }

  function renderHero(state, today) {
    const s = volSummary(state, today, ui.range);
    q('#volRangeLabel').textContent = ui.range === 'week' ? `This week · ${volMonDay(s.start)} – ${volMonDay(s.end)}` : 'All time · every logged set';
    countTo(q('#volLbs'), s.lbs, volFormatLbs);
    countTo(q('#volSets'), s.sets);
    countTo(q('#volSessions'), s.sessions);
    setSeg(q('#volRangeSeg'), 'data-range', ui.range);
  }

  function renderBars(state, today) {
    const routine = ROUTINES[getRoutine()] ? getRoutine() : 'gym';
    const logged = volSummary(state, today, 'week').muscles;
    const values = ui.mode === 'planned' ? volPlanned(routine) : logged;
    const scale = Math.max(VOL_HIGH + 4, ...VOL_MUSCLES.map((m) => values[m]));
    const targetPct = `${(VOL_TARGET / scale) * 100}%`;
    q('#volBars').dataset.mode = ui.mode;
    q('#volBars').querySelectorAll('.vbar').forEach((row) => {
      const m = row.dataset.muscle;
      const n = values[m];
      const st = volStatus(n);
      row.dataset.status = st.key;
      row.dataset.sets = String(n);
      row.classList.toggle('is-hit', n >= VOL_TARGET);
      row.querySelector('.vbar-n').textContent = n;
      const chip = row.querySelector('.vchip');
      chip.textContent = st.label;
      chip.className = `vchip vchip-${st.key}`;
      row.querySelector('.vbar-fill').style.transform = `scaleX(${Math.min(1, n / scale)})`;
      row.querySelector('.vbar-target').style.left = targetPct;
      row.setAttribute('aria-label', `${m}: ${n} sets, ${st.label}`);
      // Celebrate a muscle group crossing the 10-set line since the last time it was shown.
      if (ui.mode === 'logged' && n >= VOL_TARGET && (lastLogged[m] || 0) < VOL_TARGET) {
        row.classList.remove('just-hit'); void row.offsetWidth; row.classList.add('just-hit');
      }
    });
    if (ui.mode === 'logged') lastLogged = logged;
    const hit = VOL_MUSCLES.filter((m) => values[m] >= VOL_TARGET).length;
    q('#volBarsNote').textContent = ui.mode === 'planned'
      ? `${ROUTINES[routine].name} as written: ${VOL_WEEK_PLAN.Push} Push · ${VOL_WEEK_PLAN.Pull} Pull · ${VOL_WEEK_PLAN.Legs} Legs. ${hit} of ${VOL_MUSCLES.length} groups at ${VOL_TARGET}+. Walks excluded.`
      : `Checked sets, Mon – Sun. ${hit} of ${VOL_MUSCLES.length} groups at ${VOL_TARGET}+ so far.`;
    setSeg(q('#volModeSeg'), 'data-mode', ui.mode);
  }

  function renderRecent(state, today) {
    const rows = volRecentSessions(state, 8);
    const box = q('#volRecent');
    q('#volRecentCount').textContent = state.sessions.length;
    if (rows.length) {
      box.innerHTML = `<ul class="vol-list">${rows.map((r) => `
        <li class="vrow"><span class="vrow-date">${volEsc(formatShort(r.date))}</span>
          <span class="vrow-split">${volEsc(r.split)}<small>${volEsc(ROUTINES[r.routine] ? ROUTINES[r.routine].short : r.routine)}</small></span>
          <span class="vrow-num">${r.sets} sets</span><span class="vrow-num vrow-lbs">${volFormatLbs(r.lbs)} lb</span></li>`).join('')}</ul>`;
      return;
    }
    const anyLogged = volSummary(state, today, 'all').sets > 0;
    box.innerHTML = `<div class="vol-empty">
      <p class="vol-empty-t">${anyLogged ? 'No finished sessions yet' : 'Nothing logged yet'}</p>
      <p class="vol-empty-s">${anyLogged ? 'Check off every set of a split and it lands here with its sets and pounds.' : 'Check off your first set on the Workout tab and this fills in:'}</p>
      ${anyLogged ? '' : `<ul class="vol-empty-list">
        <li><b>lbs</b>Pounds moved, set by set</li>
        <li><b>${VOL_TARGET}</b>Each muscle group's march to ${VOL_TARGET} sets</li>
        <li><b>✓</b>Every finished session, with its tonnage</li></ul>`}
      <button class="chip press vol-empty-go" type="button" data-view="workout">Go to Workout</button>
    </div>`;
  }

  function render() {
    const state = getState(), today = getToday();
    renderHero(state, today);
    renderBars(state, today);
    renderRecent(state, today);
  }

  function setView(v, fromUser = true) {
    if (v !== 'workout' && v !== 'volume') return;
    const changed = v !== ui.view;
    ui.view = v;
    document.body.dataset.view = v;
    root.hidden = v !== 'volume';
    nav.dataset.active = v;
    nav.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === v)));
    if (v === 'volume') render();
    if (changed && fromUser) { haptic(8); window.scrollTo({ top: 0, behavior: 'auto' }); }
  }

  nav.addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (b) setView(b.dataset.view);
  });
  root.addEventListener('click', (e) => {
    const r = e.target.closest('[data-range]');
    const m = e.target.closest('[data-mode]');
    const v = e.target.closest('[data-view]');
    if (r && r.dataset.range !== ui.range) { ui.range = r.dataset.range; haptic(8); renderHero(getState(), getToday()); }
    else if (m && m.dataset.mode !== ui.mode) { ui.mode = m.dataset.mode; haptic(8); renderBars(getState(), getToday()); }
    else if (v) setView(v.dataset.view);
  });

  setView('workout', false);
  return { setView, refresh: () => { if (ui.view === 'volume') render(); } };
}
