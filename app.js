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

// ---- Undo for the hold-to-confirm button ----
// undoBegin() snapshots what a confirm can touch; undoCommit() records what it changed; undoApply()
// puts back the earlier values. Each value is restored only if it still equals what the confirm left
// behind, so a weight edited after the confirm survives Back. Restores: the set, the exercise entry,
// the day's start/update times, logged weights and any session the confirm completed (which brings
// back the earlier session count, streak and Volume totals, since those are derived from state).
const undoClone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const undoSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function undoBegin(state, date, routine, split, exId, index) {
  const key = dayKey(date, routine, split);
  const day = state.days[key];
  return {
    key, date, routine, split, exId, index, dayExisted: !!day,
    before: {
      ex: undoClone(day ? day.ex[exId] : undefined),
      startedAt: day ? day.startedAt : null,
      updatedAt: day ? day.updatedAt : null,
      weights: undoClone(state.weights),
      sessionIds: state.sessions.map((s) => s.id),
    },
  };
}

function undoCommit(state, begin) {
  const day = state.days[begin.key];
  const bw = begin.before.weights;
  const weights = [];
  for (const k of new Set([...Object.keys(state.weights), ...Object.keys(bw)])) {
    if (!undoSame(state.weights[k], bw[k])) weights.push({ k, before: undoClone(bw[k]), after: undoClone(state.weights[k]) });
  }
  return {
    key: begin.key, date: begin.date, routine: begin.routine, split: begin.split, exId: begin.exId, index: begin.index,
    dayExisted: begin.dayExisted,
    before: { ex: begin.before.ex, startedAt: begin.before.startedAt, updatedAt: begin.before.updatedAt },
    after: { ex: undoClone(day ? day.ex[begin.exId] : undefined), startedAt: day ? day.startedAt : null, updatedAt: day ? day.updatedAt : null },
    weights,
    created: state.sessions.filter((s) => !begin.before.sessionIds.includes(s.id)).map((s) => s.id),
  };
}

// Returns true if something was undone, false if that set is no longer checked (nothing to undo).
function undoApply(state, u) {
  const day = state.days[u.key];
  const cur = day && day.ex[u.exId];
  if (!cur || !Array.isArray(cur.sets) || !cur.sets[u.index]) return false;
  if (undoSame(cur, u.after.ex)) {
    if (u.before.ex === undefined) delete day.ex[u.exId];
    else day.ex[u.exId] = undoClone(u.before.ex);
  } else {
    cur.sets[u.index] = false;
  }
  if (day.startedAt === u.after.startedAt) day.startedAt = u.before.startedAt;
  if (day.updatedAt === u.after.updatedAt) day.updatedAt = u.before.updatedAt;
  if (!u.dayExisted && !Object.keys(day.ex).length && !day.startedAt) delete state.days[u.key];
  for (const w of u.weights) {
    if (!undoSame(state.weights[w.k], w.after)) continue;
    if (w.before === undefined) delete state.weights[w.k];
    else state.weights[w.k] = undoClone(w.before);
  }
  if (u.created.length) state.sessions = state.sessions.filter((s) => !u.created.includes(s.id));
  return true;
}

// ---- volume.js ----
// Volume math: muscle-group mapping, tonnage, weekly filtering and the planned 5-day split.
// Pure functions over the stored state (no DOM). Every module-level name starts with VOL/vol,
// because the build concatenates all modules into one scope.



const VOL_TARGET = 10;   // weekly hard sets per muscle group
const VOL_HIGH = 16;     // above this the chip reads "High"
const VOL_DEFAULT_REPS = 8; // used for tonnage when an exercise has no rep target (e.g. "3 sets")
const VOL_WEEK_PLAN = { Push: 2, Pull: 2, Legs: 1 }; // 5-day week: Mon Push, Tue Pull, Wed Legs, Thu Push, Fri Pull

const VOL_MUSCLES = [
  'Chest', 'Back', 'Biceps', 'Quads', 'Triceps', 'Rear Delts', 'Front/Side Delts', 'Hamstrings', 'Calves', 'Forearms',
];

// Primary muscle group per exercise id, for both routines. null = cardio, never counted.
const VOL_MUSCLE_OF = {
  // Gym PPL · Push
  'bench-press': 'Chest',
  'incline-db-press': 'Chest',
  'flat-db-press': 'Chest',
  'chest-flies': 'Chest',
  'incline-chest-flies': 'Chest',
  'pec-deck': 'Chest',
  'cable-tricep-ext': 'Triceps',
  'incline-walk': null,
  // Gym PPL · Pull
  'pull-up-warmup': 'Back',
  'barbell-rows': 'Back',
  'lat-pulldown': 'Back',
  'cable-rows': 'Back',
  'rear-delt-flies': 'Rear Delts',
  'wide-bicep-curls': 'Biceps',
  'forearm-curls': 'Forearms',
  'preacher-curls': 'Biceps',
  'hammer-curls': 'Biceps',
  // Gym PPL · Legs
  'back-squats': 'Quads',
  'quad-extensions': 'Quads',
  'hamstring-curls': 'Hamstrings',
  'calf-raises': 'Calves',
  // Home Pilot (shared ids above keep the same muscle)
  'ohp-wedged-incline': 'Front/Side Delts',
  'ceiling-cable-fly': 'Chest',
  'floor-cable-fly': 'Chest',
  'db-lateral-raises': 'Front/Side Delts',
  'ceiling-cable-tricep-ext': 'Triceps',
  'ceiling-cable-rear-delt': 'Rear Delts',
  'wide-db-bicep-curls': 'Biceps',
  'db-forearm-curls': 'Forearms',
  'db-hammer-curls': 'Biceps',
  'rdls': 'Hamstrings',
  'bulgarian-split-squats': 'Quads',
  'standing-calf-raises': 'Calves',
};

function volMuscleOf(exId) {
  return Object.prototype.hasOwnProperty.call(VOL_MUSCLE_OF, exId) ? VOL_MUSCLE_OF[exId] : null;
}

// Reps used for tonnage: the first number of the rep target ("12–15" -> 12), else the default.
function volRepsOf(ex) {
  const m = ex && ex.reps ? String(ex.reps).match(/\d+/) : null;
  return m ? Number(m[0]) : VOL_DEFAULT_REPS;
}

// Load of one exercise: hard sets and pounds moved. Cardio counts for neither;
// bodyweight counts sets but no pounds; weighted lifts count reps x weight per set.
function volExerciseLoad(ex, setsDone, weight) {
  const n = Math.max(0, Number(setsDone) || 0);
  if (!ex || ex.type === 'timed' || volMuscleOf(ex.id) === null) return { sets: 0, lbs: 0 };
  if (ex.type !== 'weight') return { sets: n, lbs: 0 };
  const w = typeof weight === 'number' && Number.isFinite(weight) ? weight : ex.weight || 0;
  return { sets: n, lbs: n * volRepsOf(ex) * w };
}

const volEmptyMuscles = () => Object.fromEntries(VOL_MUSCLES.map((m) => [m, 0]));

function volFindEx(routine, split, id) {
  return exerciseList(routine, split).find((e) => e.id === id) || null;
}

// One entry per logged workout day (date, routine, split) with at least one checked set.
// Source of truth is state.days (updates live as sets are checked); a completed session with
// no matching day (e.g. an imported partial backup) falls back to its stored snapshot.
function volLoggedDays(state) {
  const out = [];
  const seen = new Set();
  const doneIds = new Set((state.sessions || []).map((s) => s.id));
  const add = (key, date, routine, split, rows) => {
    const entry = { key, date, routine, split, sets: 0, lbs: 0, muscles: volEmptyMuscles(), completed: doneIds.has(key) };
    for (const r of rows) {
      const ex = volFindEx(routine, split, r.id);
      if (!ex) continue;
      const load = volExerciseLoad(ex, r.setsDone, r.weight);
      if (!load.sets) continue;
      entry.sets += load.sets;
      entry.lbs += load.lbs;
      entry.muscles[volMuscleOf(ex.id)] += load.sets;
    }
    out.push(entry);
  };
  for (const [key, day] of Object.entries(state.days || {})) {
    const [date, routine, split] = key.split('|');
    if (!ROUTINES[routine] || !SPLITS.includes(split) || !day || !day.ex) continue;
    seen.add(key);
    const rows = Object.entries(day.ex).map(([id, v]) => ({
      id, setsDone: Array.isArray(v && v.sets) ? v.sets.filter(Boolean).length : 0, weight: v ? v.weight : null,
    }));
    add(key, date, routine, split, rows);
  }
  for (const s of state.sessions || []) {
    if (seen.has(s.id)) continue;
    add(s.id, s.date, s.routine, s.split, Array.isArray(s.exercises) ? s.exercises : []);
  }
  return out.filter((d) => d.sets > 0 || d.completed).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

// Monday–Sunday week containing `date` (NY calendar dates).
function volWeekRange(date) {
  const start = addDays(date, -((dayOfWeek(date) + 6) % 7));
  return { start, end: addDays(start, 6) };
}

const volInRange = (date, r) => !r || (date >= r.start && date <= r.end);

// Hero numbers for a range ('week' = the Mon–Sun week of `today`, 'all' = everything).
// Sessions are logged lifting sessions only.
function volSummary(state, today, range = 'week') {
  const r = range === 'week' ? volWeekRange(today) : null;
  const days = volLoggedDays(state).filter((d) => volInRange(d.date, r));
  const muscles = volEmptyMuscles();
  let sets = 0, lbs = 0;
  for (const d of days) {
    sets += d.sets;
    lbs += d.lbs;
    for (const m of VOL_MUSCLES) muscles[m] += d.muscles[m];
  }
  const sessions = (state.sessions || []).filter((s) => volInRange(s.date, r)).length;
  return { range, start: r ? r.start : null, end: r ? r.end : null, lbs: Math.round(lbs), sets, sessions, muscles };
}

// Weekly sets per muscle group if the plan is run as written: 2 Push, 2 Pull, 1 Legs.
function volPlanned(routineId) {
  const muscles = volEmptyMuscles();
  for (const split of SPLITS) {
    const times = VOL_WEEK_PLAN[split] || 0;
    for (const ex of exerciseList(routineId, split)) {
      const m = volMuscleOf(ex.id);
      if (m && ex.type !== 'timed') muscles[m] += ex.sets * times;
    }
  }
  return muscles;
}

function volStatus(sets) {
  if (sets > VOL_HIGH) return { key: 'high', label: 'High' };
  if (sets >= VOL_TARGET) return { key: 'on', label: 'On target' };
  return { key: 'under', label: `Under ${VOL_TARGET}` };
}

// Completed logged sessions, newest first, with their sets and pounds.
function volRecentSessions(state, limit = 10) {
  const byKey = new Map(volLoggedDays(state).map((d) => [d.key, d]));
  return [...(state.sessions || [])]
    .sort((a, b) => (a.date !== b.date ? (a.date < b.date ? 1 : -1) : String(b.completedAt || '').localeCompare(String(a.completedAt || ''))))
    .slice(0, limit)
    .map((s) => {
      const d = byKey.get(s.id);
      return { id: s.id, date: s.date, routine: s.routine, split: s.split, sets: d ? d.sets : 0, lbs: d ? Math.round(d.lbs) : 0, durationMin: s.durationMin ?? null };
    });
}

function volFormatLbs(n) {
  return Math.round(n).toLocaleString('en-US');
}

// ---- volume-ui.js ----
// Volume view: Workout | Volume switch, hero "work done" card, muscle-group bars, recent sessions.
// Builds its own markup inside #volume so index.html and app.js only need a mount point and one call.
// Module-level names start with vol/VOL (the build concatenates every module into one scope).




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
  <p class="foot">Logged lifting only.</p>`;

function mountVolume({ getState, getToday, getRoutine, haptic = () => {}, reduceMotion }) {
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
    renderBack();
  }

  function hideCompleteSilently() { $('complete').hidden = true; }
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
      clearTimeout(completeTimer);
      if (isNew) completeTimer = setTimeout(() => { if (findSession(state, today, view.routine, view.split) === session) showComplete(session); }, reduceMotion.matches ? 0 : 450);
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
  let completeTimer = 0;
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
      undoStacks.clear();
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
    undoStacks.delete(undoCtx());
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

  // ---------- red button: hold to confirm ----------
  // The button only acts after a ~1 s press-and-hold (touch, mouse, or Space/Enter held down).
  // A crimson fill sweeps across while held; letting go early springs it back and shows a hint.
  const HOLD_MS = 1000;
  const cta = $('cta'), ctaFill = $('ctaFill');
  const holdCta = { active: false, src: null, pointerId: null, t0: 0, anim: null, timer: 0, done: false, token: 0, hintTimer: 0 };
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  function fillScale() {
    const m = getComputedStyle(ctaFill).transform;
    const v = m && m !== 'none' ? m.match(/^matrix\(([^,]+)/) : null;
    return v ? Math.max(0, Math.min(1, parseFloat(v[1]))) : 0;
  }
  function showHint(text = 'Hold to confirm') {
    const h = $('ctaHint');
    h.textContent = text;
    void h.offsetWidth;
    h.classList.add('show');
    clearTimeout(holdCta.hintTimer);
    holdCta.hintTimer = setTimeout(() => { h.classList.remove('show'); setTimeout(() => { if (!h.classList.contains('show')) h.textContent = ''; }, 250); }, 1500);
  }
  function hideHint() { clearTimeout(holdCta.hintTimer); $('ctaHint').classList.remove('show'); }

  function holdStart(src, pointerId = null) {
    if (holdCta.active || $('dock').classList.contains('is-hidden')) return;
    holdCta.active = true; holdCta.src = src; holdCta.pointerId = pointerId; holdCta.done = false;
    holdCta.t0 = performance.now();
    const token = ++holdCta.token;
    if (holdCta.anim) holdCta.anim.cancel();
    cta.classList.remove('confirmed');
    cta.classList.add('holding');
    hideHint();
    holdCta.anim = ctaFill.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1 }],
      { duration: HOLD_MS, easing: 'cubic-bezier(0.35, 0.1, 0.6, 1)', fill: 'forwards' });
    const fire = () => { if (holdCta.token === token && holdCta.active && !holdCta.done) holdComplete(); };
    holdCta.anim.finished.then(fire, () => {});
    holdCta.timer = setTimeout(fire, HOLD_MS + 30); // backup if the animation clock is throttled
  }

  function holdComplete() {
    holdCta.done = true;
    clearTimeout(holdCta.timer);
    haptic(isIOS ? [10, 60, 10] : 35); // firm: one strong buzz (Android) / a double tick (iOS)
    retrigger(cta, 'confirmed');
    ctaConfirm();
    const token = holdCta.token;
    setTimeout(() => {
      if (holdCta.token !== token) return;
      const fade = ctaFill.animate([{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 0 }], { duration: reduceMotion.matches ? 1 : 260, easing: 'ease-out', fill: 'forwards' });
      fade.finished.then(() => {
        if (holdCta.token !== token) return;
        if (holdCta.anim) holdCta.anim.cancel();
        fade.cancel();
        cta.classList.remove('holding', 'confirmed');
      }, () => {});
    }, reduceMotion.matches ? 250 : 520);
  }

  // Ends a press. Before the fill completes: spring back, no action, show the hint.
  function holdRelease() {
    if (!holdCta.active) return;
    holdCta.active = false;
    clearTimeout(holdCta.timer);
    if (holdCta.done) return;
    holdCta.token++;
    const from = fillScale();
    if (holdCta.anim) holdCta.anim.cancel();
    const token = holdCta.token;
    holdCta.anim = ctaFill.animate([{ transform: `scaleX(${from})` }, { transform: 'scaleX(0)' }],
      { duration: reduceMotion.matches ? 1 : 520, easing: cssVar('--spring-soft') || 'ease-out', fill: 'forwards' });
    holdCta.anim.finished.then(() => { if (holdCta.token === token) cta.classList.remove('holding'); }, () => {});
    showHint();
  }

  function ctaConfirm() {
    const t = nextTarget();
    if (t) {
      const begin = undoBegin(state, today, view.routine, view.split, t.ex.id, t.i);
      toggleSet(t.ex, t.i, true);
      pushUndo(undoCommit(state, begin));
    } else {
      const s = findSession(state, today, view.routine, view.split);
      if (s) showComplete(s); // opens the share screen; nothing to undo (Done closes it)
    }
  }

  cta.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try { cta.setPointerCapture(e.pointerId); } catch {}
    holdStart('pointer', e.pointerId);
  });
  const endPointer = (e) => { if (holdCta.src === 'pointer' && e.pointerId === holdCta.pointerId) holdRelease(); };
  cta.addEventListener('pointerup', endPointer);
  cta.addEventListener('pointercancel', endPointer);
  cta.addEventListener('lostpointercapture', endPointer);
  cta.addEventListener('pointermove', (e) => {
    if (!holdCta.active || holdCta.src !== 'pointer' || e.pointerId !== holdCta.pointerId) return;
    const r = cta.getBoundingClientRect(), slop = 24;
    if (e.clientX < r.left - slop || e.clientX > r.right + slop || e.clientY < r.top - slop || e.clientY > r.bottom + slop) holdRelease();
  });
  cta.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) holdStart('key');
  });
  cta.addEventListener('keyup', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (holdCta.src === 'key') holdRelease();
  });
  cta.addEventListener('blur', () => { if (holdCta.src === 'key') holdRelease(); });
  cta.addEventListener('click', (e) => e.preventDefault()); // a plain click never acts
  cta.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('blur', holdRelease);

  // ---------- Back: undo the last confirm ----------
  const undoStacks = new Map(); // 'date|routine|split' -> [undo entries], newest last
  const undoCtx = () => `${today}|${view.routine}|${view.split}`;
  function pushUndo(u) {
    const k = undoCtx();
    const st = undoStacks.get(k) || [];
    st.push(u);
    if (st.length > 50) st.shift();
    undoStacks.set(k, st);
    renderBack();
  }
  function renderBack() {
    const st = undoStacks.get(undoCtx());
    const b = $('backBtn');
    const show = !!(st && st.length);
    if (b.hidden === show) b.hidden = !show;
  }
  function goBack() {
    const st = undoStacks.get(undoCtx());
    const u = st && st.pop();
    if (!u) { renderBack(); return; }
    clearTimeout(completeTimer);
    const ok = undoApply(state, u);
    persist();
    stopRest(true);
    if (!$('complete').hidden) hideCompleteSilently();
    const ex = exById(u.exId);
    syncCards();
    renderProgress();
    renderStats(true);
    renderElapsed();
    if (vol) vol.refresh();
    haptic(10);
    if (!ok || !ex) { toast('Nothing to undo there'); return; }
    toast(ex.type === 'timed' ? `Back: ${ex.name} not done` : `Back: set ${u.index + 1} of ${setCount(ex)} · ${ex.name}`);
    const card = document.querySelector(`.card[data-ex="${ex.id}"]`);
    if (card) setTimeout(() => scrollCardIntoView(card), reduceMotion.matches ? 0 : 120);
  }
  $('backBtn').addEventListener('click', goBack);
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
    if (!dateOverride && nyToday() !== today) { today = nyToday(); undoStacks.clear(); resetView(); stopRest(true); renderAll(); return; }
    if (document.visibilityState !== 'visible') holdRelease();
    tickRest();
    renderElapsed();
  });

  // optional service worker (served site only; the single-file build never registers one)
  if (document.documentElement.dataset.sw === '1' && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }


  if (!storage) setTimeout(() => toast('Storage is blocked here. Data will not be saved.'), 600);
  let vol = null;
  renderAll();
  vol = mountVolume({ getState: () => state, getToday: () => today, getRoutine: () => view.routine, haptic, reduceMotion });

  // test hook (read-only snapshot)
  window.__ppl = { get state() { return JSON.parse(JSON.stringify(state)); }, get today() { return today; }, get view() { return { routine: view.routine, split: view.split }; }, get undoDepth() { const st = undoStacks.get(undoCtx()); return st ? st.length : 0; }, HOLD_MS, emptyState, setCount };
}

startApp();
})();
