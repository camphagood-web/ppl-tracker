// Calendar view: a month grid marking each finished workout by split, today with the split the
// rotation suggests, an optional projection of upcoming training days, and a details panel for the
// tapped day (it replaces the old "Recent sessions" list). Builds its own markup inside #calendar.
// Module-level names start with cal/CAL (the build concatenates every module into one scope).
import { ROUTINES, exerciseList, repsLabel } from './exercises.js';
import { isTrainingDay, addDays, dayOfWeek, formatFull } from './schedule.js';
import { suggestedSplit, projectRotation, getDay, progress, weightsLabel } from './store.js';
import { volLoggedDays, volFormatLbs } from './volume.js';

const CAL_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CAL_DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const calEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calPad = (n) => String(n).padStart(2, '0');
const CAL_PILOT = Object.values(ROUTINES).find((r) => r.dates) || null; // the dated routine (Home Pilot)
const calShort = (iso) => `${CAL_MONTHS[Number(iso.slice(5, 7)) - 1].slice(0, 3)} ${Number(iso.slice(8))}`;

const CAL_SKELETON = `
  <div class="cal-head top top-row">
    <div class="top-text">
      <div class="eyebrow" id="calToday">&nbsp;</div>
      <h1 class="title">Calendar</h1>
    </div>
    <button class="icon-btn press" type="button" data-menu aria-label="Menu: share, export, import, sync" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button>
  </div>
  <div class="cal-bar">
    <button class="icon-btn press" type="button" id="calPrev" aria-label="Previous month"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5L9 12l5.5 5.5"/></svg></button>
    <h2 class="cal-month" id="calMonth" aria-live="polite">&nbsp;</h2>
    <div class="cal-bar-end">
      <button class="icon-btn press cal-go-today" type="button" id="calGoToday" aria-label="Back to today"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><text x="12" y="17.6" text-anchor="middle" id="calGoTodayN">1</text></svg></button>
      <button class="icon-btn press" type="button" id="calNext" aria-label="Next month"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6.5L15 12l-5.5 5.5"/></svg></button>
    </div>
  </div>
  <div class="cal-dow" aria-hidden="true">${CAL_DOW.map((d) => `<span>${d}</span>`).join('')}</div>
  <div class="cal-grid" id="calGrid" role="grid" aria-label="Workouts by day"></div>
  <p class="cal-pilot-key" id="calPilotKey" hidden></p>
  <button class="cal-toggle" type="button" id="calProject" aria-pressed="false">
    <span>Show upcoming</span><span class="cal-switch" aria-hidden="true"><i></i></span>
  </button>
  <section class="cal-detail" id="calDetail" aria-live="polite"></section>`;

export function mountCalendar({ getState, getToday, getRoutine, haptic = () => {}, openWorkout = () => {} }) {
  const root = document.getElementById('calendar');
  if (!root) return null;
  root.innerHTML = CAL_SKELETON;
  const q = (sel) => root.querySelector(sel);
  const calReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ui = { shown: false, month: null, selected: null, project: false };

  function sessionsByDate(state) {
    const m = new Map();
    for (const s of state.sessions) { if (!m.has(s.date)) m.set(s.date, []); m.get(s.date).push(s); }
    for (const list of m.values()) list.sort((a, b) => String(a.completedAt || '').localeCompare(String(b.completedAt || '')));
    return m;
  }

  function render() {
    const state = getState(), today = getToday();
    if (!ui.month) ui.month = today.slice(0, 7);
    if (!ui.selected) ui.selected = today;
    const byDate = sessionsByDate(state);
    const routineNow = ROUTINES[getRoutine()] ? getRoutine() : Object.keys(ROUTINES)[0];
    const pilotMode = !!CAL_PILOT && routineNow === CAL_PILOT.id; // pilot dots only in pilot mode
    const projected = new Map(ui.project ? projectRotation(state, today, 70, routineNow).map((p) => [p.date, p]) : []);
    const next = suggestedSplit(state, today);
    const doneToday = byDate.has(today);

    q('#calToday').textContent = doneToday ? `Today · ${byDate.get(today).map((s) => s.split).join(' + ')} done`
      : isTrainingDay(today) ? `Today · ${next}` : 'Rest day';

    const [y, mo] = ui.month.split('-').map(Number);
    q('#calMonth').textContent = `${CAL_MONTHS[mo - 1]} ${y}`;
    const first = `${ui.month}-01`;
    const lead = dayOfWeek(first); // Sunday-first grid
    const daysIn = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    let html = '';
    for (let i = 0; i < lead; i++) html += '<span class="cal-day is-blank" aria-hidden="true"></span>';
    for (let d = 1; d <= daysIn; d++) {
      const date = `${ui.month}-${calPad(d)}`;
      const done = byDate.get(date) || [];
      const isToday = date === today;
      const p = projected.get(date);
      let label = '', cls = 'cal-day press';
      if (done.length) { label = done[0].split + (done.length > 1 ? ` +${done.length - 1}` : ''); cls += ' is-done'; }
      else if (isToday && isTrainingDay(today)) { label = next; cls += ' is-next'; }
      else if (p) { label = p.split; cls += ' is-planned'; }
      if (!isTrainingDay(date)) cls += ' is-rest';
      if (isToday) cls += ' is-today';
      if (date === ui.selected) cls += ' is-selected';
      const pilot = pilotMode && date >= CAL_PILOT.dates.start && date <= CAL_PILOT.dates.end;
      const aria = `${formatFull(date)}${pilot ? `, ${CAL_PILOT.name}` : ''}${done.length ? `, ${done.map((s) => s.split).join(' and ')} done` : isToday && isTrainingDay(today) ? `, ${next} next` : p ? `, ${p.split} planned` : ''}`;
      html += `<button class="${cls}" type="button" data-date="${date}" aria-label="${calEsc(aria)}" aria-pressed="${date === ui.selected}">
        <span class="cal-n">${d}</span><span class="cal-split">${calEsc(label)}</span>${pilot ? '<i class="cal-pilot" aria-hidden="true"></i>' : ''}</button>`;
    }
    q('#calGrid').innerHTML = html;
    // legend for the pilot dots, only on months that have pilot days
    const monthEnd = `${ui.month}-${calPad(daysIn)}`;
    const showPilot = pilotMode && CAL_PILOT.dates.start <= monthEnd && CAL_PILOT.dates.end >= first;
    q('#calPilotKey').hidden = !showPilot;
    if (showPilot) q('#calPilotKey').innerHTML = `<i class="cal-pilot" aria-hidden="true"></i>${calEsc(CAL_PILOT.name)} · ${calEsc(calShort(CAL_PILOT.dates.start))} – ${calEsc(calShort(CAL_PILOT.dates.end))}`;
    q('#calProject').setAttribute('aria-pressed', String(ui.project));
    // Back to today: shows today's date; faded when the calendar is already on today
    q('#calGoTodayN').textContent = String(Number(today.slice(8)));
    q('#calGoToday').classList.toggle('is-here', ui.month === today.slice(0, 7) && ui.selected === today);
    renderDetail(state, today, byDate, projected, next);
  }

  function exLine(r) {
    if (r.type === 'timed') return r.setsDone ? 'Done' : 'Skipped';
    const sets = `${r.setsDone}/${r.setsTotal} sets`;
    return r.weight === null || r.weight === undefined ? sets : `${sets} · ${weightsLabel(r.setWeights, r.weight)}`;
  }

  function renderDetail(state, today, byDate, projected, next) {
    const date = ui.selected;
    const done = byDate.get(date) || [];
    const head = `<div class="cal-d-date">${calEsc(formatFull(date))}${date === today ? ' · Today' : ''}</div>`;
    let body = '';
    if (done.length) {
      const loads = new Map(volLoggedDays(state).map((d) => [d.key, d]));
      body = done.map((s) => {
        const load = loads.get(s.id) || { sets: 0, lbs: 0 };
        const rows = (s.exercises || []).map((r) => `<li><span class="cal-ex">${calEsc(r.name)}</span><span class="cal-ex-v">${calEsc(exLine(r))}</span></li>`).join('');
        return `<article class="cal-session">
          <h3 class="cal-d-title">${calEsc(s.split)}</h3>
          <div class="cal-stats">
            <div><span class="cal-stat-v">${s.durationMin ?? '–'}${s.durationMin != null ? 'm' : ''}</span><span class="stat-k">Duration</span></div>
            <div><span class="cal-stat-v">${load.sets}</span><span class="stat-k">Sets</span></div>
            <div><span class="cal-stat-v">${volFormatLbs(load.lbs)}</span><span class="stat-k">Lbs moved</span></div>
          </div>
          <ul class="cal-exlist">${rows}</ul></article>`;
      }).join('');
    } else if (date === today) {
      const routineId = ROUTINES[getRoutine()] ? getRoutine() : Object.keys(ROUTINES)[0];
      const started = getDay(state, today, routineId, next);
      const pr = started && started.startedAt ? progress(state, today, routineId, next) : null;
      body = `<h3 class="cal-d-title">${calEsc(next)}</h3>
        <button class="cta press cal-go" type="button" data-go="${calEsc(next)}"><span class="cta-k">Open ${calEsc(next)}</span><span class="cta-v">${pr ? 'Continue workout' : `first up ${calEsc((exerciseList(routineId, next)[0] || {}).name || next)}`}</span></button>`;
    } else if (projected.has(date)) {
      const p = projected.get(date);
      const rows = exerciseList(p.routine, p.split).map((e) => `<li><span class="cal-ex">${calEsc(e.name)}</span><span class="cal-ex-v">${calEsc(repsLabel(e))}</span></li>`).join('');
      body = `<h3 class="cal-d-title">${calEsc(p.split)}</h3><p class="cal-d-routine">${calEsc(ROUTINES[p.routine].name)}</p><ul class="cal-exlist">${rows}</ul>`;
    } else if (date > today) {
      body = `<p class="cal-d-note">${isTrainingDay(date) ? 'Training day.' : 'Rest day.'}</p>`;
    } else {
      body = `<p class="cal-d-note">${isTrainingDay(date) ? 'No workout logged.' : 'Rest day.'}</p>`;
    }
    q('#calDetail').innerHTML = head + body;
  }

  root.addEventListener('click', (e) => {
    const day = e.target.closest('[data-date]');
    const go = e.target.closest('[data-go]');
    if (day) { ui.selected = day.dataset.date; haptic(6); render(); }
    else if (go) { haptic(8); openWorkout(go.dataset.go); }
    else if (e.target.closest('#calPrev') || e.target.closest('#calNext')) shiftMonth(e.target.closest('#calPrev') ? -1 : 1); else if (e.target.closest('#calGoToday')) {
      const t = getToday(); ui.month = t.slice(0, 7); ui.selected = t; haptic(8); render();
    } else if (e.target.closest('#calProject')) { ui.project = !ui.project; haptic(8); render(); }
  });

  // the month moves by `by`; the new month slides in from the side it came from
  function shiftMonth(by, fromX = 0) {
    const [y, m] = ui.month.split('-').map(Number);
    const d = new Date(Date.UTC(y, m - 1 + by, 1));
    ui.month = `${d.getUTCFullYear()}-${calPad(d.getUTCMonth() + 1)}`;
    haptic(6); render();
    const grid = q('#calGrid');
    if (calReduce.matches) { grid.style.transform = ''; return; }
    grid.animate([{ transform: `translateX(${by > 0 ? Math.max(60, grid.offsetWidth * 0.5 + fromX) : Math.min(-60, -grid.offsetWidth * 0.5 + fromX)}px)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }],
      { duration: 300, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
    grid.style.transform = '';
  }

  // Swipe the month grid like the Volume cards: it follows the finger; let go past ~22% (or flick) for the
  // next or previous month, otherwise it springs back. The page-level view swipe ignores the grid.
  (function monthSwipe() {
    const grid = q('#calGrid');
    let g = null;
    grid.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, mode: null };
    });
    grid.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.mode) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.4) { g.mode = 'x'; try { grid.setPointerCapture(e.pointerId); } catch {} }
        else if (Math.abs(dy) > 10) { g = null; return; }
        else return;
      }
      g.dx = dx;
      grid.style.transition = 'none';
      grid.style.transform = `translateX(${dx}px)`;
      grid.style.opacity = String(1 - Math.min(0.6, Math.abs(dx) / grid.offsetWidth));
    });
    const end = (e) => {
      if (!g || e.pointerId !== g.id) return;
      const done = g; g = null;
      if (done.mode !== 'x') return;
      const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', eat, true), 80);
      const v = Math.abs(done.dx) / Math.max(1, performance.now() - done.t);
      grid.style.opacity = '';
      if (Math.abs(done.dx) > grid.offsetWidth * 0.22 || (v > 0.45 && Math.abs(done.dx) > 40)) { grid.style.transition = ''; shiftMonth(done.dx < 0 ? 1 : -1, done.dx); }
      else {
        grid.style.transition = calReduce.matches ? '' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)';
        grid.style.transform = '';
      }
    };
    grid.addEventListener('pointerup', end);
    grid.addEventListener('pointercancel', (e) => { if (g && e.pointerId === g.id) { g = null; grid.style.transform = ''; grid.style.opacity = ''; } });
  })();

  return {
    show(on) { ui.shown = on; if (on) { ui.month = getToday().slice(0, 7); ui.selected = getToday(); render(); } },
    refresh() { if (ui.shown) render(); },
  };
}
