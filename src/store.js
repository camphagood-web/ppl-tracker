// Local-first state. localStorage is the only source of truth.
import { ROUTINES, SPLITS, exerciseList, repsLabel } from './exercises.js';
import { computeStreak, formatFull, isISODate, ROTATION, nextInRotation, isTrainingDay, addDays, defaultRoutine } from './schedule.js';

export const STORAGE_KEY = 'ppl.v1';
export const BACKUP_APP = 'ppl-tracker';

export function emptyState() {
  return {
    version: 1,
    weights: {},   // 'routine:exerciseId' -> { w, at }   last logged weight
    days: {},      // 'date|routine|split' -> { startedAt, updatedAt, ex: { id: { sets: [bool], weight } } }
    sessions: [],  // completed sessions, see completeSession()
    settings: {},
  };
}

export function loadState(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    return normalize(JSON.parse(raw));
  } catch {
    return emptyState();
  }
}

export function saveState(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function normalize(s) {
  const base = emptyState();
  if (!s || typeof s !== 'object') return base;
  return {
    version: 1,
    weights: isObj(s.weights) ? s.weights : {},
    days: isObj(s.days) ? s.days : {},
    sessions: Array.isArray(s.sessions) ? s.sessions.filter(validSession) : [],
    settings: { ...base.settings, ...(isObj(s.settings) ? s.settings : {}) },
  };
}

function isObj(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function validSession(x) {
  return isObj(x) && isISODate(x.date) && !!ROUTINES[x.routine] && SPLITS.includes(x.split) && typeof x.id === 'string';
}

export const dayKey = (date, routine, split) => `${date}|${routine}|${split}`;
export const weightKey = (routine, exId) => `${routine}:${exId}`;
export const setCount = (ex) => (ex.type === 'timed' ? 1 : ex.sets);

export function getDay(state, date, routine, split, create = false) {
  const k = dayKey(date, routine, split);
  if (!state.days[k] && create) state.days[k] = { startedAt: null, updatedAt: null, ex: {} };
  return state.days[k] || null;
}

export function getSets(state, date, routine, split, ex) {
  const day = getDay(state, date, routine, split);
  const n = setCount(ex);
  const saved = day && day.ex[ex.id] && day.ex[ex.id].sets;
  return Array.from({ length: n }, (_, i) => !!(saved && saved[i]));
}

// Weight shown for an exercise: today's value, else last logged for (routine, exercise), else the starting weight.
export function getWeight(state, date, routine, split, ex) {
  if (ex.type !== 'weight') return null;
  const day = getDay(state, date, routine, split);
  const today = day && day.ex[ex.id] && day.ex[ex.id].weight;
  if (typeof today === 'number') return today;
  const last = state.weights[weightKey(routine, ex.id)];
  if (last && typeof last.w === 'number') return last.w;
  return ex.weight;
}

function touch(state, date, routine, split, now) {
  const day = getDay(state, date, routine, split, true);
  day.updatedAt = now;
  return day;
}

export function setWeight(state, date, routine, split, ex, w, now) {
  const clean = Math.max(0, Math.min(1500, Math.round(w * 2) / 2));
  const day = touch(state, date, routine, split, now);
  day.ex[ex.id] = { sets: getSets(state, date, routine, split, ex), ...(day.ex[ex.id] || {}), weight: clean };
  state.weights[weightKey(routine, ex.id)] = { w: clean, at: now };
  return clean;
}

// Starts the workout clock (the "Start workout" hold) without logging a set. Idempotent.
export function startDay(state, date, routine, split, now) {
  const day = touch(state, date, routine, split, now);
  if (!day.startedAt) day.startedAt = now;
  return day.startedAt;
}

export function setSet(state, date, routine, split, ex, index, value, now) {
  const sets = getSets(state, date, routine, split, ex);
  sets[index] = !!value;
  const day = touch(state, date, routine, split, now);
  if (value && !day.startedAt) day.startedAt = now;
  const weight = getWeight(state, date, routine, split, ex);
  const prev = day.ex[ex.id] || {};
  // Each checked set keeps the weight it was done at (setW[i]); unchecking clears it.
  const setW = Array.from({ length: sets.length }, (_, k) => (Array.isArray(prev.setW) && typeof prev.setW[k] === 'number' ? prev.setW[k] : null));
  if (weight !== null) setW[index] = value ? weight : null;
  day.ex[ex.id] = { ...prev, sets, weight, ...(weight !== null ? { setW } : {}) };
  // Checking a set logs the weight it was done at.
  if (value && weight !== null) state.weights[weightKey(routine, ex.id)] = { w: weight, at: now };
  return sets;
}

// Weights of the checked sets, in set order. A set saved before per-set weights existed uses the day's weight.
export function loggedSetWeights(state, date, routine, split, ex) {
  if (ex.type !== 'weight') return [];
  const sets = getSets(state, date, routine, split, ex);
  const day = getDay(state, date, routine, split);
  const saved = day && day.ex[ex.id];
  const fallback = getWeight(state, date, routine, split, ex);
  return sets.flatMap((on, i) => (on ? [saved && Array.isArray(saved.setW) && typeof saved.setW[i] === 'number' ? saved.setW[i] : fallback] : []));
}

// The weight of each set the last time this split was done (same routine, any earlier date with this
// exercise logged). null for a set that wasn't checked then; null overall when there is no earlier workout.
export function previousSetWeights(state, date, routine, split, ex) {
  if (ex.type !== 'weight') return null;
  const keys = Object.keys(state.days)
    .filter((k) => { const [d, r, s] = k.split('|'); return d < date && r === routine && s === split; })
    .sort().reverse();
  for (const k of keys) {
    const e = state.days[k].ex && state.days[k].ex[ex.id];
    if (!e || !Array.isArray(e.sets) || !e.sets.some(Boolean)) continue;
    return e.sets.map((on, i) => (!on ? null
      : Array.isArray(e.setW) && typeof e.setW[i] === 'number' ? e.setW[i]
      : typeof e.weight === 'number' ? e.weight : null));
  }
  return null;
}

// "145 lb" when every set used one weight, "135 · 145 · 155 lb" when it changed. fallback: shown when nothing is logged.
export function weightsLabel(weights, fallback) {
  const ws = (weights || []).filter((w) => typeof w === 'number');
  if (!ws.length) return typeof fallback === 'number' ? `${fallback} lb` : '';
  return ws.every((w) => w === ws[0]) ? `${ws[0]} lb` : `${ws.join(' · ')} lb`;
}

export function progress(state, date, routine, split) {
  let done = 0, total = 0;
  for (const ex of exerciseList(routine, split)) {
    const s = getSets(state, date, routine, split, ex);
    total += s.length;
    done += s.filter(Boolean).length;
  }
  return { done, total };
}

export function findSession(state, date, routine, split) {
  return state.sessions.find((s) => s.id === dayKey(date, routine, split)) || null;
}

export function exerciseRows(state, date, routine, split) {
  return exerciseList(routine, split).map((ex) => {
    const sets = getSets(state, date, routine, split, ex);
    return {
      id: ex.id, name: ex.name, type: ex.type, plan: repsLabel(ex),
      setsDone: sets.filter(Boolean).length, setsTotal: sets.length,
      weight: getWeight(state, date, routine, split, ex),
      setWeights: loggedSetWeights(state, date, routine, split, ex),
    };
  });
}

function minutesBetween(a, b) {
  if (!a || !b) return null;
  return Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 60000));
}

// Logs the session once per (date, routine, split). Returns { session, isNew }.
export function completeSession(state, date, routine, split, now) {
  const existing = findSession(state, date, routine, split);
  if (existing) return { session: existing, isNew: false };
  const day = getDay(state, date, routine, split, true);
  const exercises = exerciseRows(state, date, routine, split);
  for (const ex of exercises) {
    if (ex.weight !== null && ex.setsDone > 0) state.weights[weightKey(routine, ex.id)] = { w: ex.weight, at: now };
  }
  const session = {
    id: dayKey(date, routine, split), date, routine, split,
    startedAt: day.startedAt || now, completedAt: now,
    durationMin: minutesBetween(day.startedAt || now, now),
    exercises,
  };
  state.sessions.push(session);
  state.sessions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return { session, isNew: true };
}

// ---------- rotation ----------
// Finished sessions on or before `date`, oldest first (same-day order by finish time).
function sessionsUpTo(state, date) {
  return state.sessions.filter((x) => x.date <= date)
    .sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1) : String(a.completedAt || '').localeCompare(String(b.completedAt || ''))));
}

// Today's split: the last split finished today if there is one, else the one after the last finished workout.
// It only suggests: any split can still be opened and done, and the next suggestion follows whatever was finished.
export function suggestedSplit(state, today) {
  const done = sessionsUpTo(state, today);
  const last = done[done.length - 1];
  if (!last) return ROTATION[0];
  return last.date === today ? last.split : nextInRotation(last.split);
}

// Upcoming training days after today with the split each would be, if every one is trained in order.
// `routine` (optional): plan every projected day with this routine (the Gym / Home switch); otherwise each date's own.
export function projectRotation(state, today, count, routine = null) {
  const out = [];
  let split = suggestedSplit(state, today);
  const todayDone = state.sessions.some((x) => x.date === today);
  // The suggestion belongs to today when today is a training day or already has a workout; otherwise to the next training day.
  if (isTrainingDay(today) || todayDone) split = nextInRotation(split);
  let d = today;
  for (let guard = 0; out.length < count && guard < count * 7; guard++) {
    d = addDays(d, 1);
    if (!isTrainingDay(d)) continue;
    out.push({ date: d, split, routine: routine || defaultRoutine(d) });
    split = nextInRotation(split);
  }
  return out;
}

export function stats(state, today) {
  return {
    count: state.sessions.length,
    streak: computeStreak(state.sessions.map((s) => s.date), today),
  };
}

export function buildSummary(state, date, routine, split, now) {
  const session = findSession(state, date, routine, split);
  const rows = session ? session.exercises : exerciseRows(state, date, routine, split);
  const day = getDay(state, date, routine, split);
  let duration;
  if (session) duration = `${session.durationMin} min`;
  else {
    const m = day && day.startedAt ? minutesBetween(day.startedAt, now) : null;
    duration = m ? `${m} min so far (in progress)` : 'not started';
  }
  const lines = [];
  lines.push(`PPL · ${split} · ${ROUTINES[routine].name}`);
  lines.push(`${formatFull(date)} · ${duration}`);
  lines.push('');
  let done = 0, total = 0;
  for (const r of rows) {
    done += r.setsDone; total += r.setsTotal;
    if (r.type === 'timed') {
      lines.push(`${r.setsDone ? '✓' : '○'} ${r.name}: ${r.setsDone ? 'done' : 'not done'} (${r.plan})`);
    } else {
      const w = r.weight !== null ? ` @ ${weightsLabel(r.setWeights, r.weight)}` : ' @ BW';
      const mark = r.setsDone === r.setsTotal ? '✓' : r.setsDone ? '◐' : '○';
      lines.push(`${mark} ${r.name}: ${r.setsDone}/${r.setsTotal} sets${w} (${r.plan})`);
    }
  }
  lines.push('');
  const s = stats(state, date);
  lines.push(`${done}/${total} sets${session ? ` · Session #${state.sessions.indexOf(session) + 1}` : ''} · Streak ${s.streak}`);
  return lines.join('\n');
}

// ---- Backup ----

export function makeBackup(state, now) {
  return { app: BACKUP_APP, version: 1, exportedAt: now, data: state };
}

export function parseBackup(text) {
  let obj;
  try { obj = JSON.parse(text); } catch { throw new Error('That file is not valid JSON.'); }
  const data = obj && obj.app === BACKUP_APP ? obj.data : null;
  if (!isObj(data) || !isObj(data.weights) || !isObj(data.days) || !Array.isArray(data.sessions)) {
    throw new Error('That file is not a PPL Tracker backup.');
  }
  return normalize(data);
}

const later = (a, b) => (String(a || '') >= String(b || ''));

// Merge a backup into local state. Last write wins per key; sessions are unioned by id.
export function mergeState(local, incoming) {
  const out = normalize(JSON.parse(JSON.stringify(local)));
  let added = 0;
  for (const [k, v] of Object.entries(incoming.weights)) {
    if (!out.weights[k] || later(v.at, out.weights[k].at)) out.weights[k] = v;
  }
  for (const [k, v] of Object.entries(incoming.days)) {
    if (!out.days[k] || later(v.updatedAt, out.days[k].updatedAt)) out.days[k] = v;
  }
  const byId = new Map(out.sessions.map((s) => [s.id, s]));
  for (const s of incoming.sessions) {
    if (!byId.has(s.id)) added++;
    if (!byId.has(s.id) || later(s.completedAt, byId.get(s.id).completedAt)) byId.set(s.id, s);
  }
  out.sessions = [...byId.values()].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return { state: out, added };
}

// ---- Undo for the hold-to-confirm button ----
// undoBegin() snapshots what a confirm can touch; undoCommit() records what it changed; undoApply()
// puts back the earlier values. Each value is restored only if it still equals what the confirm left
// behind, so a weight edited after the confirm survives Back. Restores: the set, the exercise entry,
// the day's start/update times, logged weights and any session the confirm completed (which brings
// back the earlier session count, streak and Volume totals, since those are derived from state).
const undoClone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const undoSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function undoBegin(state, date, routine, split, exId, index) {
  const key = dayKey(date, routine, split);
  const day = state.days[key];
  return {
    key, date, routine, split, exId, index, dayExisted: !!day,
    before: {
      ex: undoClone(day ? day.ex[exId] : undefined),
      startedAt: day ? day.startedAt : null,
      updatedAt: day ? day.updatedAt : null,
      weights: undoClone(state.weights),
      sessionIds: state.sessions.map((s) => s.id),
    },
  };
}

export function undoCommit(state, begin) {
  const day = state.days[begin.key];
  const bw = begin.before.weights;
  const weights = [];
  for (const k of new Set([...Object.keys(state.weights), ...Object.keys(bw)])) {
    if (!undoSame(state.weights[k], bw[k])) weights.push({ k, before: undoClone(bw[k]), after: undoClone(state.weights[k]) });
  }
  return {
    key: begin.key, date: begin.date, routine: begin.routine, split: begin.split, exId: begin.exId, index: begin.index,
    dayExisted: begin.dayExisted,
    before: { ex: begin.before.ex, startedAt: begin.before.startedAt, updatedAt: begin.before.updatedAt },
    after: { ex: undoClone(day ? day.ex[begin.exId] : undefined), startedAt: day ? day.startedAt : null, updatedAt: day ? day.updatedAt : null },
    weights,
    created: state.sessions.filter((s) => !begin.before.sessionIds.includes(s.id)).map((s) => s.id),
  };
}

// Returns true if something was undone, false if that set is no longer checked (nothing to undo).
export function undoApply(state, u) {
  const day = state.days[u.key];
  const cur = day && day.ex[u.exId];
  if (!cur || !Array.isArray(cur.sets) || !cur.sets[u.index]) return false;
  if (undoSame(cur, u.after.ex)) {
    if (u.before.ex === undefined) delete day.ex[u.exId];
    else day.ex[u.exId] = undoClone(u.before.ex);
  } else {
    cur.sets[u.index] = false;
  }
  if (day.startedAt === u.after.startedAt) day.startedAt = u.before.startedAt;
  if (day.updatedAt === u.after.updatedAt) day.updatedAt = u.before.updatedAt;
  if (!u.dayExisted && !Object.keys(day.ex).length && !day.startedAt) delete state.days[u.key];
  for (const w of u.weights) {
    if (!undoSame(state.weights[w.k], w.after)) continue;
    if (w.before === undefined) delete state.weights[w.k];
    else state.weights[w.k] = undoClone(w.before);
  }
  if (u.created.length) state.sessions = state.sessions.filter((s) => !u.created.includes(s.id));
  return true;
}
