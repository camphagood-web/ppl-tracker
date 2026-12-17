// Volume math: muscle-group mapping, tonnage, weekly filtering and the planned 5-day split.
// Pure functions over the stored state (no DOM). Every module-level name starts with VOL/vol,
// because the build concatenates all modules into one scope.
import { ROUTINES, SPLITS, exerciseList } from './exercises.js';
import { addDays, dayOfWeek } from './schedule.js';

export const VOL_TARGET = 10;   // weekly hard sets per muscle group
export const VOL_HIGH = 16;     // above this the chip reads "High"
export const VOL_DEFAULT_REPS = 8; // used for tonnage when an exercise has no rep target (e.g. "3 sets")
export const VOL_WEEK_PLAN = { Push: 2, Pull: 2, Legs: 1 }; // 5-day week: Mon Push, Tue Pull, Wed Legs, Thu Push, Fri Pull

export const VOL_MUSCLES = [
  'Chest', 'Back', 'Biceps', 'Quads', 'Triceps', 'Rear Delts', 'Front/Side Delts', 'Hamstrings', 'Calves', 'Forearms',
];

// Primary muscle group per exercise id, for both routines. null = cardio, never counted.
export const VOL_MUSCLE_OF = {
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

export function volMuscleOf(exId) {
  return Object.prototype.hasOwnProperty.call(VOL_MUSCLE_OF, exId) ? VOL_MUSCLE_OF[exId] : null;
}

// Reps used for tonnage: the first number of the rep target ("12–15" -> 12), else the default.
export function volRepsOf(ex) {
  const m = ex && ex.reps ? String(ex.reps).match(/\d+/) : null;
  return m ? Number(m[0]) : VOL_DEFAULT_REPS;
}

// Load of one exercise: hard sets and pounds moved. Cardio counts for neither;
// bodyweight counts sets but no pounds; weighted lifts count reps x weight per set.
export function volExerciseLoad(ex, setsDone, weight) {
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
export function volLoggedDays(state) {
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
export function volWeekRange(date) {
  const start = addDays(date, -((dayOfWeek(date) + 6) % 7));
  return { start, end: addDays(start, 6) };
}

const volInRange = (date, r) => !r || (date >= r.start && date <= r.end);

// Hero numbers for a range ('week' = the Mon–Sun week of `today`, 'all' = everything).
// Sessions are logged lifting sessions only: Apple Watch history never counts here.
export function volSummary(state, today, range = 'week') {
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
export function volPlanned(routineId) {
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

export function volStatus(sets) {
  if (sets > VOL_HIGH) return { key: 'high', label: 'High' };
  if (sets >= VOL_TARGET) return { key: 'on', label: 'On target' };
  return { key: 'under', label: `Under ${VOL_TARGET}` };
}

// Completed logged sessions, newest first, with their sets and pounds.
export function volRecentSessions(state, limit = 10) {
  const byKey = new Map(volLoggedDays(state).map((d) => [d.key, d]));
  return [...(state.sessions || [])]
    .sort((a, b) => (a.date !== b.date ? (a.date < b.date ? 1 : -1) : String(b.completedAt || '').localeCompare(String(a.completedAt || ''))))
    .slice(0, limit)
    .map((s) => {
      const d = byKey.get(s.id);
      return { id: s.id, date: s.date, routine: s.routine, split: s.split, sets: d ? d.sets : 0, lbs: d ? Math.round(d.lbs) : 0, durationMin: s.durationMin ?? null };
    });
}

export function volFormatLbs(n) {
  return Math.round(n).toLocaleString('en-US');
}
