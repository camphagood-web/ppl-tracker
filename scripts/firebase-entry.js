// Bundled by scripts/build.mjs (esbuild) into site/firebase.js, a classic script that sets
// window.__pplFirebase. Only the hosted site loads it; the single-file build never does, so it stays
// offline and local-only. src/sync.js uses whatever this exposes. No Analytics is imported.
import { initializeApp } from 'firebase/app';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut,
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentSingleTabManager,
  collection, doc, getDocs, onSnapshot, writeBatch, deleteDoc,
} from 'firebase/firestore';

window.__pplFirebase = {
  initializeApp,
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut,
  initializeFirestore, persistentLocalCache, persistentSingleTabManager,
  collection, doc, getDocs, onSnapshot, writeBatch, deleteDoc,
};
