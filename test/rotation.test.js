import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTINES } from '../.e2e/src/exercises.js';
import { emptyState, setSet, completeSession, suggestedSplit, projectRotation } from '../.e2e/src/store.js';

const T = (d, hh = '15') => `${d}T${hh}:00:00.000Z`;
function finish(s, date, split, routine = 'gym', hh = '16') {
  const ex = ROUTINES[routine].splits[split][0];
  setSet(s, date, routine, split, ex, 0, true, T(date));
  completeSession(s, date, routine, split, T(date, hh));
}

test('no history: Push first', () => {
  assert.equal(suggestedSplit(emptyState(), '2026-12-17'), 'Push');
});

test('today is the split after the last finished workout, whatever day that was', () => {
  const s = emptyState();
  finish(s, '2026-12-14', 'Push');
  assert.equal(suggestedSplit(s, '2026-12-15'), 'Pull');
  // skipped two days: still Pull, the rotation waits for you
  assert.equal(suggestedSplit(s, '2026-12-17'), 'Pull');
  finish(s, '2026-12-17', 'Legs'); // chose Legs instead
  assert.equal(suggestedSplit(s, '2026-12-17'), 'Legs'); // today shows what was done
  assert.equal(suggestedSplit(s, '2026-12-18'), 'Push');
});

test('two of the same split in a row is allowed and the rotation follows it', () => {
  const s = emptyState();
  finish(s, '2026-12-14', 'Pull');
  finish(s, '2026-12-15', 'Pull');
  assert.equal(suggestedSplit(s, '2026-12-16'), 'Legs');
});

test('two workouts in one day: the later one counts', () => {
  const s = emptyState();
  finish(s, '2026-12-14', 'Push', 'gym', '14');
  finish(s, '2026-12-14', 'Pull', 'gym', '18');
  assert.equal(suggestedSplit(s, '2026-12-15'), 'Legs');
});

test('projection skips weekends and starts after today', () => {
  const s = emptyState();
  finish(s, '2026-12-17', 'Push'); // Thursday done
  const p = projectRotation(s, '2026-12-17', 4);
  assert.deepEqual(p.map((x) => [x.date, x.split]), [
    ['2026-12-18', 'Pull'], ['2026-12-21', 'Legs'], ['2026-12-22', 'Push'], ['2026-12-23', 'Pull'],
  ]);
  assert.equal(p[1].routine, 'home'); // Home Pilot dates
  // today not done yet: today keeps the suggestion, tomorrow gets the next one
  assert.deepEqual(projectRotation(emptyState(), '2026-12-17', 1).map((x) => x.split), ['Pull']);
  // Saturday: Monday gets the suggestion itself
  assert.deepEqual(projectRotation(emptyState(), '2026-12-19', 1).map((x) => [x.date, x.split]), [['2026-12-21', 'Push']]);
});
