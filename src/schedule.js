// Date + schedule logic. All dates are 'YYYY-MM-DD' strings in America/New_York.

export const TZ = 'America/New_York';
export const HOME_PILOT_START = '2026-12-21';
export const HOME_PILOT_END = '2027-01-03';

// Mon Push, Tue Pull, Wed Legs, Thu Push, Fri Pull. Sat/Sun show the next Monday's split (Push).
const DOW_SPLIT = ['Push', 'Push', 'Pull', 'Legs', 'Push', 'Pull', 'Push']; // index = getUTCDay(), 0 = Sunday

export function nyToday(now = new Date()) {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function isISODate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = parseDate(s);
  return toISO(d) === s;
}

function parseDate(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toISO(d) {
  return d.toISOString().slice(0, 10);
}

export function dayOfWeek(date) {
  return parseDate(date).getUTCDay();
}

export function isWeekday(date) {
  const d = dayOfWeek(date);
  return d >= 1 && d <= 5;
}

export function addDays(date, n) {
  const d = parseDate(date);
  d.setUTCDate(d.getUTCDate() + n);
  return toISO(d);
}

export function splitForDate(date) {
  return DOW_SPLIT[dayOfWeek(date)];
}

export function defaultRoutine(date) {
  return date >= HOME_PILOT_START && date <= HOME_PILOT_END ? 'home' : 'gym';
}

// Streak = consecutive scheduled training days (Mon–Fri) with a completed session.
// Weekends never break the streak (and weekend sessions don't add to it).
// Today counts if done; if today is a weekday and not done yet, it doesn't break the streak.
export function computeStreak(sessionDates, today) {
  const done = new Set(sessionDates);
  let d = today;
  if (isWeekday(d) && !done.has(d)) d = addDays(d, -1);
  let streak = 0;
  for (let i = 0; i < 4000; i++) {
    if (!isWeekday(d)) { d = addDays(d, -1); continue; }
    if (!done.has(d)) break;
    streak++;
    d = addDays(d, -1);
  }
  return streak;
}

const DOW_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DOW_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatLong(date) {
  const d = parseDate(date);
  return `${DOW_LONG[d.getUTCDay()]}, ${MON[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export function formatShort(date) {
  const d = parseDate(date);
  return `${DOW_SHORT[d.getUTCDay()]} ${d.getUTCMonth() + 1}/${String(d.getUTCDate()).padStart(2, '0')}`;
}

export function formatFull(date) {
  const d = parseDate(date);
  return `${DOW_SHORT[d.getUTCDay()]} ${MON[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}
