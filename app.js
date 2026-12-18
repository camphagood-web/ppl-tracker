(function () {
'use strict';

// ---- plan.js ----
// GENERATED from workouts.md by scripts/plan.mjs (run by npm run build). Do not edit: change workouts.md.
const PLAN = {
  "settings": {
    "trainingDays": [
      1,
      2,
      3,
      4,
      5
    ],
    "target": 10,
    "high": 16,
    "defaultReps": 8
  },
  "rotation": [
    "Push",
    "Pull",
    "Legs"
  ],
  "muscles": [
    "Chest",
    "Back",
    "Biceps",
    "Quads",
    "Triceps",
    "Rear Delts",
    "Front/Side Delts",
    "Hamstrings",
    "Calves",
    "Forearms"
  ],
  "routines": [
    {
      "id": "gym",
      "name": "Gym PPL",
      "short": "Gym",
      "dates": null,
      "splits": {
        "Push": [
          {
            "id": "bench-press",
            "name": "Bench Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 185,
            "muscle": "Chest"
          },
          {
            "id": "incline-db-press",
            "name": "Incline DB Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 65,
            "muscle": "Chest"
          },
          {
            "id": "flat-db-press",
            "name": "Flat DB Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 70,
            "muscle": "Chest"
          },
          {
            "id": "chest-flies",
            "name": "Chest Flies",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 35,
            "muscle": "Chest"
          },
          {
            "id": "incline-chest-flies",
            "name": "Incline Chest Flies",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 30,
            "muscle": "Chest"
          },
          {
            "id": "pec-deck",
            "name": "Pec Deck Machine",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 115,
            "muscle": "Chest"
          },
          {
            "id": "cable-tricep-ext",
            "name": "Cable Tricep Extensions",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 55,
            "muscle": "Triceps"
          },
          {
            "id": "incline-walk",
            "name": "Incline Walk",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "20 min · 3.3 mph · 12.5%"
          }
        ],
        "Pull": [
          {
            "id": "pull-up-warmup",
            "name": "Pull-Up Warm-Up",
            "type": "bw",
            "sets": 3,
            "reps": "10 goal / 6–8",
            "weight": null,
            "muscle": "Back"
          },
          {
            "id": "barbell-rows",
            "name": "Heavy Barbell Rows",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 155,
            "muscle": "Back"
          },
          {
            "id": "lat-pulldown",
            "name": "Seated Lat Pulldown",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 130,
            "muscle": "Back"
          },
          {
            "id": "cable-rows",
            "name": "Seated Cable Rows",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 120,
            "muscle": "Back"
          },
          {
            "id": "rear-delt-flies",
            "name": "Rear Delt Flies on Pec Deck",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 85,
            "muscle": "Rear Delts"
          },
          {
            "id": "wide-bicep-curls",
            "name": "Wide Bicep Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 25,
            "muscle": "Biceps"
          },
          {
            "id": "forearm-curls",
            "name": "Forearm Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 20,
            "muscle": "Forearms"
          },
          {
            "id": "preacher-curls",
            "name": "Preacher Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 55,
            "muscle": "Biceps"
          },
          {
            "id": "hammer-curls",
            "name": "Hammer Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 30,
            "muscle": "Biceps"
          },
          {
            "id": "incline-walk",
            "name": "Incline Walk",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "20 min · 3.3 mph · 12.5%"
          }
        ],
        "Legs": [
          {
            "id": "back-squats",
            "name": "Back Squats",
            "type": "weight",
            "sets": 5,
            "reps": "5",
            "weight": 225,
            "muscle": "Quads"
          },
          {
            "id": "quad-extensions",
            "name": "Quad Extensions",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 130,
            "muscle": "Quads"
          },
          {
            "id": "hamstring-curls",
            "name": "Hamstring Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 115,
            "muscle": "Hamstrings"
          },
          {
            "id": "calf-raises",
            "name": "Calf Raises",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 140,
            "muscle": "Calves"
          },
          {
            "id": "incline-walk",
            "name": "Incline Walk",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "20 min · 3.3 mph · 12.5%"
          }
        ]
      }
    },
    {
      "id": "home",
      "name": "Home Pilot",
      "short": "Home",
      "dates": {
        "start": "2026-12-22",
        "end": "2026-12-31"
      },
      "splits": {
        "Push": [
          {
            "id": "bench-press",
            "name": "Barbell Bench Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 185,
            "muscle": "Chest"
          },
          {
            "id": "incline-db-press",
            "name": "Incline DB Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 65,
            "muscle": "Chest"
          },
          {
            "id": "ceiling-cable-fly",
            "name": "Ceiling-Cable Fly",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 30,
            "muscle": "Chest"
          },
          {
            "id": "ohp-wedged-incline",
            "name": "Barbell Overhead Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 105,
            "muscle": "Front/Side Delts"
          },
          {
            "id": "db-lateral-raises",
            "name": "DB Lateral Raises",
            "type": "weight",
            "sets": 3,
            "reps": "12",
            "weight": 20,
            "muscle": "Front/Side Delts"
          },
          {
            "id": "ceiling-cable-tricep-ext",
            "name": "Ceiling-Cable Tricep Pushdown",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 55,
            "muscle": "Triceps"
          },
          {
            "id": "overhead-cable-tricep-ext",
            "name": "Overhead Cable Tricep Ext.",
            "type": "weight",
            "sets": 3,
            "reps": "10",
            "weight": 45,
            "muscle": "Triceps"
          },
          {
            "id": "ceiling-cable-rear-delt",
            "name": "Ceiling-Cable Rear Delt Pulls",
            "type": "weight",
            "sets": 3,
            "reps": "12",
            "weight": 40,
            "muscle": "Rear Delts"
          },
          {
            "id": "run-1-mile",
            "name": "Run",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "1 mile minimum"
          }
        ],
        "Pull": [
          {
            "id": "pull-up-warmup",
            "name": "Pull-Up Warm-Up",
            "type": "bw",
            "sets": 3,
            "reps": "10 / 6–8",
            "weight": null,
            "muscle": "Back"
          },
          {
            "id": "barbell-rows",
            "name": "Heavy Barbell Rows",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 155,
            "muscle": "Back"
          },
          {
            "id": "lat-pulldown",
            "name": "Cable Lat Pulldown",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 130,
            "muscle": "Back"
          },
          {
            "id": "cable-rows",
            "name": "Seated Cable Rows",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 120,
            "muscle": "Back"
          },
          {
            "id": "db-rear-delt-flies",
            "name": "DB Rear Delt Flies",
            "type": "weight",
            "sets": 3,
            "reps": "12",
            "weight": 15,
            "muscle": "Rear Delts"
          },
          {
            "id": "wide-db-bicep-curls",
            "name": "Wide DB Bicep Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 25,
            "muscle": "Biceps"
          },
          {
            "id": "db-hammer-curls",
            "name": "DB Hammer Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 30,
            "muscle": "Biceps"
          },
          {
            "id": "db-forearm-curls",
            "name": "DB Forearm Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 20,
            "muscle": "Forearms"
          },
          {
            "id": "run-1-mile",
            "name": "Run",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "1 mile minimum"
          }
        ],
        "Legs": [
          {
            "id": "back-squats",
            "name": "Back Squats",
            "type": "weight",
            "sets": 5,
            "reps": "5",
            "weight": 225,
            "muscle": "Quads"
          },
          {
            "id": "bulgarian-split-squats",
            "name": "DB Bulgarian Split Squats",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 45,
            "muscle": "Quads"
          },
          {
            "id": "rdls",
            "name": "Barbell RDLs",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 185,
            "muscle": "Hamstrings"
          },
          {
            "id": "floor-cable-leg-curl",
            "name": "Floor-Cable Lying Leg Curl",
            "type": "weight",
            "sets": 3,
            "reps": "10",
            "weight": 40,
            "muscle": "Hamstrings"
          },
          {
            "id": "standing-calf-raises",
            "name": "Standing Calf Raises",
            "type": "weight",
            "sets": 3,
            "reps": "12–15",
            "weight": 135,
            "muscle": "Calves"
          },
          {
            "id": "seated-db-calf-raises",
            "name": "Seated DB Calf Raises",
            "type": "weight",
            "sets": 3,
            "reps": "15",
            "weight": 50,
            "muscle": "Calves"
          },
          {
            "id": "db-reverse-curls",
            "name": "DB Reverse Curls",
            "type": "weight",
            "sets": 3,
            "reps": "10",
            "weight": 20,
            "muscle": "Forearms"
          },
          {
            "id": "run-1-mile",
            "name": "Run",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "1 mile minimum"
          }
        ]
      }
    }
  ]
};

// ---- exercises.js ----
// Routine data, built from workouts.md (via the generated src/plan.js). Edit workouts.md, not this file.
// type: 'weight' (has a -5/+5 weight control), 'bw' (bodyweight, no weight control),
//       'timed' (single done check, no weight control).


const SPLITS = ['Push', 'Pull', 'Legs'];

// Default routine first (the left side of the routine switch), then the dated one.
const ROUTINE_IDS = PLAN.routines.map((r) => r.id);
const DEFAULT_ROUTINE = PLAN.routines.find((r) => !r.dates).id;

const ROUTINES = Object.fromEntries(PLAN.routines.map((r) => [r.id, {
  id: r.id,
  name: r.name,
  short: r.short,
  dates: r.dates,
  splits: Object.fromEntries(SPLITS.map((s) => [s, r.splits[s].map((e) => ({
    id: e.id, name: e.name, sets: e.sets, reps: e.reps, weight: e.weight, type: e.type, ...(e.detail ? { detail: e.detail } : {}),
  }))])),
}]));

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
// Training days, the rotation and each routine's dates come from workouts.md (src/plan.js).


const TZ = 'America/New_York';
const ROTATION = PLAN.rotation;                  // e.g. ['Push', 'Pull', 'Legs']
const SCHED_TRAINING_DAYS = new Set(PLAN.settings.trainingDays); // getUTCDay() numbers, 0 = Sunday
const SCHED_DEFAULT_ROUTINE = PLAN.routines.find((r) => !r.dates).id;
const SCHED_DATED = PLAN.routines.filter((r) => r.dates);

// The pilot: the dated routine, if workouts.md has one. Its Mode switch, Calendar dots and label show
// until its end date; after that the app runs on the default routine only, and its logged workouts stay
// in history. Delete the routine from workouts.md to remove it for good.
const PILOT = SCHED_DATED[0] || null;
const pilotOn = (today) => !!PILOT && today <= PILOT.dates.end;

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

// A training day per workouts.md (Mon–Fri today). Other days are rest days.
function isTrainingDay(date) {
  return SCHED_TRAINING_DAYS.has(dayOfWeek(date));
}

function addDays(date, n) {
  const d = parseDate(date);
  d.setUTCDate(d.getUTCDate() + n);
  return toISO(d);
}

// The split after `split` in the rotation (the first one when there is no previous workout).
function nextInRotation(split) {
  const i = ROTATION.indexOf(split);
  return ROTATION[i < 0 ? 0 : (i + 1) % ROTATION.length];
}

// The next training day on or after `date`.
function nextTrainingDay(date) {
  let d = date;
  for (let i = 0; i < 7 && !isTrainingDay(d); i++) d = addDays(d, 1);
  return d;
}

// The routine whose dates cover `date`, else the default routine.
function defaultRoutine(date) {
  const r = SCHED_DATED.find((x) => date >= x.dates.start && date <= x.dates.end);
  return r ? r.id : SCHED_DEFAULT_ROUTINE;
}

// Streak = consecutive training days with a completed session.
// Rest days never break the streak (and rest-day sessions don't add to it).
// Today counts if done; if today is a training day and not done yet, it doesn't break the streak.
function computeStreak(sessionDates, today) {
  const done = new Set(sessionDates);
  let d = today;
  if (isTrainingDay(d) && !done.has(d)) d = addDays(d, -1);
  let streak = 0;
  for (let i = 0; i < 4000; i++) {
    if (!isTrainingDay(d)) { d = addDays(d, -1); continue; }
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
    settings: {},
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

// Starts the workout clock (the "Start workout" hold) without logging a set. Idempotent.
function startDay(state, date, routine, split, now) {
  const day = touch(state, date, routine, split, now);
  if (!day.startedAt) day.startedAt = now;
  return day.startedAt;
}

function setSet(state, date, routine, split, ex, index, value, now) {
  const sets = getSets(state, date, routine, split, ex);
  sets[index] = !!value;
  const day = touch(state, date, routine, split, now);
  if (value && !day.startedAt) day.startedAt = now;
  const weight = getWeight(state, date, routine, split, ex);
  const prev = day.ex[ex.id] || {};
  // Each checked set keeps the weight it was done at (setW[i]); unchecking clears it.
  const setW = Array.from({ length: sets.length }, (_, k) => (Array.isArray(prev.setW) && typeof prev.setW[k] === 'number' ? prev.setW[k] : null));
  if (weight !== null) setW[index] = value ? weight : null;
  day.ex[ex.id] = { ...prev, sets, weight, ...(weight !== null ? { setW } : {}) };
  // Checking a set logs the weight it was done at.
  if (value && weight !== null) state.weights[weightKey(routine, ex.id)] = { w: weight, at: now };
  return sets;
}

// Weights of the checked sets, in set order. A set saved before per-set weights existed uses the day's weight.
function loggedSetWeights(state, date, routine, split, ex) {
  if (ex.type !== 'weight') return [];
  const sets = getSets(state, date, routine, split, ex);
  const day = getDay(state, date, routine, split);
  const saved = day && day.ex[ex.id];
  const fallback = getWeight(state, date, routine, split, ex);
  return sets.flatMap((on, i) => (on ? [saved && Array.isArray(saved.setW) && typeof saved.setW[i] === 'number' ? saved.setW[i] : fallback] : []));
}

// The weight of each set the last time this split was done (same routine, any earlier date with this
// exercise logged). null for a set that wasn't checked then; null overall when there is no earlier workout.
function previousSetWeights(state, date, routine, split, ex) {
  if (ex.type !== 'weight') return null;
  const keys = Object.keys(state.days)
    .filter((k) => { const [d, r, s] = k.split('|'); return d < date && r === routine && s === split; })
    .sort().reverse();
  for (const k of keys) {
    const e = state.days[k].ex && state.days[k].ex[ex.id];
    if (!e || !Array.isArray(e.sets) || !e.sets.some(Boolean)) continue;
    return e.sets.map((on, i) => (!on ? null
      : Array.isArray(e.setW) && typeof e.setW[i] === 'number' ? e.setW[i]
      : typeof e.weight === 'number' ? e.weight : null));
  }
  return null;
}

// "145 lb" when every set used one weight, "135 · 145 · 155 lb" when it changed. fallback: shown when nothing is logged.
function weightsLabel(weights, fallback) {
  const ws = (weights || []).filter((w) => typeof w === 'number');
  if (!ws.length) return typeof fallback === 'number' ? `${fallback} lb` : '';
  return ws.every((w) => w === ws[0]) ? `${ws[0]} lb` : `${ws.join(' · ')} lb`;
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
      setWeights: loggedSetWeights(state, date, routine, split, ex),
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

// ---------- rotation ----------
// Finished sessions on or before `date`, oldest first (same-day order by finish time).
function sessionsUpTo(state, date) {
  return state.sessions.filter((x) => x.date <= date)
    .sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1) : String(a.completedAt || '').localeCompare(String(b.completedAt || ''))));
}

// Today's split: the last split finished today if there is one, else the one after the last finished workout.
// It only suggests: any split can still be opened and done, and the next suggestion follows whatever was finished.
function suggestedSplit(state, today) {
  const done = sessionsUpTo(state, today);
  const last = done[done.length - 1];
  if (!last) return ROTATION[0];
  return last.date === today ? last.split : nextInRotation(last.split);
}

// Upcoming training days after today with the split each would be, if every one is trained in order.
// `routine` (optional): plan every projected day with this routine (the Gym / Home switch); otherwise each date's own.
function projectRotation(state, today, count, routine = null) {
  const out = [];
  let split = suggestedSplit(state, today);
  const todayDone = state.sessions.some((x) => x.date === today);
  // The suggestion belongs to today when today is a training day or already has a workout; otherwise to the next training day.
  if (isTrainingDay(today) || todayDone) split = nextInRotation(split);
  let d = today;
  for (let guard = 0; out.length < count && guard < count * 7; guard++) {
    d = addDays(d, 1);
    if (!isTrainingDay(d)) continue;
    out.push({ date: d, split, routine: routine || defaultRoutine(d) });
    split = nextInRotation(split);
  }
  return out;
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
      const w = r.weight !== null ? ` @ ${weightsLabel(r.setWeights, r.weight)}` : ' @ BW';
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
// Volume math: muscle-group mapping, tonnage, weekly filtering and the planned week.
// Pure functions over the stored state (no DOM). Every module-level name starts with VOL/vol,
// because the build concatenates all modules into one scope. Targets, muscle groups and each
// exercise's muscle come from workouts.md (src/plan.js).





const VOL_TARGET = PLAN.settings.target;            // weekly hard sets per muscle group
const VOL_HIGH = PLAN.settings.high;                // above this the chip reads "High"
const VOL_DEFAULT_REPS = PLAN.settings.defaultReps; // used for tonnage when an exercise has no rep target
const VOL_MUSCLES = PLAN.muscles;

// Primary muscle group per exercise id, across both routines. null = cardio, never counted.
const VOL_MUSCLE_OF = {};
for (const r of PLAN.routines) for (const s of SPLITS) for (const e of r.splits[s]) VOL_MUSCLE_OF[e.id] = e.muscle;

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
// setWeights (optional): the weight of each checked set; sets past its length use `weight`.
function volExerciseLoad(ex, setsDone, weight, setWeights) {
  const n = Math.max(0, Number(setsDone) || 0);
  if (!ex || ex.type === 'timed' || volMuscleOf(ex.id) === null) return { sets: 0, lbs: 0 };
  if (ex.type !== 'weight') return { sets: n, lbs: 0 };
  const w = typeof weight === 'number' && Number.isFinite(weight) ? weight : ex.weight || 0;
  let total = 0;
  for (let i = 0; i < n; i++) {
    const sw = Array.isArray(setWeights) ? setWeights[i] : undefined;
    total += typeof sw === 'number' && Number.isFinite(sw) ? sw : w;
  }
  return { sets: n, lbs: volRepsOf(ex) * total };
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
      const load = volExerciseLoad(ex, r.setsDone, r.weight, r.setWeights);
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
    const rows = Object.entries(day.ex).map(([id, v]) => {
      const sets = Array.isArray(v && v.sets) ? v.sets : [];
      const setW = v && Array.isArray(v.setW) ? v.setW : [];
      return { id, setsDone: sets.filter(Boolean).length, weight: v ? v.weight : null, setWeights: sets.flatMap((on, i) => (on ? [typeof setW[i] === 'number' ? setW[i] : null] : [])) };
    });
    add(key, date, routine, split, rows);
  }
  for (const s of state.sessions || []) {
    if (seen.has(s.id)) continue;
    add(s.id, s.date, s.routine, s.split, Array.isArray(s.exercises) ? s.exercises : []);
  }
  return out.filter((d) => d.sets > 0 || d.completed).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

// Sunday–Saturday week containing `date` (NY calendar dates), the same week the Calendar shows.
function volWeekRange(date) {
  const start = addDays(date, -dayOfWeek(date));
  return { start, end: addDays(start, 6) };
}

const volInRange = (date, r) => !r || (date >= r.start && date <= r.end);

// Hero numbers for a range ('week' = the Sun–Sat week of `today`, 'all' = everything).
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

// One planned split at the weights you use now (last logged per exercise, else the starting weight).
// Every set counts at its rep target, so the plan is the full workout as written.
function volPlanSplit(state, routine, split) {
  const muscles = volEmptyMuscles();
  let lbs = 0, sets = 0;
  for (const ex of exerciseList(routine, split)) {
    const m = volMuscleOf(ex.id);
    if (!m || ex.type === 'timed') continue;
    muscles[m] += ex.sets;
    sets += ex.sets;
    if (ex.type !== 'weight') continue;
    const last = state.weights && state.weights[`${routine}:${ex.id}`];
    const w = last && typeof last.w === 'number' ? last.w : ex.weight || 0;
    lbs += ex.sets * volRepsOf(ex) * w;
  }
  return { lbs, sets, muscles };
}

// This Sunday–Saturday as planned: workouts already finished this week, plus the rotation over the
// remaining training days (today included when it has no workout yet). The weekly volume goal.
function volPlannedWeek(state, today, todayRoutine) {
  const { start, end } = volWeekRange(today);
  const days = (state.sessions || []).filter((x) => x.date >= start && x.date <= today)
    .map((x) => ({ date: x.date, split: x.split, routine: x.routine, done: true }));
  if (isTrainingDay(today) && !days.some((d) => d.date === today)) {
    days.push({ date: today, split: suggestedSplit(state, today), routine: todayRoutine, done: false });
  }
  for (const p of projectRotation(state, today, 7, todayRoutine)) if (p.date <= end) days.push({ ...p, done: false });
  days.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const muscles = volEmptyMuscles();
  let lbs = 0, sets = 0;
  for (const d of days) {
    if (!ROUTINES[d.routine]) continue;
    const p = volPlanSplit(state, d.routine, d.split);
    lbs += p.lbs; sets += p.sets;
    for (const m of VOL_MUSCLES) muscles[m] += p.muscles[m];
  }
  return { start, end, days, lbs: Math.round(lbs), sets, muscles };
}

function volStatus(sets) {
  if (sets > VOL_HIGH) return { key: 'high', label: 'High' };
  if (sets >= VOL_TARGET) return { key: 'on', label: 'On target' };
  return { key: 'under', label: `Under ${VOL_TARGET}` };
}

function volFormatLbs(n) {
  return Math.round(n).toLocaleString('en-US');
}

// ---- volume-ui.js ----
// Volume view: hero "work done" card with the weekly goal, and muscle-group bars.
// Builds its own markup inside #volume; app.js switches views and calls render() / refresh().
// Module-level names start with vol/VOL (the build concatenates every module into one scope).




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

function mountVolume({ getState, getToday, getRoutine, haptic = () => {}, reduceMotion }) {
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

// ---- calendar-ui.js ----
// Calendar view: a month grid marking each finished workout by split, today with the split the
// rotation suggests, an optional projection of upcoming training days, and a details panel for the
// tapped day (it replaces the old "Recent sessions" list). Builds its own markup inside #calendar.
// Module-level names start with cal/CAL (the build concatenates every module into one scope).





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

function mountCalendar({ getState, getToday, getRoutine, haptic = () => {}, openWorkout = () => {} }) {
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

// ---- sync.js ----
// Optional cloud sync to Cloud Firestore (project ppl-tracker-b44ba). The phone stays the source of
// truth: everything is saved locally first, and sync copies it up and merges in changes from other
// devices (latest change wins, the same rule as Import backup). It only runs on the hosted site, where
// site/firebase.js (window.__pplFirebase) is loaded; the single-file build has no Firebase and no sync.
//
// Firestore layout, all under users/{uid} (the security rules let only the owner's uid in):
//   days/{date|routine|split}      one workout day: { startedAt, updatedAt, ex: { id: { sets, weight, setW } } }
//   sessions/{date|routine|split}  one finished session (see completeSession in store.js)
//   meta/weights                   { weights: { 'routine:exerciseId': { w, at } } }
//   meta/settings                  { settings: {...} }
// Module-level names start with sync/SYNC (the build concatenates every module into one scope).


const SYNC_CONFIG = {
  apiKey: 'AIzaSyCp43OTuCIgSgwTGqWysLmwpCbfxtCj2mI', // public by design: it only identifies the project
  authDomain: 'ppl-tracker-b44ba.firebaseapp.com',
  projectId: 'ppl-tracker-b44ba',
  storageBucket: 'ppl-tracker-b44ba.firebasestorage.app',
  messagingSenderId: '562374251187',
  appId: '1:562374251187:web:fd2c2c2db6906c945616c6',
};
const SYNC_KEY = 'ppl.sync.v1';      // paths last written to / read from Firestore, and their content
const SYNC_REDIRECT = 'ppl.sync.redirect';
const SYNC_DEBOUNCE_MS = 800;

// state -> { 'days/<id>': json, 'sessions/<id>': json, 'meta/weights': json, 'meta/settings': json }
function syncDocsOf(state) {
  const out = {};
  for (const [k, v] of Object.entries(state.days || {})) out[`days/${k}`] = syncJSON(v);
  for (const s of state.sessions || []) out[`sessions/${s.id}`] = syncJSON(s);
  out['meta/weights'] = syncJSON({ weights: state.weights || {} });
  out['meta/settings'] = syncJSON({ settings: state.settings || {} });
  return out;
}

// The reverse: Firestore docs (path -> plain object) -> a state-shaped object for mergeState().
function syncStateOf(docs) {
  const st = { version: 1, weights: {}, days: {}, sessions: [], settings: {} };
  for (const [path, data] of Object.entries(docs)) {
    const [col, id] = path.split('/');
    if (col === 'days') st.days[id] = data;
    else if (col === 'sessions') st.sessions.push(data);
    else if (path === 'meta/weights') st.weights = (data && data.weights) || {};
    else if (path === 'meta/settings') st.settings = (data && data.settings) || {};
  }
  return st;
}

// Stable JSON (sorted keys) so equal content always compares equal.
function syncJSON(v) {
  return JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)
    ? Object.fromEntries(Object.keys(x).sort().map((kk) => [kk, x[kk]])) : x));
}

// What to write and delete so the cloud matches `local`, given what the cloud last held (`known`).
// Docs that disappeared locally since the last sync (Back after finishing a workout) are deleted.
function syncPlan(localDocs, known) {
  const writes = [], deletes = [];
  for (const [p, json] of Object.entries(localDocs)) if (known[p] !== json) writes.push(p);
  for (const p of Object.keys(known)) if (!(p in localDocs) && !p.startsWith('meta/')) deletes.push(p);
  return { writes, deletes };
}

function mountSync({ getState, setState, storage, toast = () => {}, onStatus = () => {} }) {
  const ui = { status: 'off', email: '', error: '' };
  let fb = null, app = null, auth = null, db = null, uid = null;
  let known = syncLoadKnown(storage);
  let timer = null, pushing = false, again = false, unsub = [];

  function setStatus(status, extra = {}) {
    Object.assign(ui, { status }, extra);
    onStatus({ ...ui });
  }
  function syncLoadKnown(s) {
    try { const v = JSON.parse(s.getItem(SYNC_KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
  }
  function saveKnown() { try { storage.setItem(SYNC_KEY, JSON.stringify(known)); } catch {} }

  function boot() {
    fb = window.__pplFirebase;
    if (!fb) return false;
    app = fb.initializeApp(SYNC_CONFIG);
    auth = fb.initializeAuth(app, { persistence: [fb.indexedDBLocalPersistence, fb.browserLocalPersistence], popupRedirectResolver: fb.browserPopupRedirectResolver });
    setStatus('signed-out');
    if (sessionStorage.getItem(SYNC_REDIRECT)) {
      sessionStorage.removeItem(SYNC_REDIRECT);
      fb.getRedirectResult(auth).catch((e) => toast(syncErr(e)));
    }
    fb.onAuthStateChanged(auth, (user) => {
      if (user) start(user);
      else stop();
    });
    return true;
  }

  async function start(user) {
    uid = user.uid;
    setStatus('syncing', { email: user.email || '' });
    if (!db) db = fb.initializeFirestore(app, { localCache: fb.persistentLocalCache({ tabManager: fb.persistentSingleTabManager() }), ignoreUndefinedProperties: true });
    try {
      await reconcile();
      listen();
      setStatus(navigator.onLine === false ? 'offline' : 'synced');
    } catch (e) {
      setStatus('error', { error: syncErr(e) });
    }
  }

  function stop() {
    unsub.forEach((f) => f()); unsub = [];
    uid = null;
    setStatus('signed-out', { email: '' });
  }

  const ref = (path) => { const [c, id] = path.split('/'); return fb.doc(db, 'users', uid, c, id); };

  async function readAll() {
    const docs = {};
    for (const c of ['days', 'sessions', 'meta']) {
      const snap = await fb.getDocs(fb.collection(db, 'users', uid, c));
      snap.forEach((d) => { docs[`${c}/${d.id}`] = d.data(); });
    }
    return docs;
  }

  // First sync after sign-in (or reload): merge the cloud into this device, then upload the difference.
  async function reconcile() {
    const remote = await readAll();
    const remoteJSON = Object.fromEntries(Object.entries(remote).map(([p, d]) => [p, syncJSON(d)]));
    // A doc this device deleted while offline (known before, gone locally) must not come back.
    const local = syncDocsOf(getState());
    for (const p of Object.keys(known)) if (!(p in local) && p in remote && !p.startsWith('meta/')) delete remote[p];
    const { state: merged } = mergeState(getState(), syncStateOf(remote));
    if (syncJSON(merged) !== syncJSON(getState())) setState(merged);
    known = remoteJSON;
    await push();
  }

  async function push() {
    if (!uid || !db) return;
    if (pushing) { again = true; return; }
    pushing = true;
    try {
      do {
        again = false;
        const local = syncDocsOf(getState());
        const { writes, deletes } = syncPlan(local, known);
        for (let i = 0; i < writes.length + deletes.length; i += 400) {
          const batch = fb.writeBatch(db);
          const chunk = [...writes.map((p) => ['w', p]), ...deletes.map((p) => ['d', p])].slice(i, i + 400);
          for (const [kind, p] of chunk) {
            if (kind === 'w') batch.set(ref(p), JSON.parse(local[p]));
            else batch.delete(ref(p));
          }
          // Offline, the write is queued in Firestore's local cache and sent when back online.
          const done = batch.commit();
          for (const [kind, p] of chunk) { if (kind === 'w') known[p] = local[p]; else delete known[p]; }
          saveKnown();
          if (navigator.onLine === false) { setStatus('offline'); done.catch((e) => setStatus('error', { error: syncErr(e) })); }
          else await done;
        }
      } while (again);
      if (navigator.onLine !== false) setStatus('synced');
    } catch (e) {
      setStatus('error', { error: syncErr(e) });
    } finally {
      pushing = false;
    }
  }

  // Changes made on another device arrive here and merge in (latest change wins).
  function listen() {
    unsub.forEach((f) => f()); unsub = [];
    for (const c of ['days', 'sessions', 'meta']) {
      unsub.push(fb.onSnapshot(fb.collection(db, 'users', uid, c), (snap) => {
        if (snap.metadata.hasPendingWrites) return; // our own writes
        const incoming = {}, removed = [];
        snap.docChanges().forEach((ch) => {
          const p = `${c}/${ch.doc.id}`;
          if (ch.type === 'removed') { removed.push(p); return; }
          const json = syncJSON(ch.doc.data());
          if (known[p] === json) return;
          incoming[p] = ch.doc.data();
          known[p] = json;
        });
        let state = getState(), changed = false;
        if (Object.keys(incoming).length) {
          const { state: merged } = mergeState(state, syncStateOf(incoming));
          if (syncJSON(merged) !== syncJSON(state)) { state = merged; changed = true; }
        }
        for (const p of removed) {
          if (!(p in known)) continue;
          const local = syncDocsOf(state);
          delete known[p];
          if (local[p] === undefined) continue;
          const [col, id] = p.split('/');
          state = JSON.parse(JSON.stringify(state));
          if (col === 'days') delete state.days[id];
          if (col === 'sessions') state.sessions = state.sessions.filter((s) => s.id !== id);
          changed = true;
        }
        saveKnown();
        if (changed) setState(state);
      }, (e) => setStatus('error', { error: syncErr(e) })));
    }
  }

  async function signIn() {
    if (!auth) return;
    const provider = new fb.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await fb.signInWithPopup(auth, provider);
    } catch (e) {
      // Home-screen apps can block popups; fall back to a full-page redirect.
      if (e && /popup-blocked|operation-not-supported|popup-closed-by-browser/.test(e.code || '')) {
        sessionStorage.setItem(SYNC_REDIRECT, '1');
        await fb.signInWithRedirect(auth, provider);
      } else if (!(e && e.code === 'auth/popup-closed-by-user')) toast(syncErr(e));
    }
  }

  async function signOut() {
    if (!auth) return;
    await fb.signOut(auth);
    known = {};
    saveKnown();
  }

  window.addEventListener('online', () => { if (uid) push(); });
  window.addEventListener('offline', () => { if (uid) setStatus('offline'); });

  // firebase.js loads after the app has drawn; start once it is there.
  if (!boot()) {
    const s = document.querySelector('script[data-firebase]');
    if (!s) { setStatus('unavailable'); }
    else s.addEventListener('load', () => { if (!fb) boot(); });
  }

  return {
    get status() { return { ...ui }; },
    changed() { if (!uid) return; clearTimeout(timer); timer = setTimeout(push, SYNC_DEBOUNCE_MS); },
    signIn, signOut,
  };
}

function syncErr(e) {
  const code = (e && e.code) || '';
  if (/permission-denied/.test(code)) return 'This Google account is not allowed to sync';
  if (/unavailable|network/.test(code)) return 'Offline. Will sync when back online';
  if (/unauthorized-domain/.test(code)) return 'This site is not an authorized domain in Firebase';
  return (e && e.message) || 'Sync failed';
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
  let sync = null;
  const persist = () => { if (!saveState(store, state)) toast('Could not save on this device'); if (sync) sync.changed(); };
  if (navigator.storage && navigator.storage.persist && /^https?:$/.test(location.protocol)) navigator.storage.persist().catch(() => {});

  // ---------- view state ----------
  const params = new URLSearchParams(location.search);
  const dateOverride = isISODate(params.get('date')) ? params.get('date') : null;
  let today = dateOverride || nyToday();
  const view = { routine: DEFAULT_ROUTINE, split: 'Push', open: new Map() }; // open: exId -> bool (manual expand/collapse)

  function routineFor(date) {
    const o = state.settings.routineOverride;
    if (PILOT && o && o.routine === PILOT.id && !pilotOn(date)) return defaultRoutine(date); // pilot over
    return o && o.date === date && ROUTINES[o.routine] ? o.routine : defaultRoutine(date);
  }
  function resetView() {
    view.routine = routineFor(today);
    view.split = suggestedSplit(state, today); // next in the rotation; any split can still be opened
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
    const sched = suggestedSplit(state, today);
    const weekend = !isTrainingDay(today);
    // the mode lives in the menu now, so say it here when it isn't the default routine
    $('dateLabel').textContent = formatLong(today) + (view.routine !== DEFAULT_ROUTINE && ROUTINES[view.routine] ? ` · ${ROUTINES[view.routine].short}` : '') + (dateOverride ? ' · test date' : '');
    $('title').textContent = view.split;
    const note = $('dayNote');
    if (weekend) { note.hidden = false; note.textContent = `Rest day. Next up: ${sched}. Any split can be opened.`; }
    else note.hidden = true;

    // Mode (Gym / pilot) is offered only while there is a pilot that hasn't ended
    document.querySelector('#menu .sheet-mode').hidden = !pilotOn(today) || ROUTINE_IDS.length < 2;
    const seg = $('routineSeg');
    seg.dataset.pos = String(Math.max(0, ROUTINE_IDS.indexOf(view.routine)));
    seg.querySelectorAll('[data-routine]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.routine === view.routine)));

    renderTabs();
    renderStats(false);
  }

  // Split tabs: the selected one, and the Today (or Next, on a rest day) tag on the rotation's suggestion.
  function renderTabs() {
    const sched = suggestedSplit(state, today);
    const weekend = !isTrainingDay(today);
    const tabs = $('splitTabs');
    tabs.querySelectorAll('[data-split]').forEach((b) => {
      b.setAttribute('aria-selected', String(b.dataset.split === view.split));
      b.querySelector('.tab-tag').textContent = b.dataset.split === sched ? (weekend ? 'Next' : 'Today') : '';
    });
    tabs.querySelector('.tab-ink').style.transform = `translateX(${SPLITS.indexOf(view.split) * 100}%)`;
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

  const fmtClock = (sec) => `${Math.floor(sec / 60)}:${String(Math.max(0, sec % 60)).padStart(2, '0')}`;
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

  // Card subtitle: just the sets and reps (the weight is in the stepper, last time's weights under it).
  function weightMeta(ex) { return repsLabel(ex); }

  // Bottom-left of a weight card: each set's weight from the last time this split was done.
  function prevHTML(ex) {
    const prev = previousSetWeights(state, today, view.routine, view.split, ex);
    if (!prev || !prev.some((w) => w !== null)) return '';
    const txt = prev.map((w) => (w === null ? '–' : w)).join(' · ');
    return `<div class="sets-prev" aria-label="Last time: ${esc(prev.map((w, i) => `set ${i + 1} ${w === null ? 'skipped' : `${w} pounds`}`).join(', '))}">${esc(txt)}</div>`;
  }

  function cardHTML(ex) {
    const sets = getSets(state, today, view.routine, view.split, ex);
    const w = getWeight(state, today, view.routine, view.split, ex);
    const meta = weightMeta(ex);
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
        <span class="card-title"><span class="card-name">${esc(ex.name)}</span><span class="card-meta">${esc(meta)}</span></span>
        <span class="card-now">NOW</span>
        <span class="card-badge">${BADGE_SVG}</span>
      </button>
      <div class="card-body"><div class="card-inner"><div class="card-content">${controls}<div class="sets-row">${prevHTML(ex)}<div class="sets">${pills}</div></div></div></div></div>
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

  // Before the first hold of the day, the red button starts the workout clock instead of logging a set.
  function notStarted() {
    const day = getDay(state, today, view.routine, view.split);
    return !(day && day.startedAt) && !findSession(state, today, view.routine, view.split);
  }

  function renderCTA(target = nextTarget()) {
    const dock = $('dock'), cta = $('cta');
    const session = findSession(state, today, view.routine, view.split);
    if (target) {
      cta.classList.remove('alt');
      const w = getWeight(state, today, view.routine, view.split, target.ex);
      if (notStarted()) {
        $('ctaK').textContent = 'Start workout';
        $('ctaV').textContent = `${view.split} · first up ${target.ex.name}`;
      } else if (target.ex.type === 'timed') {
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
    card.querySelector('.card-meta').textContent = weightMeta(ex);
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
    if (ex.type === 'weight') updateCardMeta(ex);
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
      const { session, isNew } = completeSession(state, today, view.routine, view.split, nowISO());
      persist();
      renderProgress();
      renderCTA();
      renderStats(true);
      renderTabs();
      clearTimeout(completeTimer);
      if (isNew) completeTimer = setTimeout(() => { if (findSession(state, today, view.routine, view.split) === session) showComplete(session); }, reduceMotion.matches ? 0 : 450);
      return;
    }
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
  // the same menu from the Volume and Calendar headers
  document.addEventListener('click', (e) => { if (e.target.closest('[data-menu]')) openMenu(); });
  $('menu').addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeMenu();
    else if (e.target.closest('[data-share]')) setTimeout(closeMenu, 50);
  });
  $('exportBtn').addEventListener('click', () => { closeMenu(); exportBackup(); });
  $('importBtn').addEventListener('click', () => { $('importFile').value = ''; $('importFile').click(); });
  $('importFile').addEventListener('change', (e) => { closeMenu(); const f = e.target.files && e.target.files[0]; if (f) importBackup(f); });
  $('resetBtn').addEventListener('click', () => {
    if (!window.confirm(`Clear today's checked sets for ${view.split}? Logged sessions stay.`)) return;
    const day = getDay(state, today, view.routine, view.split);
    if (day) { for (const id of Object.keys(day.ex)) { day.ex[id].sets = []; delete day.ex[id].setW; } day.startedAt = null; day.updatedAt = nowISO(); }
    undoStacks.delete(undoCtx());
    persist();
    closeMenu();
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
    renderAll();
    if (vol) vol.refresh();
    if (cal) cal.refresh();
    setTimeout(closeMenu, reduceMotion.matches ? 0 : 280); // let the switch slide, then show the app in that mode
  });

  $('splitTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-split]');
    if (!b || b.dataset.split === view.split) return;
    haptic(8);
    view.split = b.dataset.split;
    view.open = new Map();
    renderAll();
  });

  // ---------- red button: hold to confirm ----------
  // The button only acts after a 0.7 s press-and-hold (touch, mouse, or Space/Enter held down).
  // A crimson fill sweeps across while held; letting go early springs it back and shows a hint.
  const HOLD_MS = 700;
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
    showHint(notStarted() ? 'Hold to start' : undefined);
  }

  function ctaConfirm() {
    const t = nextTarget();
    if (t && notStarted()) {
      startDay(state, today, view.routine, view.split, nowISO());
      persist();
      renderElapsed();
      renderCTA();
      return;
    }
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
    if (state.days[u.key]) state.days[u.key].updatedAt = nowISO(); // so other devices take the undo too
    persist();
    if (!$('complete').hidden) hideCompleteSilently();
    const ex = exById(u.exId);
    if (ex && ex.type === 'weight') updateCardMeta(ex);
    syncCards();
    renderProgress();
    renderStats(true);
    renderTabs();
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

  // keep the elapsed clock honest after the phone sleeps; roll over at midnight
  setInterval(renderElapsed, 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (!dateOverride && nyToday() !== today) { today = nyToday(); undoStacks.clear(); resetView(); renderAll(); return; }
    renderElapsed();
  });

  // optional service worker (served site only; the single-file build never registers one)
  if (document.documentElement.dataset.sw === '1' && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }


  if (!storage) setTimeout(() => toast('Storage is blocked here. Data will not be saved.'), 600);
  // Routine switch labels come from workouts.md (default routine on the left).
  $('routineSeg').querySelectorAll('[data-routine]').forEach((b, i) => {
    const r = ROUTINES[ROUTINE_IDS[i]];
    if (r) { b.dataset.routine = r.id; b.textContent = r.name; }
  });

  let vol = null, cal = null;
  renderAll();
  vol = mountVolume({ getState: () => state, getToday: () => today, getRoutine: () => view.routine, haptic, reduceMotion });
  cal = mountCalendar({
    getState: () => state, getToday: () => today, getRoutine: () => view.routine, haptic,
    openWorkout: (split) => { view.split = split; view.open = new Map(); setView('workout'); renderAll(); },
  });

  // ---------- cloud sync (hosted site only; see src/sync.js) ----------
  function renderSync(st) {
    const box = $('syncGroup');
    if (!box) return;
    box.hidden = st.status === 'unavailable' || st.status === 'off';
    $('importBtn').hidden = !box.hidden; // with sync, the database is the backup
    const label = {
      'signed-out': ['Sign in with Google', 'Sync this phone and your other devices'],
      syncing: ['Syncing…', st.email],
      synced: ['Synced', st.email],
      offline: ['Offline', 'Saved here. Syncs when back online'],
      error: ['Sync problem', st.error],
    }[st.status] || ['Sync', ''];
    $('syncBtn').querySelector('span').textContent = label[0];
    $('syncBtn').querySelector('small').textContent = label[1];
    $('syncBtn').dataset.state = st.status;
    $('signOutBtn').hidden = st.status === 'signed-out';
  }
  sync = mountSync({
    getState: () => state,
    setState: (s) => { state = s; saveState(store, state); renderAll(); if (vol) vol.refresh(); if (cal) cal.refresh(); },
    storage: store, toast, onStatus: renderSync,
  });
  renderSync(sync.status);
  $('syncBtn').addEventListener('click', () => { if (sync.status.status === 'signed-out') { closeMenu(); sync.signIn(); } });
  $('signOutBtn').addEventListener('click', async () => {
    if (!window.confirm('Sign out of sync? Everything stays saved on this phone.')) return;
    closeMenu();
    await sync.signOut();
    toast('Signed out. Data stays on this phone.');
  });

  // ---------- views: Workout | Volume | Calendar ----------
  const VIEWS = ['workout', 'volume', 'calendar'];
  let currentView = 'workout';
  function setView(v, fromUser = true) {
    if (!VIEWS.includes(v)) return;
    const changed = v !== currentView;
    const dir = VIEWS.indexOf(v) > VIEWS.indexOf(currentView) ? 'next' : 'prev';
    currentView = v;
    document.body.dataset.view = v;
    const nav = $('viewNav');
    nav.dataset.active = v;
    nav.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === v)));
    $('volume').hidden = v !== 'volume';
    $('calendar').hidden = v !== 'calendar';
    if (vol) vol.show(v === 'volume');
    if (cal) cal.show(v === 'calendar');
    if (v === 'workout' && changed) renderAll();
    // the new view slides in from the side it lives on (Workout | Volume | Calendar), for taps and swipes alike
    if (changed && fromUser) {
      delete document.body.dataset.enter; void document.body.offsetWidth;
      document.body.dataset.enter = dir;
      haptic(8); window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
  $('viewNav').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });

  // Swipe between views anywhere in the open page: the page follows the finger and the tab marker slides
  // along; letting go past ~22% of the width (or with a quick flick) switches. Vertical scrolls, the Volume
  // cards' own swipe, text fields and open sheets are left alone.
  (function viewSwipe() {
    const app = $('app'), dock = $('dock'), ink = document.querySelector('#viewNav .views-ink');
    // the red-button dock moves with the Workout page (left alone while it's tucked away)
    const movers = () => (currentView === 'workout' && !dock.classList.contains('is-hidden') ? [app, dock] : [app]);
    const place = (x, tr) => movers().forEach((el) => { el.style.transition = tr; el.style.transform = x ? `translateX(${x}px)` : ''; });
    const SKIP = '#volCards, #calGrid, input, textarea, select, .sheet-wrap, .overlay';
    let g = null;
    const reset = (animate) => {
      place(0, animate && !reduceMotion.matches ? 'transform 0.32s cubic-bezier(0.2, 0.8, 0.2, 1)' : '');
      ink.style.transform = ''; ink.style.transition = '';
      setTimeout(() => { app.style.transition = ''; dock.style.transition = ''; }, 340);
    };
    app.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !e.isPrimary || e.target.closest(SKIP)) return;
      if (e.clientX < 16 || e.clientX > window.innerWidth - 16) return; // leave the screen edges to iOS
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, mode: null };
    });
    app.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.mode) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.4) { g.mode = 'x'; try { app.setPointerCapture(e.pointerId); } catch {} }
        else if (Math.abs(dy) > 10) { g = null; return; }
        else return;
      }
      const i = VIEWS.indexOf(currentView), target = VIEWS[i + (dx < 0 ? 1 : -1)];
      g.dx = dx; g.target = target;
      const w = window.innerWidth, shown = target ? dx * 0.6 : dx * 0.18; // rubber-band past the ends
      place(shown, 'none');
      ink.style.transition = 'none';
      ink.style.transform = `translateX(${(i - (target ? dx / w : dx / w / 4)) * 100}%)`;
    });
    const end = (e) => {
      if (!g || e.pointerId !== g.id) return;
      const done = g; g = null;
      if (done.mode !== 'x') return;
      const v = Math.abs(done.dx) / Math.max(1, performance.now() - done.t);
      const go = done.target && (Math.abs(done.dx) > window.innerWidth * 0.22 || (v > 0.45 && Math.abs(done.dx) > 40));
      // the drag shouldn't also click whatever it started on
      const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', eat, true), 80); // only the click that ends this drag
      if (go) { place(0, ''); dock.style.transition = ''; ink.style.transform = ''; ink.style.transition = ''; setView(done.target); }
      else reset(true);
    };
    app.addEventListener('pointerup', end);
    app.addEventListener('pointercancel', (e) => { if (g && e.pointerId === g.id) { g = null; reset(true); } });
  })();
  setView('workout', false);

  // test hook (read-only snapshot)
  window.__ppl = { get state() { return JSON.parse(JSON.stringify(state)); }, get today() { return today; }, get view() { return { routine: view.routine, split: view.split }; }, get undoDepth() { const st = undoStacks.get(undoCtx()); return st ? st.length : 0; }, HOLD_MS, emptyState, setCount };
}

startApp();
})();
