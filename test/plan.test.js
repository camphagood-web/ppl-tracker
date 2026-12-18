import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parsePlan, planModule } from '../scripts/plan.mjs';

const md = await readFile(new URL('../workouts.md', import.meta.url), 'utf8');

test('workouts.md parses, and the committed src/plan.js matches it (run npm run build if not)', async () => {
  const plan = parsePlan(md);
  const js = await readFile(new URL('../src/plan.js', import.meta.url), 'utf8');
  assert.equal(js, planModule(plan));
});

test('a plan with no pilot (only the default routine) parses', () => {
  const noPilot = md.slice(0, md.indexOf('## Routine: Home Pilot'));
  const plan = parsePlan(noPilot);
  assert.equal(plan.routines.length, 1);
  assert.equal(plan.routines[0].dates, null);
});

test('the e2e fixture plan parses', async () => {
  parsePlan(await readFile(new URL('./fixtures/workouts.md', import.meta.url), 'utf8'));
});

const bad = (from, to) => { assert.ok(md.includes(from), from); return md.replace(from, to); };
const problems = (text) => { try { parsePlan(text); return []; } catch (e) { return e.problems || [e.message]; } };

test('mistakes are caught with the line number', () => {
  const p = problems(bad('| bench-press | Bench Press | weight | 3 | 8 | 185 | Chest |', '| bench-press | Bench Press | wieght | 3 | 8 | 185 | Chest |'));
  assert.equal(p.length, 1);
  assert.match(p[0], /^workouts\.md:\d+: .*Type must be weight, bodyweight or timed/);
  assert.match(problems(bad('| 185 | Chest |', '| | Chest |'))[0], /needs a Start lb/);
  assert.match(problems(bad('| Chest |', '| Pecs |'))[0], /Muscle "Pecs" is not in Muscle groups/);
  assert.match(problems(bad('3. Legs', '3. Arms')).join('\n'), /rotation entry "Arms"/);
  assert.match(problems(bad('Mon, Tue, Wed, Thu, Fri', 'Mon, Tue, Funday')).join('\n'), /Training days/);
  // whatever range workouts.md has now, written backwards (so changing the Home Pilot dates doesn't break this)
  const [range, from, to] = md.match(/(\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})/);
  assert.match(problems(bad(range, `${to} to ${from}`)).join('\n'), /Dates must be/);
});
