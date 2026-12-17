(function () {
'use strict';

// ---- exercises.js ----
// Routine data: exercises, sets x reps and starting weights, exactly as listed in the spec.
// type: 'weight' (has a -5/+5 weight control), 'bw' (bodyweight, no weight control),
//       'timed' (single done check, no weight control).

const SPLITS = ['Push', 'Pull', 'Legs'];

const W = (id, name, sets, reps, weight) => ({ id, name, sets, reps, weight, type: 'weight' });
const BW = (id, name, sets, reps) => ({ id, name, sets, reps, weight: null, type: 'bw' });
const WALK = { id: 'incline-walk', name: 'Incline Walk', sets: 1, reps: null, weight: null, type: 'timed', detail: '20 min · 3.3 mph · 12.5%' };

const ROUTINES = {
  gym: {
    id: 'gym',
    name: 'Gym PPL',
    short: 'Gym',
    splits: {
      Push: [
        W('bench-press', 'Bench Press', 3, '8', 185),
        W('incline-db-press', 'Incline DB Press', 3, '8', 65),
        W('flat-db-press', 'Flat DB Press', 3, '8', 70),
        W('chest-flies', 'Chest Flies', 3, '8', 35),
        W('incline-chest-flies', 'Incline Chest Flies', 3, '8', 30),
        W('pec-deck', 'Pec Deck Machine', 3, '8', 115),
        W('cable-tricep-ext', 'Cable Tricep Extensions', 3, '8', 55),
        WALK,
      ],
      Pull: [
        BW('pull-up-warmup', 'Pull-Up Warm-Up', 3, '10 goal / 6–8'),
        W('barbell-rows', 'Heavy Barbell Rows', 3, '8', 155),
        W('lat-pulldown', 'Seated Lat Pulldown', 3, '8', 130),
        W('cable-rows', 'Seated Cable Rows', 3, '8', 120),
        W('rear-delt-flies', 'Rear Delt Flies on Pec Deck', 3, '8', 85),
        W('wide-bicep-curls', 'Wide Bicep Curls', 3, null, 25),
        W('forearm-curls', 'Forearm Curls', 3, null, 20),
        W('preacher-curls', 'Preacher Curls', 3, null, 55),
        W('hammer-curls', 'Hammer Curls', 3, null, 30),
        WALK,
      ],
      Legs: [
        W('back-squats', 'Back Squats', 5, '5', 225),
        W('quad-extensions', 'Quad Extensions', 3, null, 130),
        W('hamstring-curls', 'Hamstring Curls', 3, null, 115),
        W('calf-raises', 'Calf Raises', 3, null, 140),
        WALK,
      ],
    },
  },
  home: {
    id: 'home',
    name: 'Home Pilot',
    short: 'Home',
    window: 'Dec 21 – Jan 3',
    splits: {
      Push: [
        W('bench-press', 'Barbell Bench Press', 3, '8', 185),
        W('flat-db-press', 'Flat DB Press', 3, '8', 70),
        W('ohp-wedged-incline', 'Barbell OHP / Wedged Incline', 3, '8', 105),
        W('ceiling-cable-fly', 'Ceiling-Cable Fly', 3, '8', 30),
        W('floor-cable-fly', 'Floor-Cable Low-to-High Fly', 3, '8', 25),
        W('db-lateral-raises', 'DB Lateral Raises', 3, '12', 20),
        W('ceiling-cable-tricep-ext', 'Ceiling-Cable Tricep Ext.', 3, '8', 55),
      ],
      Pull: [
        BW('pull-up-warmup', 'Pull-Up Warm-Up', 3, '10 / 6–8'),
        W('barbell-rows', 'Heavy Barbell Rows', 3, '8', 155),
        W('lat-pulldown', 'Seated Lat Pulldown', 3, '8', 130),
        W('cable-rows', 'Seated Cable Rows', 3, '8', 120),
        W('ceiling-cable-rear-delt', 'Ceiling-Cable Rear Delt Pulls', 3, '12', 40),
        W('wide-db-bicep-curls', 'Wide DB Bicep Curls', 3, null, 25),
        W('db-forearm-curls', 'DB Forearm Curls', 3, null, 20),
        W('db-hammer-curls', 'DB / Floor-Cable Hammer Curls', 3, null, 30),
      ],
      Legs: [
        W('back-squats', 'Back Squats', 5, '5', 225),
        W('rdls', 'Barbell or DB RDLs', 3, '8', 185),
        W('bulgarian-split-squats', 'DB Bulgarian Split Squats', 3, '8', 45),
        W('standing-calf-raises', 'Standing Calf Raises', 3, '12–15', 135),
      ],
    },
  },
};

// Apple Watch sessions, Nov 17 – Dec 14 2026. Read-only history.
const WATCH_SESSIONS = [
  { date: '2026-12-14', split: 'Push', durationMin: 26, kcal: 224 },
  { date: '2026-12-10', split: 'Push', durationMin: 33, kcal: 317 },
  { date: '2026-12-08', split: 'Pull', durationMin: 25, kcal: 167 },
  { date: '2026-12-07', split: 'Push', durationMin: 21, kcal: 137 },
  { date: '2026-12-02', split: 'Legs', durationMin: 39, kcal: 329 },
  { date: '2026-11-18', split: 'Legs', durationMin: 28, kcal: 290 },
  { date: '2026-11-17', split: 'Pull', durationMin: 28, kcal: 229 },
];

function exerciseList(routineId, split) {
  const r = ROUTINES[routineId];
  return (r && r.splits[split]) || [];
}

function repsLabel(ex) {
  if (ex.type === 'timed') return ex.detail;
  return ex.reps ? `${ex.sets} × ${ex.reps}` : `${ex.sets} sets`;
}

// ---- schedule.js ----
// Date + schedule logic. All dates are 'YYYY-MM-DD' strings in America/New_York.

const TZ = 'America/New_York';
const HOME_PILOT_START = '2026-12-21';
const HOME_PILOT_END = '2027-01-03';

// Mon Push, Tue Pull, Wed Legs, Thu Push, Fri Pull. Sat/Sun show the next Monday's split (Push).
const DOW_SPLIT = ['Push', 'Push', 'Pull', 'Legs', 'Push', 'Pull', 'Push']; // index = getUTCDay(), 0 = Sunday

function nyToday(now = new Date()) {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function isISODate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = parseDate(s);
  return toISO(d) === s;
}

function parseDate(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toISO(d) {
  return d.toISOString().slice(0, 10);
}

function dayOfWeek(date) {
  return parseDate(date).getUTCDay();
}

function isWeekday(date) {
  const d = dayOfWeek(date);
  return d >= 1 && d <= 5;
}

function addDays(date, n) {
  const d = parseDate(date);
  d.setUTCDate(d.getUTCDate() + n);
  return toISO(d);
}

function splitForDate(date) {
  return DOW_SPLIT[dayOfWeek(date)];
}

function defaultRoutine(date) {
  return date >= HOME_PILOT_START && date <= HOME_PILOT_END ? 'home' : 'gym';
}

// Streak = consecutive scheduled training days (Mon–Fri) with a completed session.
// Weekends never break the streak (and weekend sessions don't add to it).
// Today counts if done; if today is a weekday and not done yet, it doesn't break the streak.
function computeStreak(sessionDates, today) {
  const done = new Set(sessionDates);
  let d = today;
  if (isWeekday(d) && !done.has(d)) d = addDays(d, -1);
  let streak = 0;
  for (let i = 0; i < 4000; i++) {
    if (!isWeekday(d)) { d = addDays(d, -1); continue; }
    if (!done.has(d)) break;
    streak++;
    d = addDays(d, -1);
  }
  return streak;
}

const DOW_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DOW_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatLong(date) {
  const d = parseDate(date);
  return `${DOW_LONG[d.getUTCDay()]}, ${MON[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

function formatShort(date) {
  const d = parseDate(date);
  return `${DOW_SHORT[d.getUTCDay()]} ${d.getUTCMonth() + 1}/${String(d.getUTCDate()).padStart(2, '0')}`;
}

function formatFull(date) {
  const d = parseDate(date);
  return `${DOW_SHORT[d.getUTCDay()]} ${MON[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

// ---- store.js ----
// Local-first state. localStorage is the only source of truth.



const STORAGE_KEY = 'ppl.v1';
const BACKUP_APP = 'ppl-tracker';

function emptyState() {
  return {
    version: 1,
    weights: {},   // 'routine:exerciseId' -> { w, at }   last logged weight
    days: {},      // 'date|routine|split' -> { startedAt, updatedAt, ex: { id: { sets: [bool], weight } } }
    sessions: [],  // completed sessions, see completeSession()
    settings: { restSec: 90 },
  };
}

function loadState(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    return normalize(JSON.parse(raw));
  } catch {
    return emptyState();
  }
}

function saveState(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function normalize(s) {
  const base = emptyState();
  if (!s || typeof s !== 'object') return base;
  return {
    version: 1,
    weights: isObj(s.weights) ? s.weights : {},
    days: isObj(s.days) ? s.days : {},
    sessions: Array.isArray(s.sessions) ? s.sessions.filter(validSession) : [],
    settings: { ...base.settings, ...(isObj(s.settings) ? s.settings : {}) },
  };
}

function isObj(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function validSession(x) {
  return isObj(x) && isISODate(x.date) && !!ROUTINES[x.routine] && SPLITS.includes(x.split) && typeof x.id === 'string';
}

const dayKey = (date, routine, split) => `${date}|${routine}|${split}`;
const weightKey = (routine, exId) => `${routine}:${exId}`;
const setCount = (ex) => (ex.type === 'timed' ? 1 : ex.sets);

function getDay(state, date, routine, split, create = false) {
  const k = dayKey(date, routine, split);
  if (!state.days[k] && create) state.days[k] = { startedAt: null, updatedAt: null, ex: {} };
  return state.days[k] || null;
}

function getSets(state, date, routine, split, ex) {
  const day = getDay(state, date, routine, split);
  const n = setCount(ex);
  const saved = day && day.ex[ex.id] && day.ex[ex.id].sets;
  return Array.from({ length: n }, (_, i) => !!(saved && saved[i]));
}

// Weight shown for an exercise: today's value, else last logged for (routine, exercise), else the starting weight.
function getWeight(state, date, routine, split, ex) {
  if (ex.type !== 'weight') return null;
  const day = getDay(state, date, routine, split);
  const today = day && day.ex[ex.id] && day.ex[ex.id].weight;
  if (typeof today === 'number') return today;
  const last = state.weights[weightKey(routine, ex.id)];
  if (last && typeof last.w === 'number') return last.w;
  return ex.weight;
}

function touch(state, date, routine, split, now) {
  const day = getDay(state, date, routine, split, true);
  day.updatedAt = now;
  return day;
}

function setWeight(state, date, routine, split, ex, w, now) {
  const clean = Math.max(0, Math.min(1500, Math.round(w * 2) / 2));
  const day = touch(state, date, routine, split, now);
  day.ex[ex.id] = { sets: getSets(state, date, routine, split, ex), ...(day.ex[ex.id] || {}), weight: clean };
  state.weights[weightKey(routine, ex.id)] = { w: clean, at: now };
  return clean;
}

function setSet(state, date, routine, split, ex, index, value, now) {
  const sets = getSets(state, date, routine, split, ex);
  sets[index] = !!value;
  const day = touch(state, date, routine, split, now);
  if (value && !day.startedAt) day.startedAt = now;
  const weight = getWeight(state, date, routine, split, ex);
  day.ex[ex.id] = { ...(day.ex[ex.id] || {}), sets, weight };
  // Checking a set logs the weight it was done at.
  if (value && weight !== null) state.weights[weightKey(routine, ex.id)] = { w: weight, at: now };
  return sets;
}

function progress(state, date, routine, split) {
  let done = 0, total = 0;
  for (const ex of exerciseList(routine, split)) {
    const s = getSets(state, date, routine, split, ex);
    total += s.length;
    done += s.filter(Boolean).length;
  }
  return { done, total };
}

function findSession(state, date, routine, split) {
  return state.sessions.find((s) => s.id === dayKey(date, routine, split)) || null;
}

function exerciseRows(state, date, routine, split) {
  return exerciseList(routine, split).map((ex) => {
    const sets = getSets(state, date, routine, split, ex);
    return {
      id: ex.id, name: ex.name, type: ex.type, plan: repsLabel(ex),
      setsDone: sets.filter(Boolean).length, setsTotal: sets.length,
      weight: getWeight(state, date, routine, split, ex),
    };
  });
}

function minutesBetween(a, b) {
  if (!a || !b) return null;
  return Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 60000));
}

// Logs the session once per (date, routine, split). Returns { session, isNew }.
function completeSession(state, date, routine, split, now) {
  const existing = findSession(state, date, routine, split);
  if (existing) return { session: existing, isNew: false };
  const day = getDay(state, date, routine, split, true);
  const exercises = exerciseRows(state, date, routine, split);
  for (const ex of exercises) {
    if (ex.weight !== null && ex.setsDone > 0) state.weights[weightKey(routine, ex.id)] = { w: ex.weight, at: now };
  }
  const session = {
    id: dayKey(date, routine, split), date, routine, split,
    startedAt: day.startedAt || now, completedAt: now,
    durationMin: minutesBetween(day.startedAt || now, now),
    exercises,
  };
  state.sessions.push(session);
  state.sessions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return { session, isNew: true };
}

function stats(state, today) {
  return {
    count: state.sessions.length,
    streak: computeStreak(state.sessions.map((s) => s.date), today),
  };
}

function buildSummary(state, date, routine, split, now) {
  const session = findSession(state, date, routine, split);
  const rows = session ? session.exercises : exerciseRows(state, date, routine, split);
  const day = getDay(state, date, routine, split);
  let duration;
  if (session) duration = `${session.durationMin} min`;
  else {
    const m = day && day.startedAt ? minutesBetween(day.startedAt, now) : null;
    duration = m ? `${m} min so far (in progress)` : 'not started';
  }
  const lines = [];
  lines.push(`PPL · ${split} · ${ROUTINES[routine].name}`);
  lines.push(`${formatFull(date)} · ${duration}`);
  lines.push('');
  let done = 0, total = 0;
  for (const r of rows) {
    done += r.setsDone; total += r.setsTotal;
    if (r.type === 'timed') {
      lines.push(`${r.setsDone ? '✓' : '○'} ${r.name}: ${r.setsDone ? 'done' : 'not done'} (${r.plan})`);
    } else {
      const w = r.weight !== null ? ` @ ${r.weight} lb` : ' @ BW';
      const mark = r.setsDone === r.setsTotal ? '✓' : r.setsDone ? '◐' : '○';
      lines.push(`${mark} ${r.name}: ${r.setsDone}/${r.setsTotal} sets${w} (${r.plan})`);
    }
  }
  lines.push('');
  const s = stats(state, date);
  lines.push(`${done}/${total} sets${session ? ` · Session #${state.sessions.indexOf(session) + 1}` : ''} · Streak ${s.streak}`);
  return lines.join('\n');
}

// ---- Backup ----

function makeBackup(state, now) {
  return { app: BACKUP_APP, version: 1, exportedAt: now, data: state };
}

function parseBackup(text) {
  let obj;
  try { obj = JSON.parse(text); } catch { throw new Error('That file is not valid JSON.'); }
  const data = obj && obj.app === BACKUP_APP ? obj.data : null;
  if (!isObj(data) || !isObj(data.weights) || !isObj(data.days) || !Array.isArray(data.sessions)) {
    throw new Error('That file is not a PPL Tracker backup.');
  }
  return normalize(data);
}

const later = (a, b) => (String(a || '') >= String(b || ''));

// Merge a backup into local state. Last write wins per key; sessions are unioned by id.
function mergeState(local, incoming) {
  const out = normalize(JSON.parse(JSON.stringify(local)));
  let added = 0;
  for (const [k, v] of Object.entries(incoming.weights)) {
    if (!out.weights[k] || later(v.at, out.weights[k].at)) out.weights[k] = v;
  }
  for (const [k, v] of Object.entries(incoming.days)) {
    if (!out.days[k] || later(v.updatedAt, out.days[k].updatedAt)) out.days[k] = v;
  }
  const byId = new Map(out.sessions.map((s) => [s.id, s]));
  for (const s of incoming.sessions) {
    if (!byId.has(s.id)) added++;
    if (!byId.has(s.id) || later(s.completedAt, byId.get(s.id).completedAt)) byId.set(s.id, s);
  }
  out.sessions = [...byId.values()].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return { state: out, added };
}

// ---- app.js ----
// PPL Tracker UI. Local-first: everything lives in localStorage; no network calls.




function startApp() {
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nowISO = () => new Date().toISOString();

  // ---------- storage ----------
  let storage = null;
  try { storage = window.localStorage; storage.setItem('ppl.probe', '1'); storage.removeItem('ppl.probe'); } catch { storage = null; }
  const mem = new Map();
  const store = storage || { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  let state = loadState(store);
  const persist = () => { if (!saveState(store, state)) toast('Could not save on this device'); };
  if (navigator.storage && navigator.storage.persist && /^https?:$/.test(location.protocol)) navigator.storage.persist().catch(() => {});

  // ---------- view state ----------
  const params = new URLSearchParams(location.search);
  const dateOverride = isISODate(params.get('date')) ? params.get('date') : null;
  let today = dateOverride || nyToday();
  const view = { routine: 'gym', split: 'Push', open: new Map() }; // open: exId -> bool (manual expand/collapse)

  function routineFor(date) {
    const o = state.settings.routineOverride;
    return o && o.date === date && ROUTINES[o.routine] ? o.routine : defaultRoutine(date);
  }
  function resetView() {
    view.routine = routineFor(today);
    view.split = splitForDate(today);
    view.open = new Map();
  }
  resetView();

  // ---------- haptics ----------
  const canVibrate = typeof navigator.vibrate === 'function';
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function iosTick() {
    // iOS 18+ Safari plays a system haptic when a <input switch> is toggled via its label.
    try {
      const label = document.createElement('label');
      label.ariaHidden = 'true';
      label.style.display = 'none';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('switch', '');
      label.appendChild(input);
      document.head.appendChild(label);
      label.click();
      label.remove();
    } catch { /* no haptics */ }
  }
  function haptic(pattern = 10) {
    if (canVibrate) { try { navigator.vibrate(pattern); } catch {} return; }
    if (isIOS) {
      const n = Array.isArray(pattern) ? Math.ceil(pattern.length / 2) : 1;
      for (let i = 0; i < n; i++) setTimeout(iosTick, i * 140);
    }
  }
  // Make :active work on iOS Safari.
  document.addEventListener('touchstart', () => {}, { passive: true });

  // ---------- helpers ----------
  const list = () => exerciseList(view.routine, view.split);
  const exById = (id) => list().find((e) => e.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtClock = (sec) => `${Math.floor(sec / 60)}:${String(Math.max(0, sec % 60)).padStart(2, '0')}`;
  const scrollBehavior = () => (reduceMotion.matches ? 'auto' : 'smooth');
  function retrigger(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  let toastTimer;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function isExDone(ex) { return getSets(state, today, view.routine, view.split, ex).every(Boolean); }

  // The next set to log: first unchecked set of the first unfinished exercise.
  function nextTarget() {
    for (const ex of list()) {
      const sets = getSets(state, today, view.routine, view.split, ex);
      const i = sets.indexOf(false);
      if (i !== -1) return { ex, i, total: sets.length };
    }
    return null;
  }

  // ---------- rendering ----------
  function renderHeader() {
    const sched = splitForDate(today);
    const weekend = !isWeekday(today);
    $('dateLabel').textContent = formatLong(today) + (dateOverride ? ' · test date' : '');
    $('title').textContent = view.split;
    $('titleSub').textContent = ROUTINES[view.routine].name;
    const note = $('dayNote');
    if (weekend) { note.hidden = false; note.textContent = `Rest day. Next up: ${sched} on Monday. Any split can be opened.`; }
    else note.hidden = true;

    const seg = $('routineSeg');
    seg.dataset.active = view.routine;
    seg.querySelectorAll('[data-routine]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.routine === view.routine)));

    const tabs = $('splitTabs');
    tabs.querySelectorAll('[data-split]').forEach((b) => {
      b.setAttribute('aria-selected', String(b.dataset.split === view.split));
      b.querySelector('.tab-tag').textContent = b.dataset.split === sched ? (weekend ? 'Next' : 'Today') : '';
    });
    tabs.querySelector('.tab-ink').style.transform = `translateX(${SPLITS.indexOf(view.split) * 100}%)`;
    renderStats(false);
  }

  let lastStats = { count: -1, streak: -1 };
  function renderStats(animate = true) {
    const s = stats(state, today);
    const sv = $('statSessions'), st = $('statStreak');
    sv.textContent = s.count;
    st.textContent = s.streak;
    if (animate && s.count !== lastStats.count) retrigger(sv, 'bump');
    if (animate && s.streak !== lastStats.streak) retrigger(st, 'bump');
    lastStats = s;
    renderElapsed();
  }

  function renderElapsed() {
    const session = findSession(state, today, view.routine, view.split);
    const day = getDay(state, today, view.routine, view.split);
    let txt = '–';
    if (session) txt = `${session.durationMin}m`;
    else if (day && day.startedAt) txt = fmtClock(Math.max(0, Math.floor((Date.now() - Date.parse(day.startedAt)) / 1000)));
    $('statTime').textContent = txt;
  }

  const CHECK_SVG = '<svg class="pill-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  const BADGE_SVG = '<svg viewBox="0 0 26 26" aria-hidden="true"><circle class="ring-c" cx="13" cy="13" r="12"/><path class="tick" d="M7.5 13.5l3.6 3.6 7.4-7.6"/></svg>';

  function cardHTML(ex, idx) {
    const sets = getSets(state, today, view.routine, view.split, ex);
    const w = getWeight(state, today, view.routine, view.split, ex);
    const meta = ex.type === 'weight' ? `${repsLabel(ex)} · ${w} lb` : ex.type === 'bw' ? `${repsLabel(ex)} · BW` : repsLabel(ex);
    let controls = '';
    if (ex.type === 'weight') {
      controls = `<div class="stepper">
        <button class="step press" type="button" data-act="minus" aria-label="Decrease ${esc(ex.name)} weight by 5 pounds">−5</button>
        <label class="weight"><input type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${w}" aria-label="${esc(ex.name)} weight in pounds" data-act="weight"><span>lb</span></label>
        <button class="step press" type="button" data-act="plus" aria-label="Increase ${esc(ex.name)} weight by 5 pounds">+5</button>
      </div>`;
    }
    const pills = ex.type === 'timed'
      ? `<button class="pill wide press" type="button" data-act="set" data-i="0" aria-pressed="${sets[0]}" aria-label="${esc(ex.name)} done">${CHECK_SVG}<span class="pill-n">${sets[0] ? 'Done' : 'Mark done'}</span></button>`
      : sets.map((on, i) => `<button class="pill press" type="button" data-act="set" data-i="${i}" aria-pressed="${on}" aria-label="${esc(ex.name)} set ${i + 1} of ${sets.length}"><span class="pill-n">${i + 1}</span>${CHECK_SVG}</button>`).join('');
    return `<article class="card" data-ex="${ex.id}">
      <button class="card-head" type="button" data-act="toggle" aria-expanded="true">
        <span class="card-idx">${String(idx + 1).padStart(2, '0')}</span>
        <span class="card-title"><span class="card-name">${esc(ex.name)}</span><span class="card-meta">${esc(meta)}</span></span>
        <span class="card-now">NOW</span>
        <span class="card-badge">${BADGE_SVG}</span>
      </button>
      <div class="card-body"><div class="card-inner"><div class="card-content">${controls}<div class="sets">${pills}</div></div></div></div>
    </article>`;
  }

  function renderList() {
    $('list').innerHTML = list().map(cardHTML).join('');
    syncCards();
    renderProgress();
    renderWatch();
  }

  // Updates classes (current / done / collapsed / next) on every card without rebuilding DOM.
  function syncCards() {
    const target = nextTarget();
    document.querySelectorAll('.card').forEach((card) => {
      const ex = exById(card.dataset.ex);
      const done = isExDone(ex);
      const current = !!target && target.ex.id === ex.id;
      card.classList.toggle('is-done', done);
      card.classList.toggle('is-current', current);
      const manual = view.open.get(ex.id);
      const open = manual === undefined ? !done : manual;
      card.classList.toggle('is-open', open);
      card.classList.toggle('is-collapsed', !open);
      card.querySelector('.card-head').setAttribute('aria-expanded', String(open));
      const sets = getSets(state, today, view.routine, view.split, ex);
      card.querySelectorAll('.pill').forEach((p) => {
        const i = Number(p.dataset.i);
        p.setAttribute('aria-pressed', String(sets[i]));
        p.classList.toggle('is-next', current && target.i === i);
        if (p.classList.contains('wide')) p.querySelector('.pill-n').textContent = sets[i] ? 'Done' : 'Mark done';
      });
      card.querySelector('.card-inner').inert = !open;
    });
    renderCTA(target);
  }

  function renderProgress() {
    const { done, total } = progress(state, today, view.routine, view.split);
    const pct = total ? Math.round((done / total) * 100) : 0;
    $('progLabel').textContent = `${done} / ${total} sets`;
    $('progPct').textContent = `${pct}%`;
    $('progFill').style.transform = `scaleX(${total ? done / total : 0})`;
    const session = findSession(state, today, view.routine, view.split);
    const banner = $('doneBanner');
    banner.hidden = !session;
    if (session) {
      $('doneTitle').textContent = `${view.split} complete`;
      $('doneMeta').textContent = `Session #${state.sessions.indexOf(session) + 1} · ${session.durationMin} min`;
    }
  }

  function renderCTA(target = nextTarget()) {
    const dock = $('dock'), cta = $('cta');
    const session = findSession(state, today, view.routine, view.split);
    if (target) {
      cta.classList.remove('alt');
      const w = getWeight(state, today, view.routine, view.split, target.ex);
      if (target.ex.type === 'timed') {
        $('ctaK').textContent = 'Mark done';
        $('ctaV').textContent = `${target.ex.name} · ${target.ex.detail}`;
      } else {
        $('ctaK').textContent = `Log set ${target.i + 1} / ${target.total}`;
        $('ctaV').textContent = `${target.ex.name} · ${w === null ? 'BW' : w + ' lb'}`;
      }
      dock.classList.remove('is-hidden');
    } else if (session) {
      cta.classList.add('alt');
      $('ctaK').textContent = 'Workout complete';
      $('ctaV').textContent = 'Share or export session';
      dock.classList.remove('is-hidden');
    } else {
      dock.classList.add('is-hidden');
    }
  }

  function renderWatch() {
    const rows = [...WATCH_SESSIONS].sort((a, b) => (a.date < b.date ? 1 : -1));
    $('watchCount').textContent = rows.length;
    $('watchList').innerHTML = rows.map((w) =>
      `<li><span class="w-date">${formatShort(w.date)}</span><span class="w-split">${w.split}</span><span class="w-num">${w.durationMin} min</span><span class="w-num">${w.kcal} kcal</span></li>`).join('');
  }

  function renderAll() { renderHeader(); renderList(); }

  function updateCardMeta(ex) {
    const card = document.querySelector(`.card[data-ex="${ex.id}"]`);
    if (!card) return;
    const w = getWeight(state, today, view.routine, view.split, ex);
    card.querySelector('.card-meta').textContent = `${repsLabel(ex)} · ${w} lb`;
    const input = card.querySelector('input[data-act="weight"]');
    if (input && document.activeElement !== input) input.value = w;
  }

  // ---------- actions ----------
  function toggleSet(ex, i, fromCTA = false) {
    const before = getSets(state, today, view.routine, view.split, ex);
    const value = !before[i];
    const prevTarget = nextTarget();
    setSet(state, today, view.routine, view.split, ex, i, value, nowISO());
    persist();
    const card = document.querySelector(`.card[data-ex="${ex.id}"]`);
    const pill = card && card.querySelector(`.pill[data-i="${i}"]`);
    if (value && pill) retrigger(pill, 'pop');
    haptic(value ? 12 : 6);
    const exDoneNow = isExDone(ex);
    syncCards();
    renderProgress();
    renderElapsed();

    if (!value) return;
    const { done, total } = progress(state, today, view.routine, view.split);
    if (done === total) {
      stopRest(true);
      const { session, isNew } = completeSession(state, today, view.routine, view.split, nowISO());
      persist();
      renderProgress();
      renderCTA();
      renderStats(true);
      if (isNew) setTimeout(() => showComplete(session), reduceMotion.matches ? 0 : 450);
      return;
    }
    if (ex.type !== 'timed') startRest();
    // Move focus to the next set; when an exercise finishes, glide to the next one.
    const target = nextTarget();
    if (!target) return;
    const nextCard = document.querySelector(`.card[data-ex="${target.ex.id}"]`);
    const nextPill = nextCard && nextCard.querySelector(`.pill[data-i="${target.i}"]`);
    if (nextPill && (fromCTA || document.activeElement === pill)) nextPill.focus({ preventScroll: true });
    if (nextCard && (exDoneNow || (prevTarget && prevTarget.ex.id !== target.ex.id))) {
      setTimeout(() => scrollCardIntoView(nextCard), reduceMotion.matches ? 0 : 280);
    }
  }

  function scrollCardIntoView(card) {
    const r = card.getBoundingClientRect();
    const stickyBottom = $('sticky').getBoundingClientRect().bottom;
    const dockTop = $('dock').getBoundingClientRect().top;
    if (r.top < stickyBottom + 8 || r.bottom > dockTop - 8) {
      window.scrollTo({ top: window.scrollY + r.top - stickyBottom - 12, behavior: scrollBehavior() });
    }
  }

  function changeWeight(ex, delta, absolute) {
    const cur = getWeight(state, today, view.routine, view.split, ex);
    const next = absolute !== undefined ? absolute : cur + delta;
    if (!Number.isFinite(next)) return;
    const w = setWeight(state, today, view.routine, view.split, ex, next, nowISO());
    persist();
    updateCardMeta(ex);
    const card = document.querySelector(`.card[data-ex="${ex.id}"]`);
    if (card && absolute === undefined) retrigger(card.querySelector('.weight'), 'bump');
    renderCTA();
    return w;
  }

  // ---------- rest timer ----------
  const rest = { endsAt: 0, total: 0, timer: 0, hideTimer: 0 };
  function startRest(seconds = state.settings.restSec || 90) {
    clearTimeout(rest.hideTimer);
    rest.total = seconds * 1000;
    rest.endsAt = Date.now() + rest.total;
    const el = $('rest');
    el.hidden = false;
    el.classList.remove('is-go');
    retrigger(el, 'rest');
    clearInterval(rest.timer);
    rest.timer = setInterval(tickRest, 200);
    tickRest();
  }
  function tickRest() {
    if (!rest.endsAt) return;
    const left = rest.endsAt - Date.now();
    const target = nextTarget();
    const nextTxt = !target ? '' : target.ex.type === 'timed' ? `Next · ${target.ex.name}` : target.i > 0 ? `Next · set ${target.i + 1} of ${target.total}` : `Next · ${target.ex.name}`;
    if (left <= 0) {
      clearInterval(rest.timer);
      rest.endsAt = 0;
      $('restTime').textContent = '0:00';
      $('restLabel').textContent = target ? `Go · ${target.ex.type === 'timed' ? target.ex.name : `set ${target.i + 1}, ${target.ex.name}`}` : 'Go';
      $('restFill').style.transform = 'scaleX(0)';
      const el = $('rest');
      el.classList.add('is-go');
      haptic([90, 70, 90]);
      rest.hideTimer = setTimeout(() => { el.hidden = true; el.classList.remove('is-go'); }, 5000);
      return;
    }
    $('restTime').textContent = fmtClock(Math.ceil(left / 1000));
    $('restLabel').textContent = nextTxt || 'Rest';
    $('restFill').style.transform = `scaleX(${Math.max(0, left / rest.total)})`;
  }
  function stopRest(silent) {
    clearInterval(rest.timer);
    clearTimeout(rest.hideTimer);
    rest.endsAt = 0;
    $('rest').hidden = true;
    if (!silent) haptic(6);
  }
  $('restSkip').addEventListener('click', () => stopRest(false));
  $('restAdd').addEventListener('click', () => {
    haptic(8);
    if (!rest.endsAt) { startRest(30); return; }
    rest.endsAt += 30000;
    rest.total += 30000;
    tickRest();
  });

  // ---------- completion ----------
  let lastFocus = null;
  function showComplete(session) {
    const s = stats(state, today);
    $('cTitle').textContent = `${session.split} complete`;
    $('cSession').textContent = `#${state.sessions.indexOf(session) + 1}`;
    $('cStreak').textContent = s.streak;
    $('cTime').textContent = session.durationMin;
    $('cSets').textContent = session.exercises.reduce((a, e) => a + e.setsDone, 0);
    const o = $('complete');
    lastFocus = document.activeElement;
    o.hidden = false;
    // re-run entrance animations
    o.querySelectorAll('.c-arc, .c-check, .c-burst, .c-burst i, .c-eyebrow, .c-title, .c-stats, .share-row, .c-done').forEach((el) => {
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    });
    haptic([20, 60, 20, 60, 40]);
    setTimeout(() => $('cDone').focus({ preventScroll: true }), 50);
  }
  function hideComplete() {
    $('complete').hidden = true;
    haptic(6);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $('cDone').addEventListener('click', hideComplete);

  // ---------- share / export ----------
  const summaryText = () => buildSummary(state, today, view.routine, view.split, nowISO());
  const subject = () => `PPL session ${today} ${view.split}`;

  async function copyText(text) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
    }
    return ok;
  }

  async function doShare(kind) {
    const text = summaryText();
    if (kind === 'share') {
      if (navigator.share) {
        try { await navigator.share({ title: subject(), text }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
      }
      toast((await copyText(text)) ? 'Sharing not available here. Summary copied.' : 'Sharing not available here.');
    } else if (kind === 'copy') {
      haptic(10);
      toast((await copyText(text)) ? 'Summary copied' : 'Copy failed. Try Share.');
    } else if (kind === 'email') {
      const a = document.createElement('a');
      a.href = `mailto:?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(text)}`;
      document.body.appendChild(a); a.click(); a.remove();
    }
  }
  document.querySelectorAll('[data-share]').forEach((b) => b.addEventListener('click', () => doShare(b.dataset.share)));

  async function exportBackup() {
    const json = JSON.stringify(makeBackup(state, nowISO()), null, 2);
    const name = `ppl-backup-${today}.json`;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    try {
      const file = new File([json], name, { type: 'application/json' });
      if (coarse && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
        return;
      }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast(`Exported ${name}`);
  }

  async function importBackup(file) {
    try {
      const incoming = parseBackup(await file.text());
      const n = incoming.sessions.length;
      if (!window.confirm(`Import this backup (${n} session${n === 1 ? '' : 's'})? It merges with this device; the latest change wins.`)) return;
      const { state: merged, added } = mergeState(state, incoming);
      state = merged;
      persist();
      resetView();
      renderAll();
      toast(`Imported. ${added} new session${added === 1 ? '' : 's'}.`);
    } catch (e) {
      toast(e.message || 'Import failed');
    }
  }

  // ---------- menu sheet ----------
  function openMenu() {
    const m = $('menu');
    m.classList.remove('closing');
    m.hidden = false;
    m.querySelectorAll('[data-rest]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.rest) === state.settings.restSec)));
    haptic(8);
  }
  function closeMenu() {
    const m = $('menu');
    if (m.hidden) return;
    if (reduceMotion.matches) { m.hidden = true; return; }
    m.classList.add('closing');
    setTimeout(() => { m.hidden = true; m.classList.remove('closing'); }, 240);
  }
  $('menuBtn').addEventListener('click', openMenu);
  $('menu').addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeMenu();
    else if (e.target.closest('[data-share]')) setTimeout(closeMenu, 50);
  });
  $('restOpts').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rest]');
    if (!b) return;
    state.settings.restSec = Number(b.dataset.rest);
    persist();
    haptic(8);
    $('restOpts').querySelectorAll('[data-rest]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  $('exportBtn').addEventListener('click', () => { closeMenu(); exportBackup(); });
  $('importBtn').addEventListener('click', () => { $('importFile').value = ''; $('importFile').click(); });
  $('importFile').addEventListener('change', (e) => { closeMenu(); const f = e.target.files && e.target.files[0]; if (f) importBackup(f); });
  $('resetBtn').addEventListener('click', () => {
    if (!window.confirm(`Clear today's checked sets for ${view.split}? Logged sessions stay.`)) return;
    const day = getDay(state, today, view.routine, view.split);
    if (day) { for (const id of Object.keys(day.ex)) day.ex[id].sets = []; day.startedAt = null; }
    persist();
    closeMenu();
    stopRest(true);
    view.open = new Map();
    renderList();
    renderElapsed();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('menu').hidden) closeMenu();
    else if (!$('complete').hidden) hideComplete();
  });

  // ---------- events ----------
  $('routineSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-routine]');
    if (!b || b.dataset.routine === view.routine) return;
    haptic(8);
    view.routine = b.dataset.routine;
    state.settings.routineOverride = { date: today, routine: view.routine };
    persist();
    view.open = new Map();
    stopRest(true);
    renderAll();
  });

  $('splitTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-split]');
    if (!b || b.dataset.split === view.split) return;
    haptic(8);
    view.split = b.dataset.split;
    view.open = new Map();
    stopRest(true);
    renderAll();
  });

  $('cta').addEventListener('click', () => {
    const t = nextTarget();
    if (t) toggleSet(t.ex, t.i, true);
    else if (findSession(state, today, view.routine, view.split)) showComplete(findSession(state, today, view.routine, view.split));
  });
  $('doneBanner').addEventListener('click', () => {
    const s = findSession(state, today, view.routine, view.split);
    if (s) showComplete(s);
  });

  // weight stepper: tap = 5 lb, press and hold = repeat
  const hold = { timer: 0, interval: 0, repeated: false };
  function clearHold() { clearTimeout(hold.timer); clearInterval(hold.interval); }
  const list$ = $('list');
  list$.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-act="minus"],[data-act="plus"]');
    if (!b) return;
    const ex = exById(b.closest('.card').dataset.ex);
    const d = b.dataset.act === 'plus' ? 5 : -5;
    hold.repeated = false;
    clearHold();
    hold.timer = setTimeout(() => {
      hold.interval = setInterval(() => { hold.repeated = true; changeWeight(ex, d); haptic(4); }, 110);
    }, 450);
  });
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, clearHold));
  list$.addEventListener('pointerout', (e) => { if (e.target.closest('[data-act="minus"],[data-act="plus"]')) clearHold(); });
  list$.addEventListener('contextmenu', (e) => { if (e.target.closest('button')) e.preventDefault(); });

  list$.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const card = el.closest('.card');
    const ex = exById(card.dataset.ex);
    const act = el.dataset.act;
    if (act === 'set') toggleSet(ex, Number(el.dataset.i));
    else if (act === 'plus' || act === 'minus') {
      if (hold.repeated) { hold.repeated = false; return; }
      changeWeight(ex, act === 'plus' ? 5 : -5);
      haptic(8);
    } else if (act === 'toggle') {
      const open = card.classList.contains('is-open');
      view.open.set(ex.id, !open);
      haptic(6);
      syncCards();
    }
  });

  list$.addEventListener('focusin', (e) => { if (e.target.matches('input[data-act="weight"]')) setTimeout(() => e.target.select(), 0); });
  list$.addEventListener('keydown', (e) => { if (e.target.matches('input[data-act="weight"]') && e.key === 'Enter') e.target.blur(); });
  list$.addEventListener('change', (e) => {
    if (!e.target.matches('input[data-act="weight"]')) return;
    const ex = exById(e.target.closest('.card').dataset.ex);
    const v = parseFloat(String(e.target.value).replace(',', '.'));
    if (Number.isFinite(v)) changeWeight(ex, 0, v);
    e.target.value = getWeight(state, today, view.routine, view.split, ex);
  });

  // keep the elapsed clock and rest timer honest after the phone sleeps; roll over at midnight
  setInterval(renderElapsed, 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (!dateOverride && nyToday() !== today) { today = nyToday(); resetView(); stopRest(true); renderAll(); return; }
    tickRest();
    renderElapsed();
  });

  // optional service worker (served site only; the single-file build never registers one)
  if (document.documentElement.dataset.sw === '1' && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }

  if (!storage) setTimeout(() => toast('Storage is blocked here. Data will not be saved.'), 600);
  renderAll();

  // test hook (read-only snapshot)
  window.__ppl = { get state() { return JSON.parse(JSON.stringify(state)); }, get today() { return today; }, get view() { return { routine: view.routine, split: view.split }; }, emptyState, setCount };
}

startApp();
})();
