// Volume math: muscle-group mapping, tonnage, weekly filtering and the planned week.
// Pure functions over the stored state (no DOM). Every module-level name starts with VOL/vol,
// because the build concatenates all modules into one scope. Targets, muscle groups and each
// exercise's muscle come from workouts.md (src/plan.js).
import { PLAN } from './plan.js';
import { ROUTINES, SPLITS, exerciseList } from './exercises.js';
import { addDays, dayOfWeek, isTrainingDay } from './schedule.js';
import { suggestedSplit, projectRotation } from './store.js';

export const VOL_TARGET = PLAN.settings.target;            // weekly hard sets per muscle group
export const VOL_HIGH = PLAN.settings.high;                // above this the chip reads "High"
export const VOL_DEFAULT_REPS = PLAN.settings.defaultReps; // used for tonnage when an exercise has no rep target
export const VOL_MUSCLES = PLAN.muscles;

// Primary muscle group per exercise id, across both routines. null = cardio, never counted.
export const VOL_MUSCLE_OF = {};
for (const r of PLAN.routines) for (const s of SPLITS) for (const e of r.splits[s]) VOL_MUSCLE_OF[e.id] = e.muscle;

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
// setWeights (optional): the weight of each checked set; sets past its length use `weight`.
export function volExerciseLoad(ex, setsDone, weight, setWeights) {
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
export function volLoggedDays(state) {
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
export function volWeekRange(date) {
  const start = addDays(date, -dayOfWeek(date));
  return { start, end: addDays(start, 6) };
}

const volInRange = (date, r) => !r || (date >= r.start && date <= r.end);

// Hero numbers for a range ('week' = the Sun–Sat week of `today`, 'all' = everything).
// Sessions are logged lifting sessions only.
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

// One planned split at the weights you use now (last logged per exercise, else the starting weight).
// Every set counts at its rep target, so the plan is the full workout as written.
export function volPlanSplit(state, routine, split) {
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
export function volPlannedWeek(state, today, todayRoutine) {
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

export function volStatus(sets) {
  if (sets > VOL_HIGH) return { key: 'high', label: 'High' };
  if (sets >= VOL_TARGET) return { key: 'on', label: 'On target' };
  return { key: 'under', label: `Under ${VOL_TARGET}` };
}

export function volFormatLbs(n) {
  return Math.round(n).toLocaleString('en-US');
}
