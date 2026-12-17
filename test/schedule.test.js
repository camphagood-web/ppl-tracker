import test from 'node:test';
import assert from 'node:assert/strict';
import { nyToday, splitForDate, defaultRoutine, computeStreak, isWeekday, addDays, isISODate } from '../src/schedule.js';

test('split for a Monday, Thursday and Saturday', () => {
  assert.equal(splitForDate('2026-12-14'), 'Push'); // Monday
  assert.equal(splitForDate('2026-12-17'), 'Push'); // Thursday
  assert.equal(splitForDate('2026-12-19'), 'Push'); // Saturday -> next Monday's split
});

test('full week schedule', () => {
  const week = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'];
  assert.deepEqual(week.map(splitForDate), ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Push', 'Push']);
});

test('Home Pilot is default Dec 21 2026 – Jan 3 2027 inclusive, Gym otherwise', () => {
  assert.equal(defaultRoutine('2026-12-20'), 'gym');
  assert.equal(defaultRoutine('2026-12-21'), 'home');
  assert.equal(defaultRoutine('2026-12-25'), 'home');
  assert.equal(defaultRoutine('2027-01-01'), 'home');
  assert.equal(defaultRoutine('2027-01-03'), 'home');
  assert.equal(defaultRoutine('2027-01-04'), 'gym');
});

test('today is computed in America/New_York, not UTC', () => {
  // 2026-12-17 03:30 UTC is still Dec 16 at 10:30 PM in New York
  assert.equal(nyToday(new Date('2026-12-17T03:30:00Z')), '2026-12-16');
  assert.equal(nyToday(new Date('2026-12-17T05:00:00Z')), '2026-12-17');
  // summer time (EDT, UTC-4)
  assert.equal(nyToday(new Date('2027-07-01T03:59:00Z')), '2027-06-30');
  assert.equal(nyToday(new Date('2027-07-01T04:00:00Z')), '2027-07-01');
});

test('date helpers', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(isWeekday('2026-12-19'), false);
  assert.equal(isWeekday('2026-12-18'), true);
  assert.equal(isISODate('2026-02-30'), false);
  assert.equal(isISODate('2026-12-16'), true);
});

test('streak: consecutive weekdays, weekends do not break it', () => {
  // Thu 12/10, Fri 12/11, Mon 12/14 -> streak 3 on Mon
  assert.equal(computeStreak(['2026-12-10', '2026-12-11', '2026-12-14'], '2026-12-14'), 3);
  // Tue not done yet: still 3 (today doesn't break it until it is over)
  assert.equal(computeStreak(['2026-12-10', '2026-12-11', '2026-12-14'], '2026-12-15'), 3);
  // Wed: Tue missed -> 0
  assert.equal(computeStreak(['2026-12-10', '2026-12-11', '2026-12-14'], '2026-12-16'), 0);
  // Saturday after a full week
  assert.equal(computeStreak(['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'], '2026-12-19'), 5);
  // weekend session doesn't add
  assert.equal(computeStreak(['2026-12-19'], '2026-12-19'), 0);
  assert.equal(computeStreak([], '2026-12-16'), 0);
});
