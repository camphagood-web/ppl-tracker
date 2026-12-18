import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTINES } from '../.e2e/src/exercises.js';
import {
  emptyState, loadState, saveState, setSet, setWeight, getWeight, getSets, progress, completeSession,
  stats, buildSummary, makeBackup, parseBackup, mergeState, STORAGE_KEY,
} from '../.e2e/src/store.js';

const memStorage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const bench = ROUTINES.gym.splits.Push[0];
const walk = ROUTINES.gym.splits.Push.at(-1);

function finishPush(state, date, t) {
  for (const ex of ROUTINES.gym.splits.Push) {
    const n = ex.type === 'timed' ? 1 : ex.sets;
    for (let i = 0; i < n; i++) setSet(state, date, 'gym', 'Push', ex, i, true, t);
  }
}

test('starting weights match the spec', () => {
  const s = emptyState();
  assert.equal(getWeight(s, '2026-12-14', 'gym', 'Push', bench), 185);
  assert.equal(getWeight(s, '2026-12-14', 'gym', 'Push', walk), null);
  assert.equal(ROUTINES.home.splits.Legs.find((e) => e.id === 'rdls').weight, 185);
  assert.equal(ROUTINES.gym.splits.Legs[0].sets, 5);
});

test('weights and sets persist through save/load', () => {
  const st = memStorage();
  const s = emptyState();
  setWeight(s, '2026-12-14', 'gym', 'Push', bench, 190, '2026-12-14T15:00:00Z');
  setSet(s, '2026-12-14', 'gym', 'Push', bench, 0, true, '2026-12-14T15:01:00Z');
  saveState(st, s);
  assert.ok(st.getItem(STORAGE_KEY));
  const r = loadState(st);
  assert.equal(getWeight(r, '2026-12-14', 'gym', 'Push', bench), 190);
  assert.deepEqual(getSets(r, '2026-12-14', 'gym', 'Push', bench), [true, false, false]);
});

test('completing a session bumps count and streak, and pre-fills next time', () => {
  const s = emptyState();
  setWeight(s, '2026-12-14', 'gym', 'Push', bench, 195, '2026-12-14T15:00:00Z');
  finishPush(s, '2026-12-14', '2026-12-14T15:05:00Z');
  assert.deepEqual(progress(s, '2026-12-14', 'gym', 'Push'), { done: 22, total: 22 });
  const { session, isNew } = completeSession(s, '2026-12-14', 'gym', 'Push', '2026-12-14T15:50:00Z');
  assert.equal(isNew, true);
  assert.equal(session.durationMin, 45);
  assert.deepEqual(stats(s, '2026-12-14'), { count: 1, streak: 1 });
  assert.equal(completeSession(s, '2026-12-14', 'gym', 'Push', '2026-12-14T16:00:00Z').isNew, false);
  // Thursday's push pre-fills from Monday; sets start empty
  assert.equal(getWeight(s, '2026-12-17', 'gym', 'Push', bench), 195);
  assert.deepEqual(getSets(s, '2026-12-17', 'gym', 'Push', bench), [false, false, false]);
  // other routine keeps its own weight
  assert.equal(getWeight(s, '2026-12-22', 'home', 'Push', ROUTINES.home.splits.Push[0]), 185);
});

test('summary text has date, routine, split, each exercise, sets, weight and duration', () => {
  const s = emptyState();
  finishPush(s, '2026-12-14', '2026-12-14T15:00:00Z');
  completeSession(s, '2026-12-14', 'gym', 'Push', '2026-12-14T15:52:00Z');
  const txt = buildSummary(s, '2026-12-14', 'gym', 'Push', '2026-12-14T16:00:00Z');
  assert.match(txt, /PPL · Push · Gym PPL/);
  assert.match(txt, /Mon Dec 14, 2026 · 52 min/);
  assert.match(txt, /✓ Bench Press: 3\/3 sets @ 185 lb \(3 × 8\)/);
  assert.match(txt, /✓ Incline Walk: done/);
  assert.match(txt, /22\/22 sets · Session #1 · Streak 1/);
});

test('backup round trip and merge (last write wins, sessions unioned)', () => {
  const a = emptyState();
  finishPush(a, '2026-12-14', '2026-12-14T15:00:00Z');
  completeSession(a, '2026-12-14', 'gym', 'Push', '2026-12-14T15:40:00Z');
  const text = JSON.stringify(makeBackup(a, '2026-12-14T16:00:00Z'));
  const b = emptyState();
  setWeight(b, '2026-12-15', 'gym', 'Push', bench, 200, '2026-12-15T12:00:00Z'); // newer than a's 185
  const { state: m, added } = mergeState(b, parseBackup(text));
  assert.equal(added, 1);
  assert.equal(m.sessions.length, 1);
  assert.equal(m.weights['gym:bench-press'].w, 200);
  // importing twice adds nothing
  assert.equal(mergeState(m, parseBackup(text)).added, 0);
  assert.throws(() => parseBackup('{"nope":1}'), /not a PPL Tracker backup/);
  assert.throws(() => parseBackup('not json'), /not valid JSON/);
});

// ---- per-set weights ----
import { loggedSetWeights, weightsLabel, exerciseRows as rowsForSets, setWeight as setW8 } from '../.e2e/src/store.js';
import { volLoggedDays as loggedDays } from '../.e2e/src/volume.js';

test('each set keeps the weight it was logged at', () => {
  const s = emptyState();
  const bench = ROUTINES.gym.splits.Push.find((e) => e.id === 'bench-press');
  const d = '2026-12-14', t = '2026-12-14T15:00:00.000Z';
  setW8(s, d, 'gym', 'Push', bench, 135, t); setSet(s, d, 'gym', 'Push', bench, 0, true, t);
  setW8(s, d, 'gym', 'Push', bench, 145, t); setSet(s, d, 'gym', 'Push', bench, 1, true, t);
  setW8(s, d, 'gym', 'Push', bench, 155, t); setSet(s, d, 'gym', 'Push', bench, 2, true, t);
  assert.deepEqual(loggedSetWeights(s, d, 'gym', 'Push', bench), [135, 145, 155]);
  assert.equal(weightsLabel([135, 145, 155]), '135 · 145 · 155 lb');
  assert.equal(weightsLabel([145, 145]), '145 lb');
  assert.equal(weightsLabel([], 185), '185 lb');
  const row = rowsForSets(s, d, 'gym', 'Push').find((r) => r.id === 'bench-press');
  assert.deepEqual(row.setWeights, [135, 145, 155]);
  // tonnage uses each set's weight: 8 reps × (135 + 145 + 155)
  assert.equal(loggedDays(s)[0].lbs, 8 * (135 + 145 + 155));
  // unchecking a set drops its weight
  setSet(s, d, 'gym', 'Push', bench, 1, false, t);
  assert.deepEqual(loggedSetWeights(s, d, 'gym', 'Push', bench), [135, 155]);
});

test('sets saved before per-set weights use the day weight', () => {
  const s = emptyState();
  const bench = ROUTINES.gym.splits.Push.find((e) => e.id === 'bench-press');
  s.days['2026-12-14|gym|Push'] = { startedAt: null, updatedAt: null, ex: { 'bench-press': { sets: [true, true, false], weight: 190 } } };
  assert.deepEqual(loggedSetWeights(s, '2026-12-14', 'gym', 'Push', bench), [190, 190]);
});

test('previous set weights come from the last time this split was done', async () => {
  const { previousSetWeights } = await import('../.e2e/src/store.js');
  const s = emptyState();
  const bench = ROUTINES.gym.splits.Push.find((e) => e.id === 'bench-press');
  assert.equal(previousSetWeights(s, '2026-12-18', 'gym', 'Push', bench), null);
  // older Push: 165 flat; last Push: ramp with set 3 skipped; a Pull in between doesn't count
  let d = '2026-12-07', t = '2026-12-07T15:00:00.000Z';
  setW8(s, d, 'gym', 'Push', bench, 165, t); for (const i of [0, 1, 2]) setSet(s, d, 'gym', 'Push', bench, i, true, t);
  d = '2026-12-14'; t = '2026-12-14T15:00:00.000Z';
  setW8(s, d, 'gym', 'Push', bench, 175, t); setSet(s, d, 'gym', 'Push', bench, 0, true, t);
  setW8(s, d, 'gym', 'Push', bench, 185, t); setSet(s, d, 'gym', 'Push', bench, 1, true, t);
  assert.deepEqual(previousSetWeights(s, '2026-12-18', 'gym', 'Push', bench), [175, 185, null]);
  // today's own sets never count as "previous"
  setW8(s, '2026-12-18', 'gym', 'Push', bench, 195, t); setSet(s, '2026-12-18', 'gym', 'Push', bench, 0, true, t);
  assert.deepEqual(previousSetWeights(s, '2026-12-18', 'gym', 'Push', bench), [175, 185, null]);
  // another routine's Push is separate
  assert.equal(previousSetWeights(s, '2026-12-18', 'home', 'Push', bench), null);
});
