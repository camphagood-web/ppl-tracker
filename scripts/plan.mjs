// Reads workouts.md (the whole workout, written for people and agents), checks it, and writes src/plan.js.
// Run by scripts/build.mjs. On a mistake it throws one message per problem, each naming the line in workouts.md.
//   node scripts/plan.mjs                 check workouts.md and write src/plan.js
//   node scripts/plan.mjs --check FILE    check a file only, write nothing
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PLAN_MD = path.join(root, 'workouts.md');
export const PLAN_JS = path.join(root, 'src/plan.js');

export const SPLIT_NAMES = ['Push', 'Pull', 'Legs']; // the app's tabs; the rotation may order them any way
const DAY_NAMES = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const TYPES = { weight: 'weight', bodyweight: 'bw', timed: 'timed' };
const EX_COLUMNS = ['id', 'Exercise', 'Type', 'Sets', 'Reps', 'Start lb', 'Muscle'];
const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---- markdown -> blocks ----
function cells(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
}

function readBlocks(md) {
  // Returns sections: { h2, h3, line, tables: [{ head, rows: [{ cells, line }] }], list: [{ text, line }] }
  const lines = md.split(/\r?\n/);
  const sections = [];
  let cur = { h2: null, h3: null, line: 1, tables: [], list: [] };
  let table = null;
  lines.forEach((raw, i) => {
    const n = i + 1;
    const line = raw.trim();
    const h = line.match(/^(#{2,3})\s+(.*)$/);
    if (h) {
      table = null;
      sections.push(cur);
      cur = h[1] === '##' ? { h2: h[2].trim(), h3: null, line: n, tables: [], list: [] } : { h2: cur.h2, h3: h[2].trim(), line: n, tables: [], list: [] };
      return;
    }
    if (line.startsWith('|')) {
      if (/^\|[\s:|-]+\|?$/.test(line)) return; // separator row
      if (!table) { table = { head: cells(line), line: n, rows: [] }; cur.tables.push(table); return; }
      table.rows.push({ cells: cells(line), line: n });
      return;
    }
    table = null;
    const li = line.match(/^(?:[-*]|\d+\.)\s+(.*)$/);
    if (li) cur.list.push({ text: li[1].trim(), line: n });
  });
  sections.push(cur);
  return sections;
}

// ---- parse + validate ----
export function parsePlan(md, file = 'workouts.md') {
  const errors = [];
  const err = (line, msg) => errors.push(`${file}:${line}: ${msg}`);
  const sections = readBlocks(md);
  const top = (name) => sections.find((s) => s.h2 === name && !s.h3);

  // Settings
  const settings = { trainingDays: [1, 2, 3, 4, 5], target: 10, high: 16, defaultReps: 8 };
  const st = top('Settings');
  if (!st || !st.tables[0]) err(st ? st.line : 1, 'missing "## Settings" with a Setting | Value table');
  else {
    const kv = new Map(st.tables[0].rows.map((r) => [r.cells[0], r]));
    const num = (key, field, min, max) => {
      const r = kv.get(key);
      if (!r) { err(st.line, `Settings is missing "${key}"`); return; }
      const v = Number(r.cells[1]);
      if (!Number.isInteger(v) || v < min || v > max) err(r.line, `"${key}" must be a whole number from ${min} to ${max}, got "${r.cells[1]}"`);
      else settings[field] = v;
    };
    const td = kv.get('Training days');
    if (!td) err(st.line, 'Settings is missing "Training days"');
    else {
      const days = td.cells[1].split(/[,\s]+/).filter(Boolean);
      const bad = days.filter((d) => !(d in DAY_NAMES));
      if (bad.length || !days.length) err(td.line, `Training days must be day names like "Mon, Tue, Wed", got "${td.cells[1]}"`);
      else settings.trainingDays = [...new Set(days.map((d) => DAY_NAMES[d]))].sort((a, b) => a - b);
    }
    num('Weekly sets per muscle (target)', 'target', 1, 60);
    num('High above (sets per week)', 'high', 1, 100);
    num('Reps counted when none given', 'defaultReps', 1, 50);
    if (settings.high < settings.target) err(st.line, '"High above" must be at least the weekly target');
  }

  // Rotation
  const rotation = [];
  const rs = top('Rotation');
  if (!rs || !rs.list.length) err(rs ? rs.line : 1, 'missing "## Rotation" with a numbered list of splits');
  else {
    for (const it of rs.list) {
      if (!SPLIT_NAMES.includes(it.text)) err(it.line, `rotation entry "${it.text}" must be one of ${SPLIT_NAMES.join(', ')}`);
      else rotation.push(it.text);
    }
    for (const s of SPLIT_NAMES) if (!rotation.includes(s)) err(rs.line, `rotation must include ${s}`);
    if (new Set(rotation).size !== rotation.length) err(rs.line, 'each split may appear only once in the rotation');
  }

  // Muscle groups
  const ms = top('Muscle groups');
  const muscles = ms ? ms.list.map((m) => m.text) : [];
  if (!muscles.length) err(ms ? ms.line : 1, 'missing "## Muscle groups" with a bullet list');
  if (new Set(muscles).size !== muscles.length) err(ms.line, 'a muscle group is listed twice');

  // Routines
  const routines = [];
  const muscleOf = new Map(); // exercise id -> { muscle, line } (one muscle per id across all routines)
  for (const sec of sections.filter((s) => s.h2 && /^Routine:/.test(s.h2) && !s.h3)) {
    const name = sec.h2.replace(/^Routine:\s*/, '').trim();
    const kv = new Map((sec.tables[0] ? sec.tables[0].rows : []).map((r) => [r.cells[0], r]));
    const id = kv.get('id') ? kv.get('id').cells[1] : '';
    if (!ID_RE.test(id)) err(sec.line, `routine "${name}" needs an "id" row like "gym" (lowercase, dashes)`);
    const short = kv.get('Short name') ? kv.get('Short name').cells[1] : '';
    if (!short) err(sec.line, `routine "${name}" needs a "Short name" row`);
    const datesRow = kv.get('Dates');
    let dates = null;
    if (!datesRow) err(sec.line, `routine "${name}" needs a "Dates" row: "default" or "YYYY-MM-DD to YYYY-MM-DD"`);
    else if (datesRow.cells[1] !== 'default') {
      const m = datesRow.cells[1].match(/^(\d{4}-\d{2}-\d{2})\s+to\s+(\d{4}-\d{2}-\d{2})$/);
      if (!m || !validISO(m[1]) || !validISO(m[2]) || m[1] > m[2]) err(datesRow.line, `Dates must be "default" or "YYYY-MM-DD to YYYY-MM-DD" (start first), got "${datesRow.cells[1]}"`);
      else dates = { start: m[1], end: m[2] };
    }
    const splits = {};
    for (const split of SPLIT_NAMES) {
      const ss = sections.find((s) => s.h2 === sec.h2 && s.h3 === split);
      if (!ss || !ss.tables[0]) { err(sec.line, `routine "${name}" is missing "### ${split}" with an exercise table`); continue; }
      const t = ss.tables[0];
      if (t.head.join('|') !== EX_COLUMNS.join('|')) err(t.line, `exercise table columns must be exactly: ${EX_COLUMNS.join(' | ')}`);
      const seen = new Set();
      splits[split] = [];
      for (const r of t.rows) {
        const [exId, exName, typeRaw, setsRaw, reps, lbRaw, muscle] = r.cells;
        const at = `${name} › ${split} › ${exName || exId}`;
        if (!ID_RE.test(exId || '')) { err(r.line, `${at}: id "${exId}" must be lowercase words joined by dashes`); continue; }
        if (seen.has(exId)) err(r.line, `${at}: id "${exId}" is used twice in this split`);
        seen.add(exId);
        if (!exName) err(r.line, `${at}: Exercise name is empty`);
        const type = TYPES[typeRaw];
        if (!type) { err(r.line, `${at}: Type must be weight, bodyweight or timed, got "${typeRaw}"`); continue; }
        const sets = Number(setsRaw);
        if (!Number.isInteger(sets) || sets < 1 || sets > 10) err(r.line, `${at}: Sets must be a whole number from 1 to 10`);
        let weight = null;
        if (type === 'weight') {
          weight = Number(lbRaw);
          if (lbRaw === '' || !Number.isFinite(weight) || weight < 0 || weight > 1500) err(r.line, `${at}: a weight exercise needs a Start lb number`);
        } else if (lbRaw) err(r.line, `${at}: only weight exercises have a Start lb`);
        if (type === 'timed') {
          if (sets !== 1) err(r.line, `${at}: a timed exercise has 1 set`);
          if (!reps) err(r.line, `${at}: a timed exercise puts its details in Reps, like "20 min · 3.3 mph"`);
          if (muscle) err(r.line, `${at}: a timed exercise is cardio, so leave Muscle blank`);
        } else {
          if (!muscle) err(r.line, `${at}: Muscle is required (one of the Muscle groups)`);
          else if (!muscles.includes(muscle)) err(r.line, `${at}: Muscle "${muscle}" is not in Muscle groups`);
        }
        if (muscle || type === 'timed') {
          const prev = muscleOf.get(exId);
          const m = muscle || null;
          if (prev && prev.muscle !== m) err(r.line, `${at}: id "${exId}" is "${prev.muscle || 'cardio'}" on line ${prev.line}; one id must keep one muscle group`);
          else if (!prev) muscleOf.set(exId, { muscle: m, line: r.line });
        }
        splits[split].push(type === 'timed'
          ? { id: exId, name: exName, type, sets: 1, reps: null, weight: null, muscle: null, detail: reps }
          : { id: exId, name: exName, type, sets, reps: reps || null, weight, muscle: muscle || null });
      }
      if (!splits[split].length) err(t.line, `${name} › ${split} has no exercises`);
    }
    routines.push({ id, name, short, dates, splits });
  }
  // one routine (no pilot) or two (the default plus one dated pilot, offered as Mode in the menu)
  if (routines.length < 1 || routines.length > 2) err(1, `there must be 1 or 2 routines (the default, plus an optional dated pilot), found ${routines.length}`);
  const defaults = routines.filter((r) => !r.dates);
  if (defaults.length !== 1) err(1, 'exactly one routine must have "Dates | default"');
  if (new Set(routines.map((r) => r.id)).size !== routines.length) err(1, 'two routines share an id');
  // default first: it is the left side of the switch
  routines.sort((a, b) => (a.dates ? 1 : 0) - (b.dates ? 1 : 0));

  if (errors.length) {
    const e = new Error(`workouts.md has ${errors.length} problem${errors.length === 1 ? '' : 's'}:\n  ${errors.join('\n  ')}`);
    e.problems = errors;
    throw e;
  }
  return { settings, rotation, muscles, routines };
}

function validISO(s) {
  if (!ISO_RE.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10) === s;
}

export function planModule(plan) {
  return `// GENERATED from workouts.md by scripts/plan.mjs (run by npm run build). Do not edit: change workouts.md.\nexport const PLAN = ${JSON.stringify(plan, null, 2)};\n`;
}

export async function writePlan({ md = PLAN_MD, out = PLAN_JS } = {}) {
  const plan = parsePlan(await readFile(md, 'utf8'), path.relative(root, md) || md);
  await writeFile(out, planModule(plan));
  return plan;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const i = process.argv.indexOf('--check');
    if (i > 0) { parsePlan(await readFile(process.argv[i + 1], 'utf8'), process.argv[i + 1]); console.log('workouts file OK'); }
    else { await writePlan(); console.log('wrote src/plan.js from workouts.md'); }
  } catch (e) { console.error(e.message); process.exit(1); }
}
