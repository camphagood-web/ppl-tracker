import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTINES } from '../.e2e/src/exercises.js';
import { emptyState, setSet, setWeight, getSets, progress, completeSession, stats, undoBegin, undoCommit, undoApply } from '../.e2e/src/store.js';
import { volSummary } from '../.e2e/src/volume.js';

const clone = (v) => JSON.parse(JSON.stringify(v));
const D = '2026-12-14'; // Monday
const T = (n) => `2026-12-14T20:${String(n).padStart(2, '0')}:00.000Z`;

// What the red button does: check the next set; when that finishes the workout, log the session.
function confirmNext(state, date, routine, split, n) {
  for (const ex of ROUTINES[routine].splits[split]) {
    const sets = getSets(state, date, routine, split, ex);
    const i = sets.indexOf(false);
    if (i === -1) continue;
    const b = undoBegin(state, date, routine, split, ex.id, i);
    setSet(state, date, routine, split, ex, i, true, T(n));
    const { done, total } = progress(state, date, routine, split);
    if (done === total) completeSession(state, date, routine, split, T(n));
    return undoCommit(state, b);
  }
  return null;
}

test('Back after the first set restores the untouched state exactly', () => {
  const s = emptyState();
  const before = clone(s);
  const u = confirmNext(s, D, 'home', 'Push', 1);
  assert.equal(progress(s, D, 'home', 'Push').done, 1);
  assert.equal(undoApply(s, u), true);
  assert.deepEqual(s, before);
});

test('Back mid-workout restores the previous set, start time and logged weight', () => {
  const s = emptyState();
  for (let n = 1; n <= 4; n++) confirmNext(s, D, 'gym', 'Push', n);
  const before = clone(s);
  const u = confirmNext(s, D, 'gym', 'Push', 5);
  assert.notDeepEqual(s, before);
  undoApply(s, u);
  assert.deepEqual(s, before);
});

test('Back after the confirm that completes a workout removes the session and restores count, streak and Volume', () => {
  const s = emptyState();
  // Friday 12/11 already done -> streak 1 before today
  const fri = '2026-12-11';
  for (const ex of ROUTINES.gym.splits.Pull) for (let i = 0; i < (ex.type === 'timed' ? 1 : ex.sets); i++) setSet(s, fri, 'gym', 'Pull', ex, i, true, T(0));
  completeSession(s, fri, 'gym', 'Pull', T(0));
  let u = null;
  for (let n = 1; n < 60; n++) {
    u = confirmNext(s, D, 'gym', 'Push', n);
    if (s.sessions.length === 2) break;
  }
  assert.equal(stats(s, D).count, 2);
  assert.equal(stats(s, D).streak, 2);
  const volAfter = volSummary(s, D, 'all');
  undoApply(s, u);
  assert.equal(stats(s, D).count, 1);
  assert.equal(stats(s, D).streak, 1);
  const { done, total } = progress(s, D, 'gym', 'Push');
  assert.equal(done, total - 1);
  const volBack = volSummary(s, D, 'all');
  assert.equal(volBack.sessions, volAfter.sessions - 1);
  assert.ok(volBack.sets <= volAfter.sets);
  // and confirming again re-logs it once
  confirmNext(s, D, 'gym', 'Push', 59);
  assert.equal(stats(s, D).count, 2);
});

test('Back keeps a weight that was edited after the confirm, but still unchecks the set', () => {
  const s = emptyState();
  const bench = ROUTINES.home.splits.Push[0];
  const u = confirmNext(s, D, 'home', 'Push', 1);
  setWeight(s, D, 'home', 'Push', bench, 195, T(2));
  assert.equal(undoApply(s, u), true);
  assert.deepEqual(getSets(s, D, 'home', 'Push', bench), [false, false, false]);
  assert.equal(s.days[`${D}|home|Push`].ex[bench.id].weight, 195);
});

test('Back does nothing if that set was already unchecked by hand', () => {
  const s = emptyState();
  const bench = ROUTINES.home.splits.Push[0];
  const u = confirmNext(s, D, 'home', 'Push', 1);
  setSet(s, D, 'home', 'Push', bench, 0, false, T(2));
  const snap = clone(s);
  assert.equal(undoApply(s, u), false);
  assert.deepEqual(s, snap);
});

test('Several Backs in a row walk back through each confirm', () => {
  const s = emptyState();
  const snaps = [clone(s)];
  const stack = [];
  for (let n = 1; n <= 6; n++) { stack.push(confirmNext(s, D, 'home', 'Legs', n)); snaps.push(clone(s)); }
  for (let k = 5; k >= 0; k--) { undoApply(s, stack.pop()); assert.deepEqual(s, snaps[k]); }
});
