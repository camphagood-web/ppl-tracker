// Routine data, built from workouts.md (via the generated src/plan.js). Edit workouts.md, not this file.
// type: 'weight' (has a -5/+5 weight control), 'bw' (bodyweight, no weight control),
//       'timed' (single done check, no weight control).
import { PLAN } from './plan.js';

export const SPLITS = ['Push', 'Pull', 'Legs'];

// Default routine first (the left side of the routine switch), then the dated one.
export const ROUTINE_IDS = PLAN.routines.map((r) => r.id);
export const DEFAULT_ROUTINE = PLAN.routines.find((r) => !r.dates).id;

export const ROUTINES = Object.fromEntries(PLAN.routines.map((r) => [r.id, {
  id: r.id,
  name: r.name,
  short: r.short,
  dates: r.dates,
  splits: Object.fromEntries(SPLITS.map((s) => [s, r.splits[s].map((e) => ({
    id: e.id, name: e.name, sets: e.sets, reps: e.reps, weight: e.weight, type: e.type, ...(e.detail ? { detail: e.detail } : {}),
  }))])),
}]));

export function exerciseList(routineId, split) {
  const r = ROUTINES[routineId];
  return (r && r.splits[split]) || [];
}

export function repsLabel(ex) {
  if (ex.type === 'timed') return ex.detail;
  return ex.reps ? `${ex.sets} × ${ex.reps}` : `${ex.sets} sets`;
}
