// Volume view: hero "work done" card with the weekly goal, and muscle-group bars.
// Builds its own markup inside #volume; app.js switches views and calls render() / refresh().
// Module-level names start with vol/VOL (the build concatenates every module into one scope).
import { ROUTINES } from './exercises.js';
import { addDays } from './schedule.js';
import {
  VOL_MUSCLES, VOL_TARGET, VOL_HIGH, volWeekRange, volSummary, volPlannedWeek, volStatus, volFormatLbs,
} from './volume.js';

const VOL_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const volEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const volMonDay = (iso) => `${VOL_MON[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;
const VOL_DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const VOL_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 12.5l3.6 3.6L17.5 8.5"/></svg>';

const VOL_SKELETON = `
  <div class="vol-head top top-row">
    <div class="top-text">
      <div class="eyebrow" id="volRangeLabel">&nbsp;</div>
      <h1 class="title">Work done</h1>
    </div>
    <button class="icon-btn press" type="button" data-menu aria-label="Menu: share, export, import, sync" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button>
  </div>
  <!-- This Week and All Time: two cards side by side; swipe between them -->
  <div class="vol-cards" id="volCards" aria-label="Totals">
    <section class="vol-hero vol-card" data-range="week" aria-label="This week">
      <div class="vol-hero-k">This week</div>
      <div class="vol-hero-v"><span class="vol-num" id="volLbs" data-value="0">0</span><span class="vol-unit">lbs</span></div>
      <ol class="vol-week" id="volWeek" aria-label="Workouts this week"></ol>
      <div class="vol-goal" id="volGoal">
        <div class="vol-goal-text"><span class="stat-k">Weekly goal</span><span class="vol-goal-line"><span class="vol-goal-n" id="volGoalText">–</span><span class="vol-goal-pct" id="volGoalPct"></span></span></div>
        <div class="vol-goal-track" aria-hidden="true"><div class="vol-goal-fill" id="volGoalFill"></div></div>
      </div>
      <div class="vol-hero-row">
        <div class="vol-stat"><span class="vol-num vol-stat-v" id="volSets" data-value="0">0</span><span class="stat-k">Sets logged</span></div>
        <div class="vol-stat"><span class="vol-num vol-stat-v" id="volSessions" data-value="0">0</span><span class="stat-k">Sessions completed</span></div>
      </div>
    </section>
    <section class="vol-hero vol-card vol-card-all" data-range="all" aria-label="All time">
      <div class="vol-hero-k">All time</div>
      <div class="vol-all-v"><span class="vol-num" id="volLbsAll" data-value="0">0</span><span class="vol-unit">lbs moved</span></div>
      <div class="vol-hero-row">
        <div class="vol-stat"><span class="vol-num vol-stat-v" id="volSetsAll" data-value="0">0</span><span class="stat-k">Sets logged</span></div>
        <div class="vol-stat"><span class="vol-num vol-stat-v" id="volSessionsAll" data-value="0">0</span><span class="stat-k">Sessions completed</span></div>
      </div>
    </section>
  </div>
  <div class="vol-dots" id="volDots"><button type="button" data-card="0" aria-label="Show this week"></button><button type="button" data-card="1" aria-label="Show all time"></button></div>
  <section class="vol-block" aria-labelledby="volBarsTitle">
    <div class="vol-block-head">
      <h2 class="vol-h2" id="volBarsTitle">Muscle volume</h2>
      <span class="vol-target"><i aria-hidden="true"></i>${VOL_TARGET} sets / week</span>
    </div>
    <ul class="vol-bars" id="volBars">${VOL_MUSCLES.map((m) => `
      <li class="vbar" data-muscle="${volEsc(m)}">
        <div class="vbar-top"><span class="vbar-name">${volEsc(m)}</span><span class="vbar-n"><b>0</b><small> / ${VOL_TARGET}</small></span><span class="vchip">–</span></div>
        <div class="vbar-track"><div class="vbar-fill"></div><span class="vbar-target" aria-hidden="true"></span></div>
      </li>`).join('')}
    </ul>
  </section>`;

export function mountVolume({ getState, getToday, getRoutine, haptic = () => {}, reduceMotion }) {
  const root = document.getElementById('volume');
  if (!root) return null;
  root.innerHTML = VOL_SKELETON;
  const q = (sel) => root.querySelector(sel);
  const ui = { range: 'week', shown: false };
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


  const routineNow = () => (ROUTINES[getRoutine()] ? getRoutine() : Object.keys(ROUTINES)[0]);

  function renderHero(state, today) {
    const s = volSummary(state, today, 'week');
    const all = volSummary(state, today, 'all');
    ui.weekLabel = `This week · ${volMonDay(s.start)} – ${volMonDay(s.end)}`;
    renderLabel();
    countTo(q('#volLbs'), s.lbs, volFormatLbs);
    countTo(q('#volSets'), s.sets);
    countTo(q('#volSessions'), s.sessions);
    countTo(q('#volLbsAll'), all.lbs, volFormatLbs);
    countTo(q('#volSetsAll'), all.sets);
    countTo(q('#volSessionsAll'), all.sessions);
    renderWeek(state, today);
    renderGoal(state, today);
  }

  function renderLabel() {
    q('#volRangeLabel').textContent = ui.range === 'week' ? (ui.weekLabel || 'This week') : 'All time · every logged set';
    q('#volDots').querySelectorAll('[data-card]').forEach((d) => d.setAttribute('aria-current', String(Number(d.dataset.card) === (ui.range === 'week' ? 0 : 1))));
  }

  // Sunday to Saturday around today: a check where a workout was finished, gray for a past day
  // without one, an empty ring for days still ahead; today gets the crimson ring.
  function renderWeek(state, today) {
    const done = new Set((state.sessions || []).map((x) => x.date));
    const sun = volWeekRange(today).start; // the same Sunday–Saturday week as the numbers
    q('#volWeek').innerHTML = VOL_DOW.map((letter, i) => {
      const d = addDays(sun, i);
      const st = done.has(d) ? 'done' : d < today ? 'missed' : 'ahead';
      const label = `${volMonDay(d)}: ${st === 'done' ? 'workout done' : st === 'missed' ? 'no workout' : 'ahead'}${d === today ? ', today' : ''}`;
      return `<li class="vol-wd is-${st}${d === today ? ' is-today' : ''}" aria-label="${label}"><span class="vol-wd-c">${st === 'done' ? VOL_CHECK : ''}</span><span class="vol-wd-l" aria-hidden="true">${letter}</span></li>`;
    }).join('');
  }

  // Weekly goal: the pounds this week's plan adds up to (workouts done plus the rotation over the
  // remaining training days, every set at its rep target and today's weights). Nothing to set.
  function renderGoal(state, today) {
    const box = q('#volGoal');
    const plan = volPlannedWeek(state, today, routineNow());
    const lbs = volSummary(state, today, 'week').lbs;
    const goal = plan.lbs;
    const hit = goal > 0 && lbs >= goal;
    q('#volGoalText').textContent = !goal ? 'No lifting planned this week' : `${volFormatLbs(lbs)} of ${volFormatLbs(goal)} lbs`;
    q('#volGoalPct').textContent = !goal ? '' : hit ? 'Goal hit' : `${Math.round((lbs / goal) * 100)}%`;
    q('#volGoalFill').style.transform = `scaleX(${goal ? Math.min(1, lbs / goal) : 0})`;
    box.classList.toggle('is-hit', hit);
  }

  function renderBars(state, today) {
    // Sets actually checked this week (Sun–Sat) per muscle group, against the weekly target line.
    const values = volSummary(state, today, 'week').muscles;
    const scale = Math.max(VOL_HIGH + 4, ...VOL_MUSCLES.map((m) => values[m]));
    const targetPct = `${(VOL_TARGET / scale) * 100}%`;
    q('#volBars').querySelectorAll('.vbar').forEach((row) => {
      const m = row.dataset.muscle;
      const n = values[m];
      const st = volStatus(n);
      row.dataset.status = st.key;
      row.dataset.sets = String(n);
      row.classList.toggle('is-hit', n >= VOL_TARGET);
      row.querySelector('.vbar-n b').textContent = n;
      const chip = row.querySelector('.vchip');
      chip.textContent = st.label;
      chip.className = `vchip vchip-${st.key}`;
      row.querySelector('.vbar-fill').style.transform = `scaleX(${Math.min(1, n / scale)})`;
      row.querySelector('.vbar-target').style.left = targetPct;
      row.setAttribute('aria-label', `${m}: ${n} of ${VOL_TARGET} sets, ${st.label}`);
      // Celebrate a muscle group crossing the 10-set line since the last time it was shown.
      if (n >= VOL_TARGET && (lastLogged[m] || 0) < VOL_TARGET) {
        row.classList.remove('just-hit'); void row.offsetWidth; row.classList.add('just-hit');
      }
    });
    lastLogged = values;
  }

  function render() {
    const state = getState(), today = getToday();
    renderHero(state, today);
    renderBars(state, today);
  }

  // Swipe between This Week and All Time; the eyebrow and the dots follow the card in view.
  const cards = q('#volCards');
  cards.addEventListener('scroll', () => {
    const i = Math.round(cards.scrollLeft / Math.max(1, cards.clientWidth));
    const range = i >= 1 ? 'all' : 'week';
    if (range !== ui.range) { ui.range = range; haptic(6); renderLabel(); }
  }, { passive: true });
  root.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-card]');
    if (dot) cards.scrollTo({ left: Number(dot.dataset.card) * cards.clientWidth, behavior: still() ? 'auto' : 'smooth' });
  });

  return {
    show(on) { ui.shown = on; if (on) render(); },
    refresh() { if (ui.shown) render(); },
  };
}
