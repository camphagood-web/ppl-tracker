import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTINES } from '../.e2e/src/exercises.js';
import { emptyState, setSet, completeSession, mergeState } from '../.e2e/src/store.js';
import { syncDocsOf, syncStateOf, syncPlan } from '../.e2e/src/sync.js';

const T = (d, hh = '15') => `${d}T${hh}:00:00.000Z`;
const ex = ROUTINES.gym.splits.Push[0];

test('state round-trips through Firestore docs', () => {
  const s = emptyState();
  setSet(s, '2026-12-14', 'gym', 'Push', ex, 0, true, T('2026-12-14'));
  completeSession(s, '2026-12-14', 'gym', 'Push', T('2026-12-14', '16'));
  const docs = syncDocsOf(s);
  assert.ok(docs['days/2026-12-14|gym|Push'] && docs['sessions/2026-12-14|gym|Push'] && docs['meta/weights'] && docs['meta/settings']);
  const back = syncStateOf(Object.fromEntries(Object.entries(docs).map(([p, j]) => [p, JSON.parse(j)])));
  const { state } = mergeState(emptyState(), back);
  assert.deepEqual(syncDocsOf(state), docs);
});

test('plan writes only what changed and deletes what was removed here', () => {
  const s = emptyState();
  setSet(s, '2026-12-14', 'gym', 'Push', ex, 0, true, T('2026-12-14'));
  const known = syncDocsOf(s);
  assert.deepEqual(syncPlan(syncDocsOf(s), known), { writes: [], deletes: [] });
  setSet(s, '2026-12-14', 'gym', 'Push', ex, 1, true, T('2026-12-14', '16'));
  assert.deepEqual(syncPlan(syncDocsOf(s), known).writes, ['days/2026-12-14|gym|Push', 'meta/weights']); // the set also logs its weight
  completeSession(s, '2026-12-14', 'gym', 'Push', T('2026-12-14', '17'));
  const known2 = syncDocsOf(s);
  s.sessions = []; // Back after finishing
  assert.deepEqual(syncPlan(syncDocsOf(s), known2).deletes, ['sessions/2026-12-14|gym|Push']);
});

test("another device's newer day wins; an older one does not", () => {
  const phone = emptyState();
  setSet(phone, '2026-12-14', 'gym', 'Push', ex, 0, true, T('2026-12-14', '15'));
  const mac = JSON.parse(JSON.stringify(phone));
  setSet(mac, '2026-12-14', 'gym', 'Push', ex, 1, true, T('2026-12-14', '16'));
  const fromMac = syncStateOf({ 'days/2026-12-14|gym|Push': mac.days['2026-12-14|gym|Push'] });
  assert.deepEqual(mergeState(phone, fromMac).state.days['2026-12-14|gym|Push'].ex[ex.id].sets.slice(0, 2), [true, true]);
  const fromOld = syncStateOf({ 'days/2026-12-14|gym|Push': phone.days['2026-12-14|gym|Push'] });
  assert.deepEqual(mergeState(mac, fromOld).state.days['2026-12-14|gym|Push'].ex[ex.id].sets.slice(0, 2), [true, true]);
});
