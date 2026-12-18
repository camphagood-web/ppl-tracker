// Optional cloud sync to Cloud Firestore (project ppl-tracker-b44ba). The phone stays the source of
// truth: everything is saved locally first, and sync copies it up and merges in changes from other
// devices (latest change wins, the same rule as Import backup). It only runs on the hosted site, where
// site/firebase.js (window.__pplFirebase) is loaded; the single-file build has no Firebase and no sync.
//
// Firestore layout, all under users/{uid} (the security rules let only the owner's uid in):
//   days/{date|routine|split}      one workout day: { startedAt, updatedAt, ex: { id: { sets, weight, setW } } }
//   sessions/{date|routine|split}  one finished session (see completeSession in store.js)
//   meta/weights                   { weights: { 'routine:exerciseId': { w, at } } }
//   meta/settings                  { settings: {...} }
// Module-level names start with sync/SYNC (the build concatenates every module into one scope).
import { mergeState } from './store.js';

const SYNC_CONFIG = {
  apiKey: 'AIzaSyCp43OTuCIgSgwTGqWysLmwpCbfxtCj2mI', // public by design: it only identifies the project
  authDomain: 'ppl-tracker-b44ba.firebaseapp.com',
  projectId: 'ppl-tracker-b44ba',
  storageBucket: 'ppl-tracker-b44ba.firebasestorage.app',
  messagingSenderId: '562374251187',
  appId: '1:562374251187:web:fd2c2c2db6906c945616c6',
};
const SYNC_KEY = 'ppl.sync.v1';      // paths last written to / read from Firestore, and their content
const SYNC_REDIRECT = 'ppl.sync.redirect';
const SYNC_DEBOUNCE_MS = 800;

// state -> { 'days/<id>': json, 'sessions/<id>': json, 'meta/weights': json, 'meta/settings': json }
export function syncDocsOf(state) {
  const out = {};
  for (const [k, v] of Object.entries(state.days || {})) out[`days/${k}`] = syncJSON(v);
  for (const s of state.sessions || []) out[`sessions/${s.id}`] = syncJSON(s);
  out['meta/weights'] = syncJSON({ weights: state.weights || {} });
  out['meta/settings'] = syncJSON({ settings: state.settings || {} });
  return out;
}

// The reverse: Firestore docs (path -> plain object) -> a state-shaped object for mergeState().
export function syncStateOf(docs) {
  const st = { version: 1, weights: {}, days: {}, sessions: [], settings: {} };
  for (const [path, data] of Object.entries(docs)) {
    const [col, id] = path.split('/');
    if (col === 'days') st.days[id] = data;
    else if (col === 'sessions') st.sessions.push(data);
    else if (path === 'meta/weights') st.weights = (data && data.weights) || {};
    else if (path === 'meta/settings') st.settings = (data && data.settings) || {};
  }
  return st;
}

// Stable JSON (sorted keys) so equal content always compares equal.
function syncJSON(v) {
  return JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)
    ? Object.fromEntries(Object.keys(x).sort().map((kk) => [kk, x[kk]])) : x));
}

// What to write and delete so the cloud matches `local`, given what the cloud last held (`known`).
// Docs that disappeared locally since the last sync (Back after finishing a workout) are deleted.
export function syncPlan(localDocs, known) {
  const writes = [], deletes = [];
  for (const [p, json] of Object.entries(localDocs)) if (known[p] !== json) writes.push(p);
  for (const p of Object.keys(known)) if (!(p in localDocs) && !p.startsWith('meta/')) deletes.push(p);
  return { writes, deletes };
}

export function mountSync({ getState, setState, storage, toast = () => {}, onStatus = () => {} }) {
  const ui = { status: 'off', email: '', error: '' };
  let fb = null, app = null, auth = null, db = null, uid = null;
  let known = syncLoadKnown(storage);
  let timer = null, pushing = false, again = false, unsub = [];

  function setStatus(status, extra = {}) {
    Object.assign(ui, { status }, extra);
    onStatus({ ...ui });
  }
  function syncLoadKnown(s) {
    try { const v = JSON.parse(s.getItem(SYNC_KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
  }
  function saveKnown() { try { storage.setItem(SYNC_KEY, JSON.stringify(known)); } catch {} }

  function boot() {
    fb = window.__pplFirebase;
    if (!fb) return false;
    app = fb.initializeApp(SYNC_CONFIG);
    auth = fb.initializeAuth(app, { persistence: [fb.indexedDBLocalPersistence, fb.browserLocalPersistence], popupRedirectResolver: fb.browserPopupRedirectResolver });
    setStatus('signed-out');
    if (sessionStorage.getItem(SYNC_REDIRECT)) {
      sessionStorage.removeItem(SYNC_REDIRECT);
      fb.getRedirectResult(auth).catch((e) => toast(syncErr(e)));
    }
    fb.onAuthStateChanged(auth, (user) => {
      if (user) start(user);
      else stop();
    });
    return true;
  }

  async function start(user) {
    uid = user.uid;
    setStatus('syncing', { email: user.email || '' });
    if (!db) db = fb.initializeFirestore(app, { localCache: fb.persistentLocalCache({ tabManager: fb.persistentSingleTabManager() }), ignoreUndefinedProperties: true });
    try {
      await reconcile();
      listen();
      setStatus(navigator.onLine === false ? 'offline' : 'synced');
    } catch (e) {
      setStatus('error', { error: syncErr(e) });
    }
  }

  function stop() {
    unsub.forEach((f) => f()); unsub = [];
    uid = null;
    setStatus('signed-out', { email: '' });
  }

  const ref = (path) => { const [c, id] = path.split('/'); return fb.doc(db, 'users', uid, c, id); };

  async function readAll() {
    const docs = {};
    for (const c of ['days', 'sessions', 'meta']) {
      const snap = await fb.getDocs(fb.collection(db, 'users', uid, c));
      snap.forEach((d) => { docs[`${c}/${d.id}`] = d.data(); });
    }
    return docs;
  }

  // First sync after sign-in (or reload): merge the cloud into this device, then upload the difference.
  async function reconcile() {
    const remote = await readAll();
    const remoteJSON = Object.fromEntries(Object.entries(remote).map(([p, d]) => [p, syncJSON(d)]));
    // A doc this device deleted while offline (known before, gone locally) must not come back.
    const local = syncDocsOf(getState());
    for (const p of Object.keys(known)) if (!(p in local) && p in remote && !p.startsWith('meta/')) delete remote[p];
    const { state: merged } = mergeState(getState(), syncStateOf(remote));
    if (syncJSON(merged) !== syncJSON(getState())) setState(merged);
    known = remoteJSON;
    await push();
  }

  async function push() {
    if (!uid || !db) return;
    if (pushing) { again = true; return; }
    pushing = true;
    try {
      do {
        again = false;
        const local = syncDocsOf(getState());
        const { writes, deletes } = syncPlan(local, known);
        for (let i = 0; i < writes.length + deletes.length; i += 400) {
          const batch = fb.writeBatch(db);
          const chunk = [...writes.map((p) => ['w', p]), ...deletes.map((p) => ['d', p])].slice(i, i + 400);
          for (const [kind, p] of chunk) {
            if (kind === 'w') batch.set(ref(p), JSON.parse(local[p]));
            else batch.delete(ref(p));
          }
          // Offline, the write is queued in Firestore's local cache and sent when back online.
          const done = batch.commit();
          for (const [kind, p] of chunk) { if (kind === 'w') known[p] = local[p]; else delete known[p]; }
          saveKnown();
          if (navigator.onLine === false) { setStatus('offline'); done.catch((e) => setStatus('error', { error: syncErr(e) })); }
          else await done;
        }
      } while (again);
      if (navigator.onLine !== false) setStatus('synced');
    } catch (e) {
      setStatus('error', { error: syncErr(e) });
    } finally {
      pushing = false;
    }
  }

  // Changes made on another device arrive here and merge in (latest change wins).
  function listen() {
    unsub.forEach((f) => f()); unsub = [];
    for (const c of ['days', 'sessions', 'meta']) {
      unsub.push(fb.onSnapshot(fb.collection(db, 'users', uid, c), (snap) => {
        if (snap.metadata.hasPendingWrites) return; // our own writes
        const incoming = {}, removed = [];
        snap.docChanges().forEach((ch) => {
          const p = `${c}/${ch.doc.id}`;
          if (ch.type === 'removed') { removed.push(p); return; }
          const json = syncJSON(ch.doc.data());
          if (known[p] === json) return;
          incoming[p] = ch.doc.data();
          known[p] = json;
        });
        let state = getState(), changed = false;
        if (Object.keys(incoming).length) {
          const { state: merged } = mergeState(state, syncStateOf(incoming));
          if (syncJSON(merged) !== syncJSON(state)) { state = merged; changed = true; }
        }
        for (const p of removed) {
          if (!(p in known)) continue;
          const local = syncDocsOf(state);
          delete known[p];
          if (local[p] === undefined) continue;
          const [col, id] = p.split('/');
          state = JSON.parse(JSON.stringify(state));
          if (col === 'days') delete state.days[id];
          if (col === 'sessions') state.sessions = state.sessions.filter((s) => s.id !== id);
          changed = true;
        }
        saveKnown();
        if (changed) setState(state);
      }, (e) => setStatus('error', { error: syncErr(e) })));
    }
  }

  async function signIn() {
    if (!auth) return;
    const provider = new fb.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await fb.signInWithPopup(auth, provider);
    } catch (e) {
      // Home-screen apps can block popups; fall back to a full-page redirect.
      if (e && /popup-blocked|operation-not-supported|popup-closed-by-browser/.test(e.code || '')) {
        sessionStorage.setItem(SYNC_REDIRECT, '1');
        await fb.signInWithRedirect(auth, provider);
      } else if (!(e && e.code === 'auth/popup-closed-by-user')) toast(syncErr(e));
    }
  }

  async function signOut() {
    if (!auth) return;
    await fb.signOut(auth);
    known = {};
    saveKnown();
  }

  window.addEventListener('online', () => { if (uid) push(); });
  window.addEventListener('offline', () => { if (uid) setStatus('offline'); });

  // firebase.js loads after the app has drawn; start once it is there.
  if (!boot()) {
    const s = document.querySelector('script[data-firebase]');
    if (!s) { setStatus('unavailable'); }
    else s.addEventListener('load', () => { if (!fb) boot(); });
  }

  return {
    get status() { return { ...ui }; },
    changed() { if (!uid) return; clearTimeout(timer); timer = setTimeout(push, SYNC_DEBOUNCE_MS); },
    signIn, signOut,
  };
}

function syncErr(e) {
  const code = (e && e.code) || '';
  if (/permission-denied/.test(code)) return 'This Google account is not allowed to sync';
  if (/unavailable|network/.test(code)) return 'Offline. Will sync when back online';
  if (/unauthorized-domain/.test(code)) return 'This site is not an authorized domain in Firebase';
  return (e && e.message) || 'Sync failed';
}
