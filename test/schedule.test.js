import test from 'node:test';
import assert from 'node:assert/strict';
import { nyToday, defaultRoutine, computeStreak, isTrainingDay, nextInRotation, nextTrainingDay, addDays, isISODate, ROTATION } from '../.e2e/src/schedule.js';

test('rotation is Push, Pull, Legs and wraps', () => {
  assert.deepEqual(ROTATION, ['Push', 'Pull', 'Legs']);
  assert.equal(nextInRotation('Push'), 'Pull');
  assert.equal(nextInRotation('Legs'), 'Push');
  assert.equal(nextInRotation(undefined), 'Push');
});

test('training days are Mon–Fri', () => {
  assert.equal(isTrainingDay('2026-12-18'), true);  // Friday
  assert.equal(isTrainingDay('2026-12-19'), false); // Saturday
  assert.equal(nextTrainingDay('2026-12-19'), '2026-12-21');
  assert.equal(nextTrainingDay('2026-12-17'), '2026-12-17');
});

test('Home Pilot is default Dec 21 2026 – Jan 3 2027 inclusive, Gym otherwise', () => {
  assert.equal(defaultRoutine('2026-12-20'), 'gym');
  assert.equal(defaultRoutine('2026-12-21'), 'home');
  assert.equal(defaultRoutine('2027-01-03'), 'home');
  assert.equal(defaultRoutine('2027-01-04'), 'gym');
});

test('today is computed in America/New_York, not UTC', () => {
  assert.equal(nyToday(new Date('2026-12-17T03:30:00Z')), '2026-12-16');
  assert.equal(nyToday(new Date('2026-12-17T05:00:00Z')), '2026-12-17');
  assert.equal(nyToday(new Date('2027-07-01T03:59:00Z')), '2027-06-30');
  assert.equal(nyToday(new Date('2027-07-01T04:00:00Z')), '2027-07-01');
});

test('date helpers', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(isISODate('2026-02-30'), false);
  assert.equal(isISODate('2026-12-16'), true);
});

test('streak: consecutive training days, rest days do not break it', () => {
  assert.equal(computeStreak(['2026-12-10', '2026-12-11', '2026-12-14'], '2026-12-14'), 3);
  assert.equal(computeStreak(['2026-12-10', '2026-12-11', '2026-12-14'], '2026-12-15'), 3);
  assert.equal(computeStreak(['2026-12-10', '2026-12-11', '2026-12-14'], '2026-12-16'), 0);
  assert.equal(computeStreak(['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'], '2026-12-19'), 5);
  assert.equal(computeStreak(['2026-12-19'], '2026-12-19'), 0);
  assert.equal(computeStreak([], '2026-12-16'), 0);
});
