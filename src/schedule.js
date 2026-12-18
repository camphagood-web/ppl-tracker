// Date + schedule logic. All dates are 'YYYY-MM-DD' strings in America/New_York.
// Training days, the rotation and each routine's dates come from workouts.md (src/plan.js).
import { PLAN } from './plan.js';

export const TZ = 'America/New_York';
export const ROTATION = PLAN.rotation;                  // e.g. ['Push', 'Pull', 'Legs']
const SCHED_TRAINING_DAYS = new Set(PLAN.settings.trainingDays); // getUTCDay() numbers, 0 = Sunday
const SCHED_DEFAULT_ROUTINE = PLAN.routines.find((r) => !r.dates).id;
const SCHED_DATED = PLAN.routines.filter((r) => r.dates);

// The pilot: the dated routine, if workouts.md has one. Its Mode switch, Calendar dots and label show
// until its end date; after that the app runs on the default routine only, and its logged workouts stay
// in history. Delete the routine from workouts.md to remove it for good.
export const PILOT = SCHED_DATED[0] || null;
export const pilotOn = (today) => !!PILOT && today <= PILOT.dates.end;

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

// A training day per workouts.md (Mon–Fri today). Other days are rest days.
export function isTrainingDay(date) {
  return SCHED_TRAINING_DAYS.has(dayOfWeek(date));
}

export function addDays(date, n) {
  const d = parseDate(date);
  d.setUTCDate(d.getUTCDate() + n);
  return toISO(d);
}

// The split after `split` in the rotation (the first one when there is no previous workout).
export function nextInRotation(split) {
  const i = ROTATION.indexOf(split);
  return ROTATION[i < 0 ? 0 : (i + 1) % ROTATION.length];
}

// The next training day on or after `date`.
export function nextTrainingDay(date) {
  let d = date;
  for (let i = 0; i < 7 && !isTrainingDay(d); i++) d = addDays(d, 1);
  return d;
}

// The routine whose dates cover `date`, else the default routine.
export function defaultRoutine(date) {
  const r = SCHED_DATED.find((x) => date >= x.dates.start && date <= x.dates.end);
  return r ? r.id : SCHED_DEFAULT_ROUTINE;
}

// Streak = consecutive training days with a completed session.
// Rest days never break the streak (and rest-day sessions don't add to it).
// Today counts if done; if today is a training day and not done yet, it doesn't break the streak.
export function computeStreak(sessionDates, today) {
  const done = new Set(sessionDates);
  let d = today;
  if (isTrainingDay(d) && !done.has(d)) d = addDays(d, -1);
  let streak = 0;
  for (let i = 0; i < 4000; i++) {
    if (!isTrainingDay(d)) { d = addDays(d, -1); continue; }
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
