// Calendar view: a month grid marking each finished workout by split, today with the split the
// rotation suggests, an optional projection of upcoming training days, and a details panel for the
// tapped day (it replaces the old "Recent sessions" list). Builds its own markup inside #calendar.
// Module-level names start with cal/CAL (the build concatenates every module into one scope).
import { ROUTINES, exerciseList } from './exercises.js';
import { isTrainingDay, addDays, dayOfWeek, formatFull } from './schedule.js';
import { suggestedSplit, projectRotation, getDay, progress } from './store.js';
import { volLoggedDays, volFormatLbs } from './volume.js';

const CAL_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CAL_DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const calEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calPad = (n) => String(n).padStart(2, '0');

const CAL_SKELETON = `
  <div class="cal-head">
    <div class="eyebrow" id="calToday">&nbsp;</div>
    <h1 class="title">Calendar</h1>
  </div>
  <div class="cal-bar">
    <button class="icon-btn press" type="button" id="calPrev" aria-label="Previous month"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5L9 12l5.5 5.5"/></svg></button>
    <h2 class="cal-month" id="calMonth" aria-live="polite">&nbsp;</h2>
    <button class="icon-btn press" type="button" id="calNext" aria-label="Next month"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6.5L15 12l-5.5 5.5"/></svg></button>
  </div>
  <div class="cal-dow" aria-hidden="true">${CAL_DOW.map((d) => `<span>${d}</span>`).join('')}</div>
  <div class="cal-grid" id="calGrid" role="grid" aria-label="Workouts by day"></div>
  <button class="cal-toggle press" type="button" id="calProject" aria-pressed="false">
    <span class="cal-toggle-box" aria-hidden="true"></span><span>Show upcoming</span><small>Where the rotation lands if you train every training day</small>
  </button>
  <section class="cal-detail" id="calDetail" aria-live="polite"></section>
  <p class="foot">Tap a day for its workout.</p>`;

export function mountCalendar({ getState, getToday, getRoutine, haptic = () => {}, openWorkout = () => {} }) {
  const root = document.getElementById('calendar');
  if (!root) return null;
  root.innerHTML = CAL_SKELETON;
  const q = (sel) => root.querySelector(sel);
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
    const projected = new Map(ui.project ? projectRotation(state, today, 70).map((p) => [p.date, p]) : []);
    const next = suggestedSplit(state, today);
    const doneToday = byDate.has(today);

    q('#calToday').textContent = doneToday ? `Today · ${byDate.get(today).map((s) => s.split).join(' + ')} done`
      : isTrainingDay(today) ? `Today · ${next} is next` : `Rest day · ${next} is next`;

    const [y, mo] = ui.month.split('-').map(Number);
    q('#calMonth').textContent = `${CAL_MONTHS[mo - 1]} ${y}`;
    const first = `${ui.month}-01`;
    const lead = (dayOfWeek(first) + 6) % 7; // Monday-first grid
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
      const aria = `${formatFull(date)}${done.length ? `, ${done.map((s) => s.split).join(' and ')} done` : isToday && isTrainingDay(today) ? `, ${next} next` : p ? `, ${p.split} planned` : ''}`;
      html += `<button class="${cls}" type="button" data-date="${date}" aria-label="${calEsc(aria)}" aria-pressed="${date === ui.selected}">
        <span class="cal-n">${d}</span><span class="cal-split">${calEsc(label)}</span></button>`;
    }
    q('#calGrid').innerHTML = html;
    q('#calProject').setAttribute('aria-pressed', String(ui.project));
    renderDetail(state, today, byDate, projected, next);
  }

  function exLine(r) {
    if (r.type === 'timed') return r.setsDone ? 'Done' : 'Skipped';
    const sets = `${r.setsDone}/${r.setsTotal} sets`;
    return r.weight === null || r.weight === undefined ? sets : `${sets} · ${r.weight} lb`;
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
        const routine = ROUTINES[s.routine] ? ROUTINES[s.routine].name : s.routine;
        const rows = (s.exercises || []).map((r) => `<li><span class="cal-ex">${calEsc(r.name)}</span><span class="cal-ex-v">${calEsc(exLine(r))}</span></li>`).join('');
        return `<article class="cal-session">
          <h3 class="cal-d-title">${calEsc(s.split)} <small>${calEsc(routine)}</small></h3>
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
      body = `<h3 class="cal-d-title">${calEsc(next)} <small>${isTrainingDay(today) ? 'next in the rotation' : 'next, on your next training day'}</small></h3>
        <p class="cal-d-note">${pr ? `In progress · ${pr.done} of ${pr.total} sets.` : `${exerciseList(routineId, next).length} exercises. Any split can still be opened.`}</p>
        <button class="chip press cal-go" type="button" data-go="${calEsc(next)}">Open ${calEsc(next)}</button>`;
    } else if (projected.has(date)) {
      body = `<h3 class="cal-d-title">${calEsc(projected.get(date).split)} <small>planned</small></h3><p class="cal-d-note">If every training day before it is trained in order.</p>`;
    } else if (date > today) {
      body = `<p class="cal-d-note">${isTrainingDay(date) ? 'Training day. Turn on Show upcoming to see its split.' : 'Rest day.'}</p>`;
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
    else if (e.target.closest('#calPrev') || e.target.closest('#calNext')) {
      const [y, m] = ui.month.split('-').map(Number);
      const d = new Date(Date.UTC(y, m - 1 + (e.target.closest('#calPrev') ? -1 : 1), 1));
      ui.month = `${d.getUTCFullYear()}-${calPad(d.getUTCMonth() + 1)}`;
      haptic(6); render();
    } else if (e.target.closest('#calProject')) { ui.project = !ui.project; haptic(8); render(); }
  });

  return {
    show(on) { ui.shown = on; if (on) { ui.month = getToday().slice(0, 7); ui.selected = getToday(); render(); } },
    refresh() { if (ui.shown) render(); },
  };
}
