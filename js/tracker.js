/* ==========================================================================
   PASSIVE IN-PERSON RESEARCH CLICK TRACKER (4-Hour Time-Window Buckets)
   - Always active automatically (no toggling needed!)
   - Silently beams deduped click batches in the background to /api/track
     (stored in private Vercel Blob by 4-hour window, synced across all phones)
   - Graceful offline/local fallback in localStorage (zero impact on app)
   - Hidden Researcher Panel: ?research=1, Shift+Alt+R, or 5 quick taps on
     the top edge (top 48px)
   ========================================================================== */

(function (global) {
  'use strict';

  const LOG_STORAGE_KEY = 'maincase_research_events_v1';
  const QUEUE_STORAGE_KEY = 'maincase_research_queue_v1';
  const META_STORAGE_KEY = 'maincase_research_meta_v1';
  const MAX_EVENTS = 6000;
  const BLOCK_HOURS = 4;
  const CLICK_DEDUPE_MS = 220;
  const FLUSH_INTERVAL_MS = 5000;
  const FLUSH_BATCH_TRIGGER = 4;
  const UNLOCK_TAP_COUNT = 5;
  const UNLOCK_WINDOW_MS = 1600;
  const UNLOCK_TOP_BAND_PX = 48;

  let events = [];
  let uploadQueue = [];
  let meta = {
    participantId: 'P01',
    paused: false
  };

  let sessionStartMs = Date.now();
  let lastScreenKey = null;
  let lastScreenEnterMs = Date.now();
  let lastClickSignature = '';
  let lastClickTimeMs = 0;

  let isFlushing = false;
  let cloudAvailable = null; // null = unknown, true = reachable, false = local-only
  let unlockTaps = [];
  let panelEl = null;
  let panelSource = 'cloud'; // 'cloud' | 'local'
  let cloudState = {
    loading: false,
    error: null,
    windows: [],
    recent: [],
    totalEvents: 0
  };
  let selectedWindowKeys = new Set();

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function isHttpOrigin() {
    try {
      return global.location.protocol === 'http:' || global.location.protocol === 'https:';
    } catch (_) {
      return false;
    }
  }

  function getFourHourWindow(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    const yyyy = d.getFullYear();
    const mm = pad2(d.getMonth() + 1);
    const dd = pad2(d.getDate());
    const startH = Math.floor(d.getHours() / BLOCK_HOURS) * BLOCK_HOURS;
    const endH = startH + BLOCK_HOURS;
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const startStr = `${pad2(startH)}:00`;
    const endStr = `${pad2(endH)}:00`;
    return {
      key: `${dateStr}_${pad2(startH)}-${pad2(endH)}`,
      dateStr,
      rangeStr: `${startStr}-${endStr}`,
      label: `${dateStr} · ${startStr}–${endStr}`,
      sortTs: new Date(yyyy, d.getMonth(), d.getDate(), startH, 0, 0).getTime()
    };
  }

  function formatLocalTime(dateObj) {
    return `${pad2(dateObj.getHours())}:${pad2(dateObj.getMinutes())}:${pad2(dateObj.getSeconds())}`;
  }

  function loadStore() {
    try {
      const rawEvents = global.localStorage.getItem(LOG_STORAGE_KEY);
      if (rawEvents) {
        const parsed = JSON.parse(rawEvents);
        if (Array.isArray(parsed)) events = parsed;
      }
    } catch (_) {
      events = [];
    }

    try {
      const rawQueue = global.localStorage.getItem(QUEUE_STORAGE_KEY);
      if (rawQueue) {
        const parsed = JSON.parse(rawQueue);
        if (Array.isArray(parsed)) uploadQueue = parsed;
      }
    } catch (_) {
      uploadQueue = [];
    }

    try {
      const rawMeta = global.localStorage.getItem(META_STORAGE_KEY);
      if (rawMeta) {
        const parsed = JSON.parse(rawMeta);
        if (parsed && typeof parsed === 'object') {
          meta = Object.assign({}, meta, parsed);
        }
      }
    } catch (_) {
      /* ignore */
    }

    /* Optional ?pid=P03 override from URL */
    try {
      const params = new URLSearchParams(global.location.search);
      const urlPid = (params.get('pid') || '').trim();
      if (urlPid) {
        meta.participantId = urlPid.slice(0, 24);
        saveMeta();
      }
    } catch (_) {
      /* ignore */
    }
  }

  function saveEvents() {
    try {
      if (events.length > MAX_EVENTS) {
        events = events.slice(events.length - MAX_EVENTS);
      }
      global.localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(events));
    } catch (_) {
      /* ignore */
    }
  }

  function saveQueue() {
    try {
      if (uploadQueue.length > 500) {
        uploadQueue = uploadQueue.slice(uploadQueue.length - 500);
      }
      global.localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(uploadQueue));
    } catch (_) {
      /* ignore */
    }
  }

  function saveMeta() {
    try {
      global.localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
    } catch (_) {
      /* ignore */
    }
  }

  function incrementParticipantId(current) {
    const clean = String(current || 'P01').trim();
    const match = clean.match(/^(.*?)(\d+)$/);
    if (!match) return `${clean}-2`;
    const prefix = match[1];
    const numStr = match[2];
    const nextNum = String(Number(numStr) + 1).padStart(numStr.length, '0');
    return `${prefix}${nextNum}`;
  }

  function cleanText(str, maxLen) {
    return String(str || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen || 60);
  }

  /* ========================================================================
     AUTOMATIC BACKGROUND CLOUD SYNC (/api/track -> Vercel Blob)
     ======================================================================== */
  async function flushQueue(useBeacon) {
    if (!isHttpOrigin() || uploadQueue.length === 0) return;
    if (cloudAvailable === false && !useBeacon) return;
    if (isFlushing && !useBeacon) return;

    const batch = uploadQueue.slice(0, 150);
    const payload = JSON.stringify({ events: batch });

    if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      try {
        const ok = navigator.sendBeacon('/api/track', new Blob([payload], { type: 'text/plain' }));
        if (ok) {
          uploadQueue = uploadQueue.slice(batch.length);
          saveQueue();
        }
      } catch (_) {
        /* ignore */
      }
      return;
    }

    isFlushing = true;
    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      });
      if (res.ok) {
        cloudAvailable = true;
        uploadQueue = uploadQueue.slice(batch.length);
        saveQueue();
      } else if (res.status === 404 || res.status === 405 || res.status === 501) {
        /* Running on static local server without /api routes */
        cloudAvailable = false;
      }
    } catch (_) {
      /* Offline or local server — silently retry later */
    } finally {
      isFlushing = false;
    }
  }

  function pushEvent(payload) {
    if (meta.paused) return;
    const now = new Date();
    const win = getFourHourWindow(now);
    const state = global.AppState ? global.AppState.getState() : {};

    const record = {
      id: `${now.getTime()}_${Math.random().toString(36).slice(2, 6)}`,
      window_key: win.key,
      window_label: `${win.dateStr} ${win.rangeStr}`,
      window_sort: win.sortTs,
      timestamp_iso: now.toISOString(),
      local_time: formatLocalTime(now),
      participant_id: meta.participantId || 'P01',
      elapsed_ms: Math.max(0, now.getTime() - sessionStartMs),
      event_type: payload.event_type || 'action_click',
      screen: payload.screen || state.screen || 'unknown',
      action: payload.action || '',
      target_label: payload.target_label || '',
      recipe_id: payload.recipe_id !== undefined ? payload.recipe_id : state.selectedRecipeId || '',
      ingredient_id: payload.ingredient_id !== undefined ? payload.ingredient_id : state.selectedIngredientId || '',
      store: payload.store !== undefined ? payload.store : state.selectedStore || '',
      x_pct: payload.x_pct !== undefined ? payload.x_pct : '',
      y_pct: payload.y_pct !== undefined ? payload.y_pct : '',
      dwell_ms: payload.dwell_ms !== undefined ? payload.dwell_ms : ''
    };

    events.push(record);
    saveEvents();

    uploadQueue.push(record);
    saveQueue();

    if (uploadQueue.length >= FLUSH_BATCH_TRIGGER) {
      flushQueue(false);
    }
  }

  function getClickCoords(e) {
    const shell = document.getElementById('app-shell');
    const rect = shell
      ? shell.getBoundingClientRect()
      : { left: 0, top: 0, width: window.innerWidth || 1, height: window.innerHeight || 1 };
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / (rect.width || 1)) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / (rect.height || 1)) * 100));
    return {
      x_pct: Number(xPct.toFixed(1)),
      y_pct: Number(yPct.toFixed(1))
    };
  }

  function handleSecretUnlockTap(e) {
    const shell = document.getElementById('app-shell');
    const topEdge = shell ? shell.getBoundingClientRect().top : 0;
    const relY = e.clientY - topEdge;
    if (relY < -8 || relY > UNLOCK_TOP_BAND_PX) {
      unlockTaps = [];
      return false;
    }

    const now = Date.now();
    unlockTaps = unlockTaps.filter((t) => now - t < UNLOCK_WINDOW_MS);
    unlockTaps.push(now);

    if (unlockTaps.length >= UNLOCK_TAP_COUNT) {
      unlockTaps = [];
      const cutoff = now - UNLOCK_WINDOW_MS - 100;
      const keep = (ev) => {
        if (ev.event_type !== 'dead_click') return true;
        const ts = Date.parse(ev.timestamp_iso);
        return Number.isNaN(ts) || ts < cutoff;
      };
      events = events.filter(keep);
      uploadQueue = uploadQueue.filter(keep);
      saveEvents();
      saveQueue();
      openPanel();
      return true;
    }
    return false;
  }

  function handleDocumentClick(e) {
    try {
      if (!e || !e.target) return;
      if (e.target.closest && e.target.closest('[data-research-ui]')) return;

      if (handleSecretUnlockTap(e)) return;

      const shell = document.getElementById('app-shell');
      if (shell && !shell.contains(e.target)) return;

      const interactive = e.target.closest
        ? e.target.closest('[data-action], [data-nav], button, a, input, select, [role="button"]')
        : null;

      const nowMs = Date.now();
      const coords = getClickCoords(e);

      if (interactive) {
        let action = interactive.dataset ? interactive.dataset.action || '' : '';
        if (!action && interactive.dataset && interactive.dataset.nav) {
          action = `nav:${interactive.dataset.nav}`;
        }
        if (!action) {
          action = interactive.id ? `el:${interactive.id}` : interactive.tagName.toLowerCase();
        }

        const label = cleanText(
          interactive.getAttribute('aria-label') ||
            interactive.textContent ||
            interactive.dataset.recipeId ||
            interactive.dataset.productId ||
            action
        );

        const recipeId = (interactive.dataset && interactive.dataset.recipeId) || undefined;
        const ingredientId = (interactive.dataset && interactive.dataset.productId) || undefined;
        const store = (interactive.dataset && interactive.dataset.store) || undefined;

        const signature = `act|${action}|${label}|${recipeId || ''}|${ingredientId || ''}`;
        if (signature === lastClickSignature && nowMs - lastClickTimeMs < CLICK_DEDUPE_MS) {
          return;
        }
        lastClickSignature = signature;
        lastClickTimeMs = nowMs;

        pushEvent({
          event_type: 'action_click',
          action,
          target_label: label,
          recipe_id: recipeId,
          ingredient_id: ingredientId,
          store,
          x_pct: coords.x_pct,
          y_pct: coords.y_pct
        });
      } else {
        const tag = (e.target.tagName || 'el').toLowerCase();
        const cls = typeof e.target.className === 'string' ? e.target.className.split(/\s+/)[0] : '';
        const targetDesc = cleanText(cls ? `${tag}.${cls}` : tag, 40);
        const signature = `dead|${targetDesc}|${Math.round(coords.x_pct / 5)}|${Math.round(coords.y_pct / 5)}`;
        if (signature === lastClickSignature && nowMs - lastClickTimeMs < CLICK_DEDUPE_MS) {
          return;
        }
        lastClickSignature = signature;
        lastClickTimeMs = nowMs;

        pushEvent({
          event_type: 'dead_click',
          action: 'non_interactive_tap',
          target_label: targetDesc,
          x_pct: coords.x_pct,
          y_pct: coords.y_pct
        });
      }
    } catch (_) {
      /* Never interfere with prototype */
    }
  }

  function handleStateChange(state) {
    try {
      if (!state) return;
      const screenKey =
        state.screen === 'exploding-plate'
          ? `${state.screen}:${state.selectedRecipeId || ''}`
          : state.screen;

      if (screenKey === lastScreenKey) return;

      const nowMs = Date.now();
      const dwellMs = lastScreenKey ? Math.max(0, nowMs - lastScreenEnterMs) : 0;
      lastScreenKey = screenKey;
      lastScreenEnterMs = nowMs;

      pushEvent({
        event_type: 'screen_view',
        screen: state.screen,
        action: 'navigate',
        target_label:
          state.screen === 'exploding-plate'
            ? `exploding-plate (${state.selectedRecipeId || ''})`
            : state.screen,
        dwell_ms: dwellMs
      });
    } catch (_) {
      /* ignore */
    }
  }

  /* ========================================================================
     4-HOUR WINDOW AGGREGATION & CSV EXPORT
     ======================================================================== */
  function getLocalGroupedWindows() {
    const map = new Map();
    events.forEach((ev) => {
      const key = ev.window_key;
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: ev.window_label.replace(' ', ' · ').replace(/(\d{2}:\d{2})-(\d{2}:\d{2})/, '$1–$2'),
          sortTs: ev.window_sort || 0,
          actionClicks: 0,
          deadClicks: 0,
          screenViews: 0,
          totalEvents: 0,
          participants: new Set()
        });
      }
      const bucket = map.get(key);
      bucket.totalEvents += 1;
      if (ev.event_type === 'action_click') bucket.actionClicks += 1;
      else if (ev.event_type === 'dead_click') bucket.deadClicks += 1;
      else if (ev.event_type === 'screen_view') bucket.screenViews += 1;
      if (ev.participant_id) bucket.participants.add(ev.participant_id);
    });

    return Array.from(map.values())
      .map((b) => ({
        key: b.key,
        label: b.label,
        sortTs: b.sortTs,
        actionClicks: b.actionClicks,
        deadClicks: b.deadClicks,
        screenViews: b.screenViews,
        totalEvents: b.totalEvents,
        participants: Array.from(b.participants).sort()
      }))
      .sort((a, b) => b.sortTs - a.sortTs);
  }

  function escapeCsvCell(val) {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function buildCsv(filteredEvents) {
    const headers = [
      'window_4h',
      'timestamp_iso',
      'local_time',
      'participant_id',
      'elapsed_ms',
      'event_type',
      'screen',
      'action',
      'target_label',
      'recipe_id',
      'ingredient_id',
      'store',
      'x_pct',
      'y_pct',
      'dwell_ms'
    ];

    const lines = [headers.join(',')];
    filteredEvents.forEach((ev) => {
      const row = [
        ev.window_label,
        ev.timestamp_iso,
        ev.local_time,
        ev.participant_id,
        ev.elapsed_ms,
        ev.event_type,
        ev.screen,
        ev.action,
        ev.target_label,
        ev.recipe_id,
        ev.ingredient_id,
        ev.store,
        ev.x_pct,
        ev.y_pct,
        ev.dwell_ms
      ];
      lines.push(row.map(escapeCsvCell).join(','));
    });

    return '\uFEFF' + lines.join('\r\n');
  }

  function getActiveWindows() {
    return panelSource === 'cloud' ? cloudState.windows : getLocalGroupedWindows();
  }

  async function refreshCloudData() {
    if (!isHttpOrigin()) {
      cloudAvailable = false;
      panelSource = 'local';
      renderPanelContent();
      return;
    }

    cloudState.loading = true;
    cloudState.error = null;
    renderPanelContent();

    try {
      await flushQueue(false);
      const res = await fetch('/api/export', { cache: 'no-store' });
      if (!res.ok) {
        if (res.status === 404 || res.status === 405 || res.status === 501 || res.status === 503) {
          cloudAvailable = false;
          panelSource = 'local';
          cloudState.loading = false;
          renderPanelContent();
          return;
        }
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      cloudAvailable = true;
      cloudState.windows = Array.isArray(data.windows) ? data.windows : [];
      cloudState.recent = Array.isArray(data.recent) ? data.recent : [];
      cloudState.totalEvents = Number(data.totalEvents) || 0;
      cloudState.error = null;
    } catch (err) {
      cloudState.error = 'Cloud tijdelijk onbereikbaar — lokaal overzicht blijft beschikbaar.';
    } finally {
      cloudState.loading = false;
      renderPanelContent();
    }
  }

  async function downloadSelectedCsv() {
    const keys = Array.from(selectedWindowKeys).sort();
    if (!keys.length) {
      if (global.AppUI && global.AppUI.showToast) {
        global.AppUI.showToast('Selecteer eerst minstens één 4-uursblok');
      }
      return;
    }

    if (panelSource === 'cloud' && cloudAvailable) {
      await flushQueue(false);
      const url = `/api/export?windows=${encodeURIComponent(keys.join(','))}&format=csv`;
      const a = document.createElement('a');
      a.href = url;
      a.setAttribute('data-research-ui', 'true');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (global.AppUI && global.AppUI.showToast) {
        global.AppUI.showToast('Cloud CSV wordt gedownload…');
      }
      return;
    }

    const filtered = events.filter((ev) => selectedWindowKeys.has(ev.window_key));
    if (!filtered.length) {
      if (global.AppUI && global.AppUI.showToast) {
        global.AppUI.showToast('Geen events in geselecteerde 4-uursblokken');
      }
      return;
    }

    const csv = buildCsv(filtered);
    const suffix = keys.length === 1 ? keys[0] : `${keys[0]}_to_${keys[keys.length - 1]}`;
    const filename = `maincase-research-${suffix}.csv`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.setAttribute('data-research-ui', 'true');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    if (global.AppUI && global.AppUI.showToast) {
      global.AppUI.showToast(`CSV gedownload (${filtered.length} rijen)`);
    }
  }

  async function copySelectedCsv() {
    const keys = Array.from(selectedWindowKeys).sort();
    if (!keys.length) return;

    let csvText = '';
    let rowCount = 0;

    if (panelSource === 'cloud' && cloudAvailable) {
      try {
        await flushQueue(false);
        const res = await fetch(`/api/export?windows=${encodeURIComponent(keys.join(','))}&format=csv`, {
          cache: 'no-store'
        });
        if (!res.ok) throw new Error('export failed');
        csvText = (await res.text()).replace(/^\uFEFF/, '');
        rowCount = Math.max(0, csvText.trim().split(/\r?\n/).length - 1);
      } catch (_) {
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast('Kon cloud CSV niet ophalen');
        }
        return;
      }
    } else {
      const filtered = events.filter((ev) => selectedWindowKeys.has(ev.window_key));
      if (!filtered.length) return;
      csvText = buildCsv(filtered).replace(/^\uFEFF/, '');
      rowCount = filtered.length;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(csvText)
        .then(() => {
          if (global.AppUI && global.AppUI.showToast) {
            global.AppUI.showToast(`CSV gekopieerd (${rowCount} rijen)`);
          }
        })
        .catch(() => {});
    }
  }

  /* ========================================================================
     HIDDEN RESEARCHER PANEL UI
     ======================================================================== */
  function syncDefaultSelection() {
    const windows = getActiveWindows();
    const currentKey = getFourHourWindow(new Date()).key;

    Array.from(selectedWindowKeys).forEach((k) => {
      if (!windows.some((w) => w.key === k)) {
        selectedWindowKeys.delete(k);
      }
    });

    if (selectedWindowKeys.size === 0 && windows.length > 0) {
      const hasCurrent = windows.some((w) => w.key === currentKey);
      selectedWindowKeys.add(hasCurrent ? currentKey : windows[0].key);
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderPanelContent() {
    if (!panelEl) return;
    syncDefaultSelection();

    const currentWin = getFourHourWindow(new Date());
    const windows = getActiveWindows();
    const selectedCount = windows
      .filter((w) => selectedWindowKeys.has(w.key))
      .reduce((acc, w) => acc + (w.totalEvents || 0), 0);

    const recentSource =
      panelSource === 'cloud'
        ? cloudState.recent.filter((ev) => selectedWindowKeys.has(ev.window_key)).slice(0, 5)
        : events
            .filter((ev) => selectedWindowKeys.has(ev.window_key))
            .slice(-5)
            .reverse();

    const blocksHtml =
      panelSource === 'cloud' && cloudState.loading
        ? `<div class="research-empty">4-uursblokken ophalen uit Vercel Cloud…</div>`
        : panelSource === 'cloud' && cloudState.error
          ? `<div class="research-empty">${escapeHtml(cloudState.error)}</div>`
          : windows.length
            ? windows
                .map((w) => {
                  const isChecked = selectedWindowKeys.has(w.key);
                  const isCurrent = w.key === currentWin.key;
                  const pids = Array.isArray(w.participants) && w.participants.length ? w.participants.join(', ') : '—';
                  return `
                    <div class="research-block ${isChecked ? 'is-selected' : ''}" data-research-ui="true" data-block-key="${escapeHtml(w.key)}">
                      <label class="research-block__left" data-research-ui="true">
                        <input
                          type="checkbox"
                          class="research-block__check"
                          data-research-action="toggle-window"
                          data-window-key="${escapeHtml(w.key)}"
                          ${isChecked ? 'checked' : ''}
                        />
                        <span class="research-block__info">
                          <span class="research-block__title">
                            ${escapeHtml(w.label)}
                            ${isCurrent ? '<span class="research-badge">Nu actief</span>' : ''}
                          </span>
                          <span class="research-block__meta">
                            ${w.actionClicks} clicks · ${w.deadClicks} dead clicks · ${w.screenViews} schermen · IDs: ${escapeHtml(pids)}
                          </span>
                        </span>
                      </label>
                      <button
                        type="button"
                        class="research-block__del"
                        data-research-action="delete-window"
                        data-window-key="${escapeHtml(w.key)}"
                        title="Verwijder dit 4-uursblok"
                      >
                        Wis
                      </button>
                    </div>
                  `;
                })
                .join('')
            : `<div class="research-empty">Nog geen events vastgelegd in deze weergave. Klikken worden automatisch opgeslagen in 4-uursblokken.</div>`;

    const recentHtml = recentSource.length
      ? recentSource
          .map(
            (ev) => `
              <div class="research-recent__item">
                <span class="research-recent__label">
                  <strong>${escapeHtml(ev.participant_id)}</strong> · ${escapeHtml(ev.event_type)} · ${escapeHtml(ev.target_label || ev.action || ev.screen)}
                </span>
                <span class="research-recent__time">${escapeHtml(ev.local_time)}</span>
              </div>
            `
          )
          .join('')
      : '';

    const syncBadge =
      cloudAvailable === true
        ? `<span class="research-sync-pill">● Auto-sync actief (Vercel Cloud)</span>`
        : `<span class="research-sync-pill research-sync-pill--local">● Lokaal (sync actief op Vercel)</span>`;

    panelEl.innerHTML = `
      <div class="research-sheet" role="dialog" aria-modal="true" aria-label="Research Click Logger" data-research-ui="true">
        <div class="research-sheet__header">
          <div>
            <div class="research-sheet__eyebrow">In-Person UX Research</div>
            <div class="research-sheet__title">Click Logger (4-uursblokken)</div>
            <div class="research-sheet__sub" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px;">
              <span>${escapeHtml(currentWin.label)}</span>
              ${syncBadge}
            </div>
          </div>
          <button type="button" class="research-close-btn" data-research-action="close" aria-label="Sluiten">×</button>
        </div>

        <div class="research-sheet__body">
          ${
            cloudAvailable !== false
              ? `
                <div class="research-source-tabs" role="tablist">
                  <button
                    type="button"
                    class="research-source-tab ${panelSource === 'cloud' ? 'is-active' : ''}"
                    data-research-action="switch-source"
                    data-source="cloud"
                  >
                    Alle telefoons (Cloud)
                  </button>
                  <button
                    type="button"
                    class="research-source-tab ${panelSource === 'local' ? 'is-active' : ''}"
                    data-research-action="switch-source"
                    data-source="local"
                  >
                    Dit apparaat (${events.length})
                  </button>
                </div>
              `
              : ''
          }

          <div class="research-card">
            <div class="research-row">
              <span class="research-label">Deelnemer ID</span>
              <div class="research-pid-group">
                <input
                  type="text"
                  class="research-pid-input"
                  id="research-pid-input"
                  value="${escapeHtml(meta.participantId)}"
                  maxlength="24"
                  aria-label="Deelnemer ID"
                />
                <button
                  type="button"
                  class="research-pill-btn ${meta.paused ? 'research-pill-btn--paused' : 'research-pill-btn--ghost'}"
                  data-research-action="toggle-pause"
                >
                  ${meta.paused ? '● Gepauzeerd' : '● Automatisch'}
                </button>
              </div>
            </div>
            <button type="button" class="research-pill-btn" data-research-action="next-participant">
              Volgende deelnemer (${escapeHtml(incrementParticipantId(meta.participantId))}) &amp; reset app
            </button>
          </div>

          <div class="research-section-head">
            <span class="research-section-title">Kies 4-uursblokken voor export</span>
            <div style="display:flex;gap:10px;">
              ${
                panelSource === 'cloud'
                  ? `<button type="button" class="research-link-btn" data-research-action="refresh-cloud">Ververs</button>`
                  : ''
              }
              ${
                windows.length > 1
                  ? `<button type="button" class="research-link-btn" data-research-action="select-all">Selecteer alles</button>`
                  : ''
              }
            </div>
          </div>

          <div class="research-blocks">
            ${blocksHtml}
          </div>

          ${
            recentHtml
              ? `
                <div>
                  <div class="research-section-head" style="margin-bottom: 6px;">
                    <span class="research-section-title">Laatste 5 events in selectie</span>
                  </div>
                  <div class="research-recent">${recentHtml}</div>
                </div>
              `
              : ''
          }
        </div>

        <div class="research-sheet__footer">
          <div class="research-footer-summary">
            Geselecteerd: ${selectedWindowKeys.size} blok${selectedWindowKeys.size === 1 ? '' : 'ken'} · ${selectedCount} events
          </div>
          <div class="research-footer-actions">
            <button type="button" class="research-pill-btn" data-research-action="download-csv">
              Download CSV
            </button>
            <button type="button" class="research-pill-btn research-pill-btn--ghost" data-research-action="copy-csv">
              Kopieer CSV
            </button>
          </div>
          <div class="research-hint">
            Klikken worden automatisch opgeslagen — niets aan te zetten. Trek alle 4-uursblokken naar je codebase met <code>npm run pull-research</code>.
          </div>
        </div>
      </div>
    `;
  }

  function closePanel() {
    if (panelEl && panelEl.parentNode) {
      panelEl.parentNode.removeChild(panelEl);
    }
    panelEl = null;
  }

  function openPanel() {
    if (!panelEl) {
      panelEl = document.createElement('div');
      panelEl.id = 'research-panel';
      panelEl.className = 'research-overlay';
      panelEl.setAttribute('data-research-ui', 'true');

      panelEl.addEventListener('click', async (e) => {
        if (e.target === panelEl) {
          closePanel();
          return;
        }
        const btn = e.target.closest('[data-research-action]');
        if (!btn) return;
        const action = btn.dataset.researchAction;

        if (action === 'close') {
          closePanel();
        } else if (action === 'switch-source') {
          panelSource = btn.dataset.source === 'local' ? 'local' : 'cloud';
          selectedWindowKeys.clear();
          if (panelSource === 'cloud') {
            refreshCloudData();
          } else {
            renderPanelContent();
          }
        } else if (action === 'refresh-cloud') {
          refreshCloudData();
        } else if (action === 'toggle-pause') {
          meta.paused = !meta.paused;
          saveMeta();
          renderPanelContent();
        } else if (action === 'next-participant') {
          await flushQueue(false);
          const input = panelEl ? panelEl.querySelector('#research-pid-input') : null;
          const basePid = input ? input.value.trim() || meta.participantId : meta.participantId;
          meta.participantId = incrementParticipantId(basePid);
          meta.paused = false;
          saveMeta();
          sessionStartMs = Date.now();
          lastScreenKey = null;
          lastScreenEnterMs = Date.now();
          closePanel();
          if (global.AppState && global.AppState.resetAll) {
            global.AppState.resetAll();
          }
          if (global.AppUI && global.AppUI.showToast) {
            global.AppUI.showToast(`Klaar voor deelnemer ${meta.participantId}`);
          }
        } else if (action === 'delete-window') {
          const key = btn.dataset.windowKey;
          if (panelSource === 'cloud' && cloudAvailable) {
            try {
              const res = await fetch(`/api/export?window=${encodeURIComponent(key)}`, {
                method: 'DELETE'
              });
              if (res.ok) {
                selectedWindowKeys.delete(key);
                events = events.filter((ev) => ev.window_key !== key);
                uploadQueue = uploadQueue.filter((ev) => ev.window_key !== key);
                saveEvents();
                saveQueue();
                await refreshCloudData();
                if (global.AppUI && global.AppUI.showToast) {
                  global.AppUI.showToast(`4-uursblok ${key} gewist`);
                }
              }
            } catch (_) {
              /* ignore */
            }
          } else {
            events = events.filter((ev) => ev.window_key !== key);
            uploadQueue = uploadQueue.filter((ev) => ev.window_key !== key);
            selectedWindowKeys.delete(key);
            saveEvents();
            saveQueue();
            renderPanelContent();
          }
        } else if (action === 'select-all') {
          getActiveWindows().forEach((w) => selectedWindowKeys.add(w.key));
          renderPanelContent();
        } else if (action === 'download-csv') {
          downloadSelectedCsv();
        } else if (action === 'copy-csv') {
          copySelectedCsv();
        }
      });

      panelEl.addEventListener('change', (e) => {
        const target = e.target;
        if (!target) return;
        if (target.dataset && target.dataset.researchAction === 'toggle-window') {
          const key = target.dataset.windowKey;
          if (target.checked) selectedWindowKeys.add(key);
          else selectedWindowKeys.delete(key);
          renderPanelContent();
        } else if (target.id === 'research-pid-input') {
          const nextPid = target.value.trim();
          if (nextPid) {
            meta.participantId = nextPid.slice(0, 24);
            saveMeta();
            renderPanelContent();
          }
        }
      });

      document.body.appendChild(panelEl);
    }

    if (panelSource === 'cloud' && cloudAvailable !== false) {
      refreshCloudData();
    } else {
      panelSource = 'local';
      renderPanelContent();
    }
  }

  function init() {
    try {
      loadStore();

      document.addEventListener('click', handleDocumentClick, { capture: true, passive: true });

      document.addEventListener('keydown', (e) => {
        if (e.shiftKey && e.altKey && (e.key === 'R' || e.key === 'r')) {
          e.preventDefault();
          if (panelEl) closePanel();
          else openPanel();
        }
      });

      /* Periodic + tab-close automatic cloud flush */
      setInterval(() => flushQueue(false), FLUSH_INTERVAL_MS);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          flushQueue(true);
        }
      });
      global.addEventListener('pagehide', () => flushQueue(true));

      let openedViaParam = false;
      try {
        const params = new URLSearchParams(global.location.search);
        openedViaParam = params.get('research') === '1';
      } catch (_) {
        /* ignore */
      }

      if (global.AppState && typeof global.AppState.subscribe === 'function') {
        global.AppState.subscribe(handleStateChange);
        const initialState = global.AppState.getState();
        if (openedViaParam) {
          lastScreenKey = initialState ? initialState.screen : 'welcome';
          lastScreenEnterMs = Date.now();
        } else {
          handleStateChange(initialState);
        }
      }

      if (openedViaParam) {
        openPanel();
      }
    } catch (_) {
      /* Never block app startup */
    }
  }

  global.ResearchTracker = {
    open: openPanel,
    close: closePanel,
    flush: () => flushQueue(false),
    getEvents: () => events.slice(),
    getWindows: getLocalGroupedWindows,
    getCurrentWindow: () => getFourHourWindow(new Date())
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
