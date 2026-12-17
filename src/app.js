// PPL Tracker UI. Local-first: everything lives in localStorage; no network calls.
import { ROUTINES, SPLITS, exerciseList, repsLabel } from './exercises.js';
import { WATCH_VAULT } from './vault.js';
import { openJSON, vaultId } from './crypto.js';
import { nyToday, isISODate, splitForDate, defaultRoutine, isWeekday, formatLong, formatShort } from './schedule.js';
import {
  loadState, saveState, getSets, getWeight, setWeight, setSet, progress, findSession, completeSession,
  stats, buildSummary, makeBackup, parseBackup, mergeState, getDay, setCount, emptyState,
  undoBegin, undoCommit, undoApply,
} from './store.js';
import { mountVolume } from './volume-ui.js';

export function startApp() {
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nowISO = () => new Date().toISOString();

  // ---------- storage ----------
  let storage = null;
  try { storage = window.localStorage; storage.setItem('ppl.probe', '1'); storage.removeItem('ppl.probe'); } catch { storage = null; }
  const mem = new Map();
  const store = storage || { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  let state = loadState(store);
  const persist = () => { if (!saveState(store, state)) toast('Could not save on this device'); };
  if (navigator.storage && navigator.storage.persist && /^https?:$/.test(location.protocol)) navigator.storage.persist().catch(() => {});

  // ---------- view state ----------
  const params = new URLSearchParams(location.search);
  const dateOverride = isISODate(params.get('date')) ? params.get('date') : null;
  let today = dateOverride || nyToday();
  const view = { routine: 'gym', split: 'Push', open: new Map() }; // open: exId -> bool (manual expand/collapse)

  function routineFor(date) {
    const o = state.settings.routineOverride;
    return o && o.date === date && ROUTINES[o.routine] ? o.routine : defaultRoutine(date);
  }
  function resetView() {
    view.routine = routineFor(today);
    view.split = splitForDate(today);
    view.open = new Map();
  }
  resetView();

  // ---------- haptics ----------
  const canVibrate = typeof navigator.vibrate === 'function';
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function iosTick() {
    // iOS 18+ Safari plays a system haptic when a <input switch> is toggled via its label.
    try {
      const label = document.createElement('label');
      label.ariaHidden = 'true';
      label.style.display = 'none';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('switch', '');
      label.appendChild(input);
      document.head.appendChild(label);
      label.click();
      label.remove();
    } catch { /* no haptics */ }
  }
  function haptic(pattern = 10) {
    if (canVibrate) { try { navigator.vibrate(pattern); } catch {} return; }
    if (isIOS) {
      const n = Array.isArray(pattern) ? Math.ceil(pattern.length / 2) : 1;
      for (let i = 0; i < n; i++) setTimeout(iosTick, i * 140);
    }
  }
  // Make :active work on iOS Safari.
  document.addEventListener('touchstart', () => {}, { passive: true });

  // ---------- helpers ----------
  const list = () => exerciseList(view.routine, view.split);
  const exById = (id) => list().find((e) => e.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtClock = (sec) => `${Math.floor(sec / 60)}:${String(Math.max(0, sec % 60)).padStart(2, '0')}`;
  const scrollBehavior = () => (reduceMotion.matches ? 'auto' : 'smooth');
  function retrigger(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  let toastTimer;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function isExDone(ex) { return getSets(state, today, view.routine, view.split, ex).every(Boolean); }

  // The next set to log: first unchecked set of the first unfinished exercise.
  function nextTarget() {
    for (const ex of list()) {
      const sets = getSets(state, today, view.routine, view.split, ex);
      const i = sets.indexOf(false);
      if (i !== -1) return { ex, i, total: sets.length };
    }
    return null;
  }

  // ---------- rendering ----------
  function renderHeader() {
    const sched = splitForDate(today);
    const weekend = !isWeekday(today);
    $('dateLabel').textContent = formatLong(today) + (dateOverride ? ' · test date' : '');
    $('title').textContent = view.split;
    $('titleSub').textContent = ROUTINES[view.routine].name;
    const note = $('dayNote');
    if (weekend) { note.hidden = false; note.textContent = `Rest day. Next up: ${sched} on Monday. Any split can be opened.`; }
    else note.hidden = true;

    const seg = $('routineSeg');
    seg.dataset.active = view.routine;
    seg.querySelectorAll('[data-routine]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.routine === view.routine)));

    const tabs = $('splitTabs');
    tabs.querySelectorAll('[data-split]').forEach((b) => {
      b.setAttribute('aria-selected', String(b.dataset.split === view.split));
      b.querySelector('.tab-tag').textContent = b.dataset.split === sched ? (weekend ? 'Next' : 'Today') : '';
    });
    tabs.querySelector('.tab-ink').style.transform = `translateX(${SPLITS.indexOf(view.split) * 100}%)`;
    renderStats(false);
  }

  let lastStats = { count: -1, streak: -1 };
  function renderStats(animate = true) {
    const s = stats(state, today);
    const sv = $('statSessions'), st = $('statStreak');
    sv.textContent = s.count;
    st.textContent = s.streak;
    if (animate && s.count !== lastStats.count) retrigger(sv, 'bump');
    if (animate && s.streak !== lastStats.streak) retrigger(st, 'bump');
    lastStats = s;
    renderElapsed();
  }

  function renderElapsed() {
    const session = findSession(state, today, view.routine, view.split);
    const day = getDay(state, today, view.routine, view.split);
    let txt = '–';
    if (session) txt = `${session.durationMin}m`;
    else if (day && day.startedAt) txt = fmtClock(Math.max(0, Math.floor((Date.now() - Date.parse(day.startedAt)) / 1000)));
    $('statTime').textContent = txt;
  }

  const CHECK_SVG = '<svg class="pill-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  const BADGE_SVG = '<svg viewBox="0 0 26 26" aria-hidden="true"><circle class="ring-c" cx="13" cy="13" r="12"/><path class="tick" d="M7.5 13.5l3.6 3.6 7.4-7.6"/></svg>';

  function cardHTML(ex, idx) {
    const sets = getSets(state, today, view.routine, view.split, ex);
    const w = getWeight(state, today, view.routine, view.split, ex);
    const meta = ex.type === 'weight' ? `${repsLabel(ex)} · ${w} lb` : ex.type === 'bw' ? `${repsLabel(ex)} · BW` : repsLabel(ex);
    let controls = '';
    if (ex.type === 'weight') {
      controls = `<div class="stepper">
        <button class="step press" type="button" data-act="minus" aria-label="Decrease ${esc(ex.name)} weight by 5 pounds">−5</button>
        <label class="weight"><input type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${w}" aria-label="${esc(ex.name)} weight in pounds" data-act="weight"><span>lb</span></label>
        <button class="step press" type="button" data-act="plus" aria-label="Increase ${esc(ex.name)} weight by 5 pounds">+5</button>
      </div>`;
    }
    const pills = ex.type === 'timed'
      ? `<button class="pill wide press" type="button" data-act="set" data-i="0" aria-pressed="${sets[0]}" aria-label="${esc(ex.name)} done">${CHECK_SVG}<span class="pill-n">${sets[0] ? 'Done' : 'Mark done'}</span></button>`
      : sets.map((on, i) => `<button class="pill press" type="button" data-act="set" data-i="${i}" aria-pressed="${on}" aria-label="${esc(ex.name)} set ${i + 1} of ${sets.length}"><span class="pill-n">${i + 1}</span>${CHECK_SVG}</button>`).join('');
    return `<article class="card" data-ex="${ex.id}">
      <button class="card-head" type="button" data-act="toggle" aria-expanded="true">
        <span class="card-idx">${String(idx + 1).padStart(2, '0')}</span>
        <span class="card-title"><span class="card-name">${esc(ex.name)}</span><span class="card-meta">${esc(meta)}</span></span>
        <span class="card-now">NOW</span>
        <span class="card-badge">${BADGE_SVG}</span>
      </button>
      <div class="card-body"><div class="card-inner"><div class="card-content">${controls}<div class="sets">${pills}</div></div></div></div>
    </article>`;
  }

  function renderList() {
    $('list').innerHTML = list().map(cardHTML).join('');
    syncCards();
    renderProgress();
    renderWatch();
  }

  // Updates classes (current / done / collapsed / next) on every card without rebuilding DOM.
  function syncCards() {
    const target = nextTarget();
    document.querySelectorAll('.card').forEach((card) => {
      const ex = exById(card.dataset.ex);
      const done = isExDone(ex);
      const current = !!target && target.ex.id === ex.id;
      card.classList.toggle('is-done', done);
      card.classList.toggle('is-current', current);
      const manual = view.open.get(ex.id);
      const open = manual === undefined ? !done : manual;
      card.classList.toggle('is-open', open);
      card.classList.toggle('is-collapsed', !open);
      card.querySelector('.card-head').setAttribute('aria-expanded', String(open));
      const sets = getSets(state, today, view.routine, view.split, ex);
      card.querySelectorAll('.pill').forEach((p) => {
        const i = Number(p.dataset.i);
        p.setAttribute('aria-pressed', String(sets[i]));
        p.classList.toggle('is-next', current && target.i === i);
        if (p.classList.contains('wide')) p.querySelector('.pill-n').textContent = sets[i] ? 'Done' : 'Mark done';
      });
      card.querySelector('.card-inner').inert = !open;
    });
    renderCTA(target);
  }

  function renderProgress() {
    const { done, total } = progress(state, today, view.routine, view.split);
    const pct = total ? Math.round((done / total) * 100) : 0;
    $('progLabel').textContent = `${done} / ${total} sets`;
    $('progPct').textContent = `${pct}%`;
    $('progFill').style.transform = `scaleX(${total ? done / total : 0})`;
    const session = findSession(state, today, view.routine, view.split);
    const banner = $('doneBanner');
    banner.hidden = !session;
    if (session) {
      $('doneTitle').textContent = `${view.split} complete`;
      $('doneMeta').textContent = `Session #${state.sessions.indexOf(session) + 1} · ${session.durationMin} min`;
    }
  }

  function renderCTA(target = nextTarget()) {
    const dock = $('dock'), cta = $('cta');
    const session = findSession(state, today, view.routine, view.split);
    if (target) {
      cta.classList.remove('alt');
      const w = getWeight(state, today, view.routine, view.split, target.ex);
      if (target.ex.type === 'timed') {
        $('ctaK').textContent = 'Mark done';
        $('ctaV').textContent = `${target.ex.name} · ${target.ex.detail}`;
      } else {
        $('ctaK').textContent = `Log set ${target.i + 1} / ${target.total}`;
        $('ctaV').textContent = `${target.ex.name} · ${w === null ? 'BW' : w + ' lb'}`;
      }
      dock.classList.remove('is-hidden');
    } else if (session) {
      cta.classList.add('alt');
      $('ctaK').textContent = 'Workout complete';
      $('ctaV').textContent = 'Share or export session';
      dock.classList.remove('is-hidden');
    } else {
      dock.classList.add('is-hidden');
    }
    renderBack();
  }

  function renderWatch() {
    const rows = (unlock ? [...unlock.watch] : []).sort((a, b) => (a.date < b.date ? 1 : -1));
    $('watchCount').textContent = rows.length;
    $('watchList').innerHTML = rows.map((w) =>
      `<li><span class="w-date">${formatShort(w.date)}</span><span class="w-split">${w.split}</span><span class="w-num">${w.durationMin} min</span><span class="w-num">${w.kcal} kcal</span></li>`).join('');
  }

  function renderAll() { renderHeader(); renderList(); }

  function updateCardMeta(ex) {
    const card = document.querySelector(`.card[data-ex="${ex.id}"]`);
    if (!card) return;
    const w = getWeight(state, today, view.routine, view.split, ex);
    card.querySelector('.card-meta').textContent = `${repsLabel(ex)} · ${w} lb`;
    const input = card.querySelector('input[data-act="weight"]');
    if (input && document.activeElement !== input) input.value = w;
  }

  // ---------- actions ----------
  function toggleSet(ex, i, fromCTA = false) {
    const before = getSets(state, today, view.routine, view.split, ex);
    const value = !before[i];
    const prevTarget = nextTarget();
    setSet(state, today, view.routine, view.split, ex, i, value, nowISO());
    persist();
    const card = document.querySelector(`.card[data-ex="${ex.id}"]`);
    const pill = card && card.querySelector(`.pill[data-i="${i}"]`);
    if (value && pill) retrigger(pill, 'pop');
    haptic(value ? 12 : 6);
    const exDoneNow = isExDone(ex);
    syncCards();
    renderProgress();
    renderElapsed();

    if (!value) return;
    const { done, total } = progress(state, today, view.routine, view.split);
    if (done === total) {
      stopRest(true);
      const { session, isNew } = completeSession(state, today, view.routine, view.split, nowISO());
      persist();
      renderProgress();
      renderCTA();
      renderStats(true);
      clearTimeout(completeTimer);
      if (isNew) completeTimer = setTimeout(() => { if (findSession(state, today, view.routine, view.split) === session) showComplete(session); }, reduceMotion.matches ? 0 : 450);
      return;
    }
    if (ex.type !== 'timed') startRest();
    // Move focus to the next set; when an exercise finishes, glide to the next one.
    const target = nextTarget();
    if (!target) return;
    const nextCard = document.querySelector(`.card[data-ex="${target.ex.id}"]`);
    const nextPill = nextCard && nextCard.querySelector(`.pill[data-i="${target.i}"]`);
    if (nextPill && (fromCTA || document.activeElement === pill)) nextPill.focus({ preventScroll: true });
    if (nextCard && (exDoneNow || (prevTarget && prevTarget.ex.id !== target.ex.id))) {
      setTimeout(() => scrollCardIntoView(nextCard), reduceMotion.matches ? 0 : 280);
    }
  }

  function scrollCardIntoView(card) {
    const r = card.getBoundingClientRect();
    const stickyBottom = $('sticky').getBoundingClientRect().bottom;
    const dockTop = $('dock').getBoundingClientRect().top;
    if (r.top < stickyBottom + 8 || r.bottom > dockTop - 8) {
      window.scrollTo({ top: window.scrollY + r.top - stickyBottom - 12, behavior: scrollBehavior() });
    }
  }

  function changeWeight(ex, delta, absolute) {
    const cur = getWeight(state, today, view.routine, view.split, ex);
    const next = absolute !== undefined ? absolute : cur + delta;
    if (!Number.isFinite(next)) return;
    const w = setWeight(state, today, view.routine, view.split, ex, next, nowISO());
    persist();
    updateCardMeta(ex);
    const card = document.querySelector(`.card[data-ex="${ex.id}"]`);
    if (card && absolute === undefined) retrigger(card.querySelector('.weight'), 'bump');
    renderCTA();
    return w;
  }

  // ---------- rest timer ----------
  const rest = { endsAt: 0, total: 0, timer: 0, hideTimer: 0 };
  function startRest(seconds = state.settings.restSec || 90) {
    clearTimeout(rest.hideTimer);
    rest.total = seconds * 1000;
    rest.endsAt = Date.now() + rest.total;
    const el = $('rest');
    el.hidden = false;
    el.classList.remove('is-go');
    retrigger(el, 'rest');
    clearInterval(rest.timer);
    rest.timer = setInterval(tickRest, 200);
    tickRest();
  }
  function tickRest() {
    if (!rest.endsAt) return;
    const left = rest.endsAt - Date.now();
    const target = nextTarget();
    const nextTxt = !target ? '' : target.ex.type === 'timed' ? `Next · ${target.ex.name}` : target.i > 0 ? `Next · set ${target.i + 1} of ${target.total}` : `Next · ${target.ex.name}`;
    if (left <= 0) {
      clearInterval(rest.timer);
      rest.endsAt = 0;
      $('restTime').textContent = '0:00';
      $('restLabel').textContent = target ? `Go · ${target.ex.type === 'timed' ? target.ex.name : `set ${target.i + 1}, ${target.ex.name}`}` : 'Go';
      $('restFill').style.transform = 'scaleX(0)';
      const el = $('rest');
      el.classList.add('is-go');
      haptic([90, 70, 90]);
      rest.hideTimer = setTimeout(() => { el.hidden = true; el.classList.remove('is-go'); }, 5000);
      return;
    }
    $('restTime').textContent = fmtClock(Math.ceil(left / 1000));
    $('restLabel').textContent = nextTxt || 'Rest';
    $('restFill').style.transform = `scaleX(${Math.max(0, left / rest.total)})`;
  }
  function stopRest(silent) {
    clearInterval(rest.timer);
    clearTimeout(rest.hideTimer);
    rest.endsAt = 0;
    $('rest').hidden = true;
    if (!silent) haptic(6);
  }
  $('restSkip').addEventListener('click', () => stopRest(false));
  $('restAdd').addEventListener('click', () => {
    haptic(8);
    if (!rest.endsAt) { startRest(30); return; }
    rest.endsAt += 30000;
    rest.total += 30000;
    tickRest();
  });

  // ---------- completion ----------
  let lastFocus = null;
  let completeTimer = 0;
  function showComplete(session) {
    const s = stats(state, today);
    $('cTitle').textContent = `${session.split} complete`;
    $('cSession').textContent = `#${state.sessions.indexOf(session) + 1}`;
    $('cStreak').textContent = s.streak;
    $('cTime').textContent = session.durationMin;
    $('cSets').textContent = session.exercises.reduce((a, e) => a + e.setsDone, 0);
    const o = $('complete');
    lastFocus = document.activeElement;
    o.hidden = false;
    // re-run entrance animations
    o.querySelectorAll('.c-arc, .c-check, .c-burst, .c-burst i, .c-eyebrow, .c-title, .c-stats, .share-row, .c-done').forEach((el) => {
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    });
    haptic([20, 60, 20, 60, 40]);
    setTimeout(() => $('cDone').focus({ preventScroll: true }), 50);
  }
  function hideComplete() {
    $('complete').hidden = true;
    haptic(6);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $('cDone').addEventListener('click', hideComplete);

  // ---------- share / export ----------
  const summaryText = () => buildSummary(state, today, view.routine, view.split, nowISO());
  const subject = () => `PPL session ${today} ${view.split}`;

  async function copyText(text) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
    }
    return ok;
  }

  async function doShare(kind) {
    const text = summaryText();
    if (kind === 'share') {
      if (navigator.share) {
        try { await navigator.share({ title: subject(), text }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
      }
      toast((await copyText(text)) ? 'Sharing not available here. Summary copied.' : 'Sharing not available here.');
    } else if (kind === 'copy') {
      haptic(10);
      toast((await copyText(text)) ? 'Summary copied' : 'Copy failed. Try Share.');
    } else if (kind === 'email') {
      const a = document.createElement('a');
      a.href = `mailto:?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(text)}`;
      document.body.appendChild(a); a.click(); a.remove();
    }
  }
  document.querySelectorAll('[data-share]').forEach((b) => b.addEventListener('click', () => doShare(b.dataset.share)));

  async function exportBackup() {
    const json = JSON.stringify(makeBackup(state, nowISO()), null, 2);
    const name = `ppl-backup-${today}.json`;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    try {
      const file = new File([json], name, { type: 'application/json' });
      if (coarse && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
        return;
      }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast(`Exported ${name}`);
  }

  async function importBackup(file) {
    try {
      const incoming = parseBackup(await file.text());
      const n = incoming.sessions.length;
      if (!window.confirm(`Import this backup (${n} session${n === 1 ? '' : 's'})? It merges with this device; the latest change wins.`)) return;
      const { state: merged, added } = mergeState(state, incoming);
      state = merged;
      undoStacks.clear();
      persist();
      resetView();
      renderAll();
      toast(`Imported. ${added} new session${added === 1 ? '' : 's'}.`);
    } catch (e) {
      toast(e.message || 'Import failed');
    }
  }

  // ---------- menu sheet ----------
  function openMenu() {
    const m = $('menu');
    m.classList.remove('closing');
    m.hidden = false;
    m.querySelectorAll('[data-rest]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.rest) === state.settings.restSec)));
    haptic(8);
  }
  function closeMenu() {
    const m = $('menu');
    if (m.hidden) return;
    if (reduceMotion.matches) { m.hidden = true; return; }
    m.classList.add('closing');
    setTimeout(() => { m.hidden = true; m.classList.remove('closing'); }, 240);
  }
  $('menuBtn').addEventListener('click', openMenu);
  $('menu').addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeMenu();
    else if (e.target.closest('[data-share]')) setTimeout(closeMenu, 50);
  });
  $('restOpts').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rest]');
    if (!b) return;
    state.settings.restSec = Number(b.dataset.rest);
    persist();
    haptic(8);
    $('restOpts').querySelectorAll('[data-rest]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  $('exportBtn').addEventListener('click', () => { closeMenu(); exportBackup(); });
  $('importBtn').addEventListener('click', () => { $('importFile').value = ''; $('importFile').click(); });
  $('importFile').addEventListener('change', (e) => { closeMenu(); const f = e.target.files && e.target.files[0]; if (f) importBackup(f); });
  $('resetBtn').addEventListener('click', () => {
    if (!window.confirm(`Clear today's checked sets for ${view.split}? Logged sessions stay.`)) return;
    const day = getDay(state, today, view.routine, view.split);
    if (day) { for (const id of Object.keys(day.ex)) day.ex[id].sets = []; day.startedAt = null; }
    undoStacks.delete(undoCtx());
    persist();
    closeMenu();
    stopRest(true);
    view.open = new Map();
    renderList();
    renderElapsed();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('menu').hidden) closeMenu();
    else if (!$('complete').hidden) hideComplete();
  });

  // ---------- events ----------
  $('routineSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-routine]');
    if (!b || b.dataset.routine === view.routine) return;
    haptic(8);
    view.routine = b.dataset.routine;
    state.settings.routineOverride = { date: today, routine: view.routine };
    persist();
    view.open = new Map();
    stopRest(true);
    renderAll();
  });

  $('splitTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-split]');
    if (!b || b.dataset.split === view.split) return;
    haptic(8);
    view.split = b.dataset.split;
    view.open = new Map();
    stopRest(true);
    renderAll();
  });

  // ---------- red button: hold to confirm ----------
  // The button only acts after a ~1 s press-and-hold (touch, mouse, or Space/Enter held down).
  // A crimson fill sweeps across while held; letting go early springs it back and shows a hint.
  const HOLD_MS = 1000;
  const cta = $('cta'), ctaFill = $('ctaFill');
  const holdCta = { active: false, src: null, pointerId: null, t0: 0, anim: null, timer: 0, done: false, token: 0, hintTimer: 0 };
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  function fillScale() {
    const m = getComputedStyle(ctaFill).transform;
    const v = m && m !== 'none' ? m.match(/^matrix\(([^,]+)/) : null;
    return v ? Math.max(0, Math.min(1, parseFloat(v[1]))) : 0;
  }
  function showHint(text = 'Hold to confirm') {
    const h = $('ctaHint');
    h.textContent = text;
    void h.offsetWidth;
    h.classList.add('show');
    clearTimeout(holdCta.hintTimer);
    holdCta.hintTimer = setTimeout(() => { h.classList.remove('show'); setTimeout(() => { if (!h.classList.contains('show')) h.textContent = ''; }, 250); }, 1500);
  }
  function hideHint() { clearTimeout(holdCta.hintTimer); $('ctaHint').classList.remove('show'); }

  function holdStart(src, pointerId = null) {
    if (holdCta.active || $('dock').classList.contains('is-hidden')) return;
    holdCta.active = true; holdCta.src = src; holdCta.pointerId = pointerId; holdCta.done = false;
    holdCta.t0 = performance.now();
    const token = ++holdCta.token;
    if (holdCta.anim) holdCta.anim.cancel();
    cta.classList.remove('confirmed');
    cta.classList.add('holding');
    hideHint();
    holdCta.anim = ctaFill.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1 }],
      { duration: HOLD_MS, easing: 'cubic-bezier(0.35, 0.1, 0.6, 1)', fill: 'forwards' });
    const fire = () => { if (holdCta.token === token && holdCta.active && !holdCta.done) holdComplete(); };
    holdCta.anim.finished.then(fire, () => {});
    holdCta.timer = setTimeout(fire, HOLD_MS + 30); // backup if the animation clock is throttled
  }

  function holdComplete() {
    holdCta.done = true;
    clearTimeout(holdCta.timer);
    haptic(isIOS ? [10, 60, 10] : 35); // firm: one strong buzz (Android) / a double tick (iOS)
    retrigger(cta, 'confirmed');
    ctaConfirm();
    const token = holdCta.token;
    setTimeout(() => {
      if (holdCta.token !== token) return;
      const fade = ctaFill.animate([{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 0 }], { duration: reduceMotion.matches ? 1 : 260, easing: 'ease-out', fill: 'forwards' });
      fade.finished.then(() => {
        if (holdCta.token !== token) return;
        if (holdCta.anim) holdCta.anim.cancel();
        fade.cancel();
        cta.classList.remove('holding', 'confirmed');
      }, () => {});
    }, reduceMotion.matches ? 250 : 520);
  }

  // Ends a press. Before the fill completes: spring back, no action, show the hint.
  function holdRelease() {
    if (!holdCta.active) return;
    holdCta.active = false;
    clearTimeout(holdCta.timer);
    if (holdCta.done) return;
    holdCta.token++;
    const from = fillScale();
    if (holdCta.anim) holdCta.anim.cancel();
    const token = holdCta.token;
    holdCta.anim = ctaFill.animate([{ transform: `scaleX(${from})` }, { transform: 'scaleX(0)' }],
      { duration: reduceMotion.matches ? 1 : 520, easing: cssVar('--spring-soft') || 'ease-out', fill: 'forwards' });
    holdCta.anim.finished.then(() => { if (holdCta.token === token) cta.classList.remove('holding'); }, () => {});
    showHint();
  }

  function ctaConfirm() {
    const t = nextTarget();
    if (t) {
      const begin = undoBegin(state, today, view.routine, view.split, t.ex.id, t.i);
      toggleSet(t.ex, t.i, true);
      pushUndo(undoCommit(state, begin));
    } else {
      const s = findSession(state, today, view.routine, view.split);
      if (s) showComplete(s); // opens the share screen; nothing to undo (Done closes it)
    }
  }

  cta.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try { cta.setPointerCapture(e.pointerId); } catch {}
    holdStart('pointer', e.pointerId);
  });
  const endPointer = (e) => { if (holdCta.src === 'pointer' && e.pointerId === holdCta.pointerId) holdRelease(); };
  cta.addEventListener('pointerup', endPointer);
  cta.addEventListener('pointercancel', endPointer);
  cta.addEventListener('lostpointercapture', endPointer);
  cta.addEventListener('pointermove', (e) => {
    if (!holdCta.active || holdCta.src !== 'pointer' || e.pointerId !== holdCta.pointerId) return;
    const r = cta.getBoundingClientRect(), slop = 24;
    if (e.clientX < r.left - slop || e.clientX > r.right + slop || e.clientY < r.top - slop || e.clientY > r.bottom + slop) holdRelease();
  });
  cta.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) holdStart('key');
  });
  cta.addEventListener('keyup', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (holdCta.src === 'key') holdRelease();
  });
  cta.addEventListener('blur', () => { if (holdCta.src === 'key') holdRelease(); });
  cta.addEventListener('click', (e) => e.preventDefault()); // a plain click never acts
  cta.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('blur', holdRelease);

  // ---------- Back: undo the last confirm ----------
  const undoStacks = new Map(); // 'date|routine|split' -> [undo entries], newest last
  const undoCtx = () => `${today}|${view.routine}|${view.split}`;
  function pushUndo(u) {
    const k = undoCtx();
    const st = undoStacks.get(k) || [];
    st.push(u);
    if (st.length > 50) st.shift();
    undoStacks.set(k, st);
    renderBack();
  }
  function renderBack() {
    const st = undoStacks.get(undoCtx());
    const b = $('backBtn');
    const show = !!(st && st.length);
    if (b.hidden === show) b.hidden = !show;
  }
  function goBack() {
    const st = undoStacks.get(undoCtx());
    const u = st && st.pop();
    if (!u) { renderBack(); return; }
    clearTimeout(completeTimer);
    const ok = undoApply(state, u);
    persist();
    stopRest(true);
    if (!$('complete').hidden) hideCompleteSilently();
    const ex = exById(u.exId);
    syncCards();
    renderProgress();
    renderStats(true);
    renderElapsed();
    if (vol) vol.refresh();
    haptic(10);
    if (!ok || !ex) { toast('Nothing to undo there'); return; }
    toast(ex.type === 'timed' ? `Back: ${ex.name} not done` : `Back: set ${u.index + 1} of ${setCount(ex)} · ${ex.name}`);
    const card = document.querySelector(`.card[data-ex="${ex.id}"]`);
    if (card) setTimeout(() => scrollCardIntoView(card), reduceMotion.matches ? 0 : 120);
  }
  $('backBtn').addEventListener('click', goBack);
  $('doneBanner').addEventListener('click', () => {
    const s = findSession(state, today, view.routine, view.split);
    if (s) showComplete(s);
  });

  // weight stepper: tap = 5 lb, press and hold = repeat
  const hold = { timer: 0, interval: 0, repeated: false };
  function clearHold() { clearTimeout(hold.timer); clearInterval(hold.interval); }
  const list$ = $('list');
  list$.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-act="minus"],[data-act="plus"]');
    if (!b) return;
    const ex = exById(b.closest('.card').dataset.ex);
    const d = b.dataset.act === 'plus' ? 5 : -5;
    hold.repeated = false;
    clearHold();
    hold.timer = setTimeout(() => {
      hold.interval = setInterval(() => { hold.repeated = true; changeWeight(ex, d); haptic(4); }, 110);
    }, 450);
  });
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, clearHold));
  list$.addEventListener('pointerout', (e) => { if (e.target.closest('[data-act="minus"],[data-act="plus"]')) clearHold(); });
  list$.addEventListener('contextmenu', (e) => { if (e.target.closest('button')) e.preventDefault(); });

  list$.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const card = el.closest('.card');
    const ex = exById(card.dataset.ex);
    const act = el.dataset.act;
    if (act === 'set') toggleSet(ex, Number(el.dataset.i));
    else if (act === 'plus' || act === 'minus') {
      if (hold.repeated) { hold.repeated = false; return; }
      changeWeight(ex, act === 'plus' ? 5 : -5);
      haptic(8);
    } else if (act === 'toggle') {
      const open = card.classList.contains('is-open');
      view.open.set(ex.id, !open);
      haptic(6);
      syncCards();
    }
  });

  list$.addEventListener('focusin', (e) => { if (e.target.matches('input[data-act="weight"]')) setTimeout(() => e.target.select(), 0); });
  list$.addEventListener('keydown', (e) => { if (e.target.matches('input[data-act="weight"]') && e.key === 'Enter') e.target.blur(); });
  list$.addEventListener('change', (e) => {
    if (!e.target.matches('input[data-act="weight"]')) return;
    const ex = exById(e.target.closest('.card').dataset.ex);
    const v = parseFloat(String(e.target.value).replace(',', '.'));
    if (Number.isFinite(v)) changeWeight(ex, 0, v);
    e.target.value = getWeight(state, today, view.routine, view.split, ex);
  });

  // keep the elapsed clock and rest timer honest after the phone sleeps; roll over at midnight
  setInterval(renderElapsed, 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (!dateOverride && nyToday() !== today) { today = nyToday(); undoStacks.clear(); resetView(); stopRest(true); renderAll(); return; }
    if (document.visibilityState !== 'visible') holdRelease();
    tickRest();
    renderElapsed();
  });

  // optional service worker (served site only; the single-file build never registers one)
  if (document.documentElement.dataset.sw === '1' && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }


  // ---------- lock screen ----------
  // The password decrypts the Apple Watch history (PBKDF2-SHA256 + AES-256-GCM, all on-device).
  // "Keep unlocked" stores the decrypted history in localStorage so the app opens instantly offline.
  const UNLOCK_KEY = 'ppl.unlock';
  const VAULT_ID = vaultId(WATCH_VAULT);
  function readUnlock() {
    try {
      const u = JSON.parse(store.getItem(UNLOCK_KEY) || 'null');
      return u && u.vault === VAULT_ID && Array.isArray(u.watch) ? u : null;
    } catch { return null; }
  }
  let unlock = readUnlock();
  function applyLock() {
    document.documentElement.classList.toggle('locked', !unlock);
    $('lock').hidden = !!unlock;
    if (!unlock) { $('watchList').innerHTML = ''; $('watchCount').textContent = ''; $('watchDrawer').open = false; }
  }
  $('lockForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pass = $('lockPass'), btn = $('lockSubmit'), err = $('lockError'), form = $('lockForm');
    if (!pass.value) { pass.focus(); return; }
    btn.disabled = true;
    btn.classList.add('busy');
    btn.querySelector('span').textContent = 'Unlocking…';
    err.hidden = true;
    form.classList.remove('shake');
    try {
      const watch = await openJSON(pass.value, WATCH_VAULT);
      unlock = { vault: VAULT_ID, watch, at: nowISO() };
      if ($('lockKeep').checked) store.setItem(UNLOCK_KEY, JSON.stringify(unlock));
      else store.removeItem(UNLOCK_KEY);
      haptic([12, 50, 18]);
      // Same-document "navigation" after a successful login helps password managers offer to save.
      try { history.replaceState({ unlocked: true }, '', location.href); } catch {}
      pass.value = '';
      pass.blur();
      applyLock();
      renderAll();
      window.scrollTo(0, 0);
    } catch (ex) {
      err.textContent = ex && ex.message === 'NO_CRYPTO'
        ? 'This browser blocks encryption on this page. Open the HTTPS link instead.'
        : 'Wrong password. Try again.';
      err.hidden = false;
      pass.setAttribute('aria-invalid', 'true');
      retrigger(form, 'shake');
      haptic([40, 40, 40]);
      pass.select();
    } finally {
      btn.disabled = false;
      btn.classList.remove('busy');
      btn.querySelector('span').textContent = 'Unlock';
    }
  });
  $('lockPass').addEventListener('input', () => { $('lockPass').removeAttribute('aria-invalid'); $('lockError').hidden = true; });
  $('lockBtn').addEventListener('click', () => {
    store.removeItem(UNLOCK_KEY);
    unlock = null;
    closeMenu();
    stopRest(true);
    hideCompleteSilently();
    applyLock();
    window.scrollTo(0, 0);
    haptic(10);
  });
  function hideCompleteSilently() { $('complete').hidden = true; }
  applyLock();

  if (!storage) setTimeout(() => toast('Storage is blocked here. Data will not be saved.'), 600);
  let vol = null;
  renderAll();
  vol = mountVolume({ getState: () => state, getToday: () => today, getRoutine: () => view.routine, haptic, reduceMotion });

  // test hook (read-only snapshot)
  window.__ppl = { get locked() { return !unlock; }, get state() { return JSON.parse(JSON.stringify(state)); }, get today() { return today; }, get view() { return { routine: view.routine, split: view.split }; }, get undoDepth() { const st = undoStacks.get(undoCtx()); return st ? st.length : 0; }, HOLD_MS, emptyState, setCount };
}
