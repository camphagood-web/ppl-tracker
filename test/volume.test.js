import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTINES, SPLITS } from '../.e2e/src/exercises.js';
import { emptyState, setSet, setWeight, completeSession } from '../.e2e/src/store.js';
import {
  VOL_MUSCLES, VOL_MUSCLE_OF, VOL_TARGET, VOL_DEFAULT_REPS, volMuscleOf, volRepsOf, volExerciseLoad, volLoggedDays,
  volWeekRange, volSummary, volPlanSplit, volPlannedWeek, volStatus, volFormatLbs,
} from '../.e2e/src/volume.js';

const ex = (routine, split, id) => ROUTINES[routine].splits[split].find((e) => e.id === id);
const T = (d, hh = '15') => `${d}T${hh}:00:00.000Z`;
function logAll(state, date, routine, split, t = T(date)) {
  for (const e of ROUTINES[routine].splits[split]) {
    const n = e.type === 'timed' ? 1 : e.sets;
    for (let i = 0; i < n; i++) setSet(state, date, routine, split, e, i, true, t);
  }
}

test('every exercise in both routines maps to a known muscle group (walk = cardio)', () => {
  for (const routine of ['gym', 'home']) {
    for (const split of SPLITS) {
      for (const e of ROUTINES[routine].splits[split]) {
        assert.ok(Object.prototype.hasOwnProperty.call(VOL_MUSCLE_OF, e.id), `${routine}/${split}/${e.id} is unmapped`);
        const m = volMuscleOf(e.id);
        if (e.type === 'timed') assert.equal(m, null, `${e.id} is cardio`);
        else assert.ok(VOL_MUSCLES.includes(m), `${e.id} -> ${m}`);
      }
    }
  }
  assert.equal(volMuscleOf('incline-walk'), null);
  assert.equal(volMuscleOf('no-such-exercise'), null);
  assert.equal(volMuscleOf('pull-up-warmup'), 'Back');
  assert.equal(volMuscleOf('ohp-wedged-incline'), 'Front/Side Delts');
  assert.equal(volMuscleOf('rdls'), 'Hamstrings');
  assert.equal(VOL_MUSCLES.length, 10);
});

// Sets per muscle for a week of splits (what the old fixed "5-day split" numbers were).
const weekSets = (routine, splits) => {
  const out = Object.fromEntries(VOL_MUSCLES.map((m) => [m, 0]));
  for (const sp of splits) { const p = volPlanSplit(emptyState(), routine, sp); for (const m of VOL_MUSCLES) out[m] += p.muscles[m]; }
  return out;
};

test('planned week sets: Gym PPL, Push Pull Legs Push Pull', () => {
  assert.deepEqual(weekSets('gym', ['Push', 'Pull', 'Legs', 'Push', 'Pull']), {
    Chest: 36, Back: 24, Biceps: 18, Quads: 8, Triceps: 6, 'Rear Delts': 6, 'Front/Side Delts': 0, Hamstrings: 3, Calves: 3, Forearms: 6,
  });
});

test('planned week sets: Home Pilot', () => {
  assert.deepEqual(weekSets('home', ['Push', 'Pull', 'Legs', 'Push', 'Pull']), {
    Chest: 24, Back: 24, Biceps: 12, Quads: 8, Triceps: 6, 'Rear Delts': 6, 'Front/Side Delts': 12, Hamstrings: 3, Calves: 3, Forearms: 6,
  });
});

test('weekly goal: start weights, every set at its rep target, bodyweight and walks count 0', () => {
  const s = emptyState();
  const lbs = ['Push', 'Pull', 'Legs', 'Push', 'Pull'].reduce((a, sp) => a + volPlanSplit(s, 'gym', sp).lbs, 0);
  assert.equal(lbs, 71265);
  // Monday with nothing logged: the whole week is projected from the rotation
  const w = volPlannedWeek(s, '2026-12-14', 'gym');
  assert.deepEqual(w.days.map((d) => d.split), ['Push', 'Pull', 'Legs', 'Push', 'Pull']);
  assert.equal(w.lbs, 71265);
});

test('weekly goal follows what was actually done and the last logged weight', () => {
  const s = emptyState();
  // Mon: Pull instead of Push. The rest of the week continues the rotation from Pull.
  logAll(s, '2026-12-14', 'gym', 'Pull');
  completeSession(s, '2026-12-14', 'gym', 'Pull', T('2026-12-14', '16'));
  const w = volPlannedWeek(s, '2026-12-15', 'gym');
  assert.deepEqual(w.days.map((d) => [d.date, d.split, d.done]), [
    ['2026-12-14', 'Pull', true], ['2026-12-15', 'Legs', false], ['2026-12-16', 'Push', false], ['2026-12-17', 'Pull', false], ['2026-12-18', 'Legs', false],
  ]);
  // a heavier bench raises the Push day: 3 sets × 8 reps × 10 lb more
  const before = volPlanSplit(s, 'gym', 'Push').lbs;
  s.weights['gym:bench-press'] = { w: 195, at: T('2026-12-14') };
  assert.equal(volPlanSplit(s, 'gym', 'Push').lbs - before, 3 * 8 * 10);
});

test('status chips: under 10, on target 10–16, high above 16', () => {
  assert.equal(volStatus(0).key, 'under');
  assert.equal(volStatus(9).label, `Under ${VOL_TARGET}`);
  assert.equal(volStatus(10).label, 'On target');
  assert.equal(volStatus(16).key, 'on');
  assert.equal(volStatus(17).label, 'High');
  assert.equal(volStatus(36).key, 'high');
});

test('tonnage: reps x weight for weighted, sets only for bodyweight, nothing for walks', () => {
  assert.deepEqual(volExerciseLoad(ex('gym', 'Push', 'bench-press'), 3, 185), { sets: 3, lbs: 3 * 8 * 185 });
  assert.deepEqual(volExerciseLoad(ex('gym', 'Legs', 'back-squats'), 5, 225), { sets: 5, lbs: 5 * 5 * 225 });
  assert.deepEqual(volExerciseLoad(ex('gym', 'Pull', 'pull-up-warmup'), 3, null), { sets: 3, lbs: 0 });
  assert.deepEqual(volExerciseLoad(ex('gym', 'Push', 'incline-walk'), 1, null), { sets: 0, lbs: 0 });
  // no rep target ("3 sets") uses the default rep count
  assert.equal(volRepsOf(ex('gym', 'Pull', 'preacher-curls')), VOL_DEFAULT_REPS);
  assert.deepEqual(volExerciseLoad(ex('gym', 'Pull', 'preacher-curls'), 2, 55), { sets: 2, lbs: 2 * VOL_DEFAULT_REPS * 55 });
  // a rep range uses its lower bound
  assert.equal(volRepsOf(ex('home', 'Legs', 'standing-calf-raises')), 12);
  // missing weight falls back to the starting weight; zero sets is zero load
  assert.deepEqual(volExerciseLoad(ex('gym', 'Push', 'bench-press'), 1, undefined), { sets: 1, lbs: 8 * 185 });
  assert.deepEqual(volExerciseLoad(ex('gym', 'Push', 'bench-press'), 0, 185), { sets: 0, lbs: 0 });
  assert.equal(volFormatLbs(24850), '24,850');
});

test('logged sets are counted live from checked sets, at the weight they were done at', () => {
  const s = emptyState();
  const bench = ex('gym', 'Push', 'bench-press');
  setWeight(s, '2026-12-14', 'gym', 'Push', bench, 190, T('2026-12-14', '14'));
  setSet(s, '2026-12-14', 'gym', 'Push', bench, 0, true, T('2026-12-14'));
  setSet(s, '2026-12-14', 'gym', 'Push', bench, 1, true, T('2026-12-14'));
  let sum = volSummary(s, '2026-12-17', 'week');
  assert.equal(sum.sets, 2);
  assert.equal(sum.lbs, 2 * 8 * 190);
  assert.equal(sum.muscles.Chest, 2);
  assert.equal(sum.sessions, 0);
  // unchecking a set removes it
  setSet(s, '2026-12-14', 'gym', 'Push', bench, 1, false, T('2026-12-14'));
  sum = volSummary(s, '2026-12-17', 'week');
  assert.equal(sum.sets, 1);
  assert.equal(sum.lbs, 8 * 190);
  // the incline walk never adds sets or pounds
  setSet(s, '2026-12-14', 'gym', 'Push', ex('gym', 'Push', 'incline-walk'), 0, true, T('2026-12-14'));
  assert.equal(volSummary(s, '2026-12-17', 'week').sets, 1);
});

test('a full Gym Push session: 18 chest + 3 triceps sets, tonnage from starting weights', () => {
  const s = emptyState();
  logAll(s, '2026-12-14', 'gym', 'Push');
  completeSession(s, '2026-12-14', 'gym', 'Push', T('2026-12-14', '16'));
  const sum = volSummary(s, '2026-12-14', 'week');
  assert.equal(sum.muscles.Chest, 18);
  assert.equal(sum.muscles.Triceps, 3);
  assert.equal(sum.sets, 21);
  assert.equal(sum.sessions, 1);
  const expected = 3 * 8 * (185 + 65 + 70 + 35 + 30 + 115 + 55);
  assert.equal(sum.lbs, expected);
});

test('week filter: Sunday to Saturday in NY dates; all-time includes everything', () => {
  assert.deepEqual(volWeekRange('2026-12-17'), { start: '2026-12-13', end: '2026-12-19' });
  assert.deepEqual(volWeekRange('2026-12-13'), { start: '2026-12-13', end: '2026-12-19' }); // Sunday starts its week
  assert.deepEqual(volWeekRange('2026-12-19'), { start: '2026-12-13', end: '2026-12-19' }); // Saturday ends it
  assert.deepEqual(volWeekRange('2026-12-20'), { start: '2026-12-20', end: '2026-12-26' });
  assert.deepEqual(volWeekRange('2027-01-01'), { start: '2026-12-27', end: '2027-01-02' });

  const s = emptyState();
  logAll(s, '2026-12-11', 'gym', 'Pull');  // previous Friday
  completeSession(s, '2026-12-11', 'gym', 'Pull', T('2026-12-11', '16'));
  logAll(s, '2026-12-14', 'gym', 'Push');  // this Monday
  completeSession(s, '2026-12-14', 'gym', 'Push', T('2026-12-14', '16'));
  const pull = ex('gym', 'Pull', 'barbell-rows');
  setSet(s, '2026-12-16', 'gym', 'Pull', pull, 0, true, T('2026-12-16')); // in-progress Wednesday, not completed

  const week = volSummary(s, '2026-12-17', 'week');
  assert.equal(week.sessions, 1);
  assert.equal(week.sets, 21 + 1);
  assert.equal(week.muscles.Back, 1);
  assert.equal(week.muscles.Biceps, 0);

  const all = volSummary(s, '2026-12-17', 'all');
  assert.equal(all.sessions, 2);
  assert.equal(all.sets, 21 + 27 + 1);
  assert.equal(all.muscles.Back, 12 + 1);
  assert.equal(all.muscles.Biceps, 9);

  // next week starts clean
  assert.equal(volSummary(s, '2026-12-21', 'week').sets, 0);
});

test('a fresh state reads zero sessions and volume', () => {
  const s = emptyState();
  const all = volSummary(s, '2026-12-17', 'all');
  assert.equal(all.sessions, 0);
  assert.equal(all.sets, 0);
  assert.equal(all.lbs, 0);
});

test('a completed session with no day record falls back to its snapshot', () => {
  const s = emptyState();
  logAll(s, '2026-12-15', 'home', 'Legs');
  const { session } = completeSession(s, '2026-12-15', 'home', 'Legs', T('2026-12-15', '16'));
  const imported = { ...emptyState(), sessions: [JSON.parse(JSON.stringify(session))] };
  const a = volSummary(s, '2026-12-17', 'week');
  const b = volSummary(imported, '2026-12-17', 'week');
  assert.deepEqual(b, a);
  assert.equal(b.muscles.Quads, 8);
  assert.equal(b.muscles.Hamstrings, 3);
  assert.equal(b.muscles.Calves, 3);
  assert.equal(volLoggedDays(imported).length, 1);
});

