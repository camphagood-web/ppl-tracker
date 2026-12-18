// Exports Camp's synced workout history from Firestore as JSON, for agents (Grokbot) to read.
// Read-only: it uses a service account that has only the Cloud Datastore Viewer role.
//
//   GOOGLE_APPLICATION_CREDENTIALS=/path/to/grokbot-reader.json node scripts/history.mjs > history.json
//   node scripts/history.mjs --key /path/to/grokbot-reader.json --out history.json
//
// The key file is a secret: keep it outside this repo and never commit or print it.
// Output: { exportedAt, uid, sessions: [...], days: {...}, weights: {...}, settings: {...} }, the same
// shape as the app's own state and backups (see src/store.js). Sessions are oldest first.
import { readFile, writeFile } from 'node:fs/promises';
import { initializeApp, cert, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const PROJECT = 'ppl-tracker-b44ba';
const OWNER = 'gbUl7WFQCWcD8CnhfZlwIguaqY13';
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };

const keyPath = arg('--key');
const credential = keyPath ? cert(JSON.parse(await readFile(keyPath, 'utf8'))) : applicationDefault();
initializeApp({ credential, projectId: PROJECT });
const db = getFirestore();

const user = db.collection('users').doc(OWNER);
const [days, sessions, meta] = await Promise.all(['days', 'sessions', 'meta'].map((c) => user.collection(c).get()));
const out = {
  exportedAt: new Date().toISOString(),
  uid: OWNER,
  sessions: sessions.docs.map((d) => d.data()).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)),
  days: Object.fromEntries(days.docs.map((d) => [d.id, d.data()])),
  weights: (meta.docs.find((d) => d.id === 'weights')?.data() || {}).weights || {},
  settings: (meta.docs.find((d) => d.id === 'settings')?.data() || {}).settings || {},
};
const json = JSON.stringify(out, null, 2);
if (arg('--out')) { await writeFile(arg('--out'), json); console.error(`wrote ${out.sessions.length} sessions to ${arg('--out')}`); }
else process.stdout.write(json + '\n');
