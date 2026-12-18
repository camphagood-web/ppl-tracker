// PPL Tracker UI. Local-first: everything lives in localStorage; no network calls.
import { ROUTINES, SPLITS, ROUTINE_IDS, DEFAULT_ROUTINE, exerciseList, repsLabel } from './exercises.js';
import { nyToday, isISODate, defaultRoutine, isTrainingDay, formatLong, formatShort, PILOT, pilotOn } from './schedule.js';
import {
  loadState, saveState, getSets, getWeight, setWeight, setSet, progress, findSession, completeSession,
  stats, buildSummary, makeBackup, parseBackup, mergeState, getDay, setCount, emptyState,
  undoBegin, undoCommit, undoApply, startDay, suggestedSplit, previousSetWeights,
} from './store.js';
import { mountVolume } from './volume-ui.js';
import { mountCalendar } from './calendar-ui.js';
import { mountSync } from './sync.js';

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
  let sync = null;
  const persist = () => { if (!saveState(store, state)) toast('Could not save on this device'); if (sync) sync.changed(); };
  if (navigator.storage && navigator.storage.persist && /^https?:$/.test(location.protocol)) navigator.storage.persist().catch(() => {});

  // ---------- view state ----------
  const params = new URLSearchParams(location.search);
  const dateOverride = isISODate(params.get('date')) ? params.get('date') : null;
  let today = dateOverride || nyToday();
  const view = { routine: DEFAULT_ROUTINE, split: 'Push', open: new Map() }; // open: exId -> bool (manual expand/collapse)

  function routineFor(date) {
    const o = state.settings.routineOverride;
    if (PILOT && o && o.routine === PILOT.id && !pilotOn(date)) return defaultRoutine(date); // pilot over
    return o && o.date === date && ROUTINES[o.routine] ? o.routine : defaultRoutine(date);
  }
  function resetView() {
    view.routine = routineFor(today);
    view.split = suggestedSplit(state, today); // next in the rotation; any split can still be opened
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
    const sched = suggestedSplit(state, today);
    const weekend = !isTrainingDay(today);
    // the mode lives in the menu now, so say it here when it isn't the default routine
    $('dateLabel').textContent = formatLong(today) + (view.routine !== DEFAULT_ROUTINE && ROUTINES[view.routine] ? ` · ${ROUTINES[view.routine].short}` : '') + (dateOverride ? ' · test date' : '');
    $('title').textContent = view.split;
    const note = $('dayNote');
    if (weekend) { note.hidden = false; note.textContent = `Rest day. Next up: ${sched}. Any split can be opened.`; }
    else note.hidden = true;

    // Mode (Gym / pilot) is offered only while there is a pilot that hasn't ended
    document.querySelector('#menu .sheet-mode').hidden = !pilotOn(today) || ROUTINE_IDS.length < 2;
    const seg = $('routineSeg');
    seg.dataset.pos = String(Math.max(0, ROUTINE_IDS.indexOf(view.routine)));
    seg.querySelectorAll('[data-routine]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.routine === view.routine)));

    renderTabs();
    renderStats(false);
  }

  // Split tabs: the selected one, and the Today (or Next, on a rest day) tag on the rotation's suggestion.
  function renderTabs() {
    const sched = suggestedSplit(state, today);
    const weekend = !isTrainingDay(today);
    const tabs = $('splitTabs');
    tabs.querySelectorAll('[data-split]').forEach((b) => {
      b.setAttribute('aria-selected', String(b.dataset.split === view.split));
      b.querySelector('.tab-tag').textContent = b.dataset.split === sched ? (weekend ? 'Next' : 'Today') : '';
    });
    tabs.querySelector('.tab-ink').style.transform = `translateX(${SPLITS.indexOf(view.split) * 100}%)`;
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

  const fmtClock = (sec) => `${Math.floor(sec / 60)}:${String(Math.max(0, sec % 60)).padStart(2, '0')}`;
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

  // Card subtitle: just the sets and reps (the weight is in the stepper, last time's weights under it).
  function weightMeta(ex) { return repsLabel(ex); }

  // Bottom-left of a weight card: each set's weight from the last time this split was done.
  function prevHTML(ex) {
    const prev = previousSetWeights(state, today, view.routine, view.split, ex);
    if (!prev || !prev.some((w) => w !== null)) return '';
    const txt = prev.map((w) => (w === null ? '–' : w)).join(' · ');
    return `<div class="sets-prev" aria-label="Last time: ${esc(prev.map((w, i) => `set ${i + 1} ${w === null ? 'skipped' : `${w} pounds`}`).join(', '))}">${esc(txt)}</div>`;
  }

  function cardHTML(ex) {
    const sets = getSets(state, today, view.routine, view.split, ex);
    const w = getWeight(state, today, view.routine, view.split, ex);
    const meta = weightMeta(ex);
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
        <span class="card-title"><span class="card-name">${esc(ex.name)}</span><span class="card-meta">${esc(meta)}</span></span>
        <span class="card-now">NOW</span>
        <span class="card-badge">${BADGE_SVG}</span>
      </button>
      <div class="card-body"><div class="card-inner"><div class="card-content">${controls}<div class="sets-row">${prevHTML(ex)}<div class="sets">${pills}</div></div></div></div></div>
    </article>`;
  }

  function renderList() {
    $('list').innerHTML = list().map(cardHTML).join('');
    syncCards();
    renderProgress();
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

  // Before the first hold of the day, the red button starts the workout clock instead of logging a set.
  function notStarted() {
    const day = getDay(state, today, view.routine, view.split);
    return !(day && day.startedAt) && !findSession(state, today, view.routine, view.split);
  }

  function renderCTA(target = nextTarget()) {
    const dock = $('dock'), cta = $('cta');
    const session = findSession(state, today, view.routine, view.split);
    if (target) {
      cta.classList.remove('alt');
      const w = getWeight(state, today, view.routine, view.split, target.ex);
      if (notStarted()) {
        $('ctaK').textContent = 'Start workout';
        $('ctaV').textContent = `${view.split} · first up ${target.ex.name}`;
      } else if (target.ex.type === 'timed') {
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

  function hideCompleteSilently() { $('complete').hidden = true; }
  function renderAll() { renderHeader(); renderList(); }

  function updateCardMeta(ex) {
    const card = document.querySelector(`.card[data-ex="${ex.id}"]`);
    if (!card) return;
    const w = getWeight(state, today, view.routine, view.split, ex);
    card.querySelector('.card-meta').textContent = weightMeta(ex);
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
    if (ex.type === 'weight') updateCardMeta(ex);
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
      const { session, isNew } = completeSession(state, today, view.routine, view.split, nowISO());
      persist();
      renderProgress();
      renderCTA();
      renderStats(true);
      renderTabs();
      clearTimeout(completeTimer);
      if (isNew) completeTimer = setTimeout(() => { if (findSession(state, today, view.routine, view.split) === session) showComplete(session); }, reduceMotion.matches ? 0 : 450);
      return;
    }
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
  // the same menu from the Volume and Calendar headers
  document.addEventListener('click', (e) => { if (e.target.closest('[data-menu]')) openMenu(); });
  $('menu').addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeMenu();
    else if (e.target.closest('[data-share]')) setTimeout(closeMenu, 50);
  });
  $('exportBtn').addEventListener('click', () => { closeMenu(); exportBackup(); });
  $('importBtn').addEventListener('click', () => { $('importFile').value = ''; $('importFile').click(); });
  $('importFile').addEventListener('change', (e) => { closeMenu(); const f = e.target.files && e.target.files[0]; if (f) importBackup(f); });
  $('resetBtn').addEventListener('click', () => {
    if (!window.confirm(`Clear today's checked sets for ${view.split}? Logged sessions stay.`)) return;
    const day = getDay(state, today, view.routine, view.split);
    if (day) { for (const id of Object.keys(day.ex)) { day.ex[id].sets = []; delete day.ex[id].setW; } day.startedAt = null; day.updatedAt = nowISO(); }
    undoStacks.delete(undoCtx());
    persist();
    closeMenu();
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
    renderAll();
    if (vol) vol.refresh();
    if (cal) cal.refresh();
    setTimeout(closeMenu, reduceMotion.matches ? 0 : 280); // let the switch slide, then show the app in that mode
  });

  $('splitTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-split]');
    if (!b || b.dataset.split === view.split) return;
    haptic(8);
    view.split = b.dataset.split;
    view.open = new Map();
    renderAll();
  });

  // ---------- red button: hold to confirm ----------
  // The button only acts after a 0.7 s press-and-hold (touch, mouse, or Space/Enter held down).
  // A crimson fill sweeps across while held; letting go early springs it back and shows a hint.
  const HOLD_MS = 700;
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
    showHint(notStarted() ? 'Hold to start' : undefined);
  }

  function ctaConfirm() {
    const t = nextTarget();
    if (t && notStarted()) {
      startDay(state, today, view.routine, view.split, nowISO());
      persist();
      renderElapsed();
      renderCTA();
      return;
    }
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
    if (state.days[u.key]) state.days[u.key].updatedAt = nowISO(); // so other devices take the undo too
    persist();
    if (!$('complete').hidden) hideCompleteSilently();
    const ex = exById(u.exId);
    if (ex && ex.type === 'weight') updateCardMeta(ex);
    syncCards();
    renderProgress();
    renderStats(true);
    renderTabs();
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

  // keep the elapsed clock honest after the phone sleeps; roll over at midnight
  setInterval(renderElapsed, 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (!dateOverride && nyToday() !== today) { today = nyToday(); undoStacks.clear(); resetView(); renderAll(); return; }
    renderElapsed();
  });

  // optional service worker (served site only; the single-file build never registers one)
  if (document.documentElement.dataset.sw === '1' && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }


  if (!storage) setTimeout(() => toast('Storage is blocked here. Data will not be saved.'), 600);
  // Routine switch labels come from workouts.md (default routine on the left).
  $('routineSeg').querySelectorAll('[data-routine]').forEach((b, i) => {
    const r = ROUTINES[ROUTINE_IDS[i]];
    if (r) { b.dataset.routine = r.id; b.textContent = r.name; }
  });

  let vol = null, cal = null;
  renderAll();
  vol = mountVolume({ getState: () => state, getToday: () => today, getRoutine: () => view.routine, haptic, reduceMotion });
  cal = mountCalendar({
    getState: () => state, getToday: () => today, getRoutine: () => view.routine, haptic,
    openWorkout: (split) => { view.split = split; view.open = new Map(); setView('workout'); renderAll(); },
  });

  // ---------- cloud sync (hosted site only; see src/sync.js) ----------
  function renderSync(st) {
    const box = $('syncGroup');
    if (!box) return;
    box.hidden = st.status === 'unavailable' || st.status === 'off';
    $('importBtn').hidden = !box.hidden; // with sync, the database is the backup
    const label = {
      'signed-out': ['Sign in with Google', 'Sync this phone and your other devices'],
      syncing: ['Syncing…', st.email],
      synced: ['Synced', st.email],
      offline: ['Offline', 'Saved here. Syncs when back online'],
      error: ['Sync problem', st.error],
    }[st.status] || ['Sync', ''];
    $('syncBtn').querySelector('span').textContent = label[0];
    $('syncBtn').querySelector('small').textContent = label[1];
    $('syncBtn').dataset.state = st.status;
    $('signOutBtn').hidden = st.status === 'signed-out';
  }
  sync = mountSync({
    getState: () => state,
    setState: (s) => { state = s; saveState(store, state); renderAll(); if (vol) vol.refresh(); if (cal) cal.refresh(); },
    storage: store, toast, onStatus: renderSync,
  });
  renderSync(sync.status);
  $('syncBtn').addEventListener('click', () => { if (sync.status.status === 'signed-out') { closeMenu(); sync.signIn(); } });
  $('signOutBtn').addEventListener('click', async () => {
    if (!window.confirm('Sign out of sync? Everything stays saved on this phone.')) return;
    closeMenu();
    await sync.signOut();
    toast('Signed out. Data stays on this phone.');
  });

  // ---------- views: Workout | Volume | Calendar ----------
  const VIEWS = ['workout', 'volume', 'calendar'];
  let currentView = 'workout';
  function setView(v, fromUser = true) {
    if (!VIEWS.includes(v)) return;
    const changed = v !== currentView;
    const dir = VIEWS.indexOf(v) > VIEWS.indexOf(currentView) ? 'next' : 'prev';
    currentView = v;
    document.body.dataset.view = v;
    const nav = $('viewNav');
    nav.dataset.active = v;
    nav.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === v)));
    $('volume').hidden = v !== 'volume';
    $('calendar').hidden = v !== 'calendar';
    if (vol) vol.show(v === 'volume');
    if (cal) cal.show(v === 'calendar');
    if (v === 'workout' && changed) renderAll();
    // the new view slides in from the side it lives on (Workout | Volume | Calendar), for taps and swipes alike
    if (changed && fromUser) {
      delete document.body.dataset.enter; void document.body.offsetWidth;
      document.body.dataset.enter = dir;
      haptic(8); window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
  $('viewNav').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });

  // Swipe between views anywhere in the open page: the page follows the finger and the tab marker slides
  // along; letting go past ~22% of the width (or with a quick flick) switches. Vertical scrolls, the Volume
  // cards' own swipe, text fields and open sheets are left alone.
  (function viewSwipe() {
    const app = $('app'), dock = $('dock'), ink = document.querySelector('#viewNav .views-ink');
    // the red-button dock moves with the Workout page (left alone while it's tucked away)
    const movers = () => (currentView === 'workout' && !dock.classList.contains('is-hidden') ? [app, dock] : [app]);
    const place = (x, tr) => movers().forEach((el) => { el.style.transition = tr; el.style.transform = x ? `translateX(${x}px)` : ''; });
    const SKIP = '#volCards, #calGrid, input, textarea, select, .sheet-wrap, .overlay';
    let g = null;
    const reset = (animate) => {
      place(0, animate && !reduceMotion.matches ? 'transform 0.32s cubic-bezier(0.2, 0.8, 0.2, 1)' : '');
      ink.style.transform = ''; ink.style.transition = '';
      setTimeout(() => { app.style.transition = ''; dock.style.transition = ''; }, 340);
    };
    app.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !e.isPrimary || e.target.closest(SKIP)) return;
      if (e.clientX < 16 || e.clientX > window.innerWidth - 16) return; // leave the screen edges to iOS
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, mode: null };
    });
    app.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.mode) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.4) { g.mode = 'x'; try { app.setPointerCapture(e.pointerId); } catch {} }
        else if (Math.abs(dy) > 10) { g = null; return; }
        else return;
      }
      const i = VIEWS.indexOf(currentView), target = VIEWS[i + (dx < 0 ? 1 : -1)];
      g.dx = dx; g.target = target;
      const w = window.innerWidth, shown = target ? dx * 0.6 : dx * 0.18; // rubber-band past the ends
      place(shown, 'none');
      ink.style.transition = 'none';
      ink.style.transform = `translateX(${(i - (target ? dx / w : dx / w / 4)) * 100}%)`;
    });
    const end = (e) => {
      if (!g || e.pointerId !== g.id) return;
      const done = g; g = null;
      if (done.mode !== 'x') return;
      const v = Math.abs(done.dx) / Math.max(1, performance.now() - done.t);
      const go = done.target && (Math.abs(done.dx) > window.innerWidth * 0.22 || (v > 0.45 && Math.abs(done.dx) > 40));
      // the drag shouldn't also click whatever it started on
      const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', eat, true), 80); // only the click that ends this drag
      if (go) { place(0, ''); dock.style.transition = ''; ink.style.transform = ''; ink.style.transition = ''; setView(done.target); }
      else reset(true);
    };
    app.addEventListener('pointerup', end);
    app.addEventListener('pointercancel', (e) => { if (g && e.pointerId === g.id) { g = null; reset(true); } });
  })();
  setView('workout', false);

  // test hook (read-only snapshot)
  window.__ppl = { get state() { return JSON.parse(JSON.stringify(state)); }, get today() { return today; }, get view() { return { routine: view.routine, split: view.split }; }, get undoDepth() { const st = undoStacks.get(undoCtx()); return st ? st.length : 0; }, HOLD_MS, emptyState, setCount };
}
