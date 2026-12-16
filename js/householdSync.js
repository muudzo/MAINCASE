/* Remote Household Grocery List Sync (Vercel Blob API + Instant Local BroadcastChannel Fallback) */

(function (global) {
  'use strict';

  const LOCAL_REGISTRY_KEY = 'maincase_local_households_v1';
  const CHANNEL_NAME = 'maincase_household_channel_v1';
  const POLL_INTERVAL_MS = 6000;
  const PUSH_DEBOUNCE_MS = 320;
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  let pollTimer = null;
  let pushTimer = null;
  let channel = null;
  let lastLocalPushAt = 0;

  function isHttpOrigin() {
    try {
      return global.location.protocol === 'http:' || global.location.protocol === 'https:';
    } catch (_) {
      return false;
    }
  }

  function normalizeCode(raw) {
    return String(raw || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 12);
  }

  function generateCode() {
    let out = '';
    for (let i = 0; i < 6; i += 1) {
      out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    return out;
  }

  function loadLocalRegistry() {
    try {
      const raw = global.localStorage.getItem(LOCAL_REGISTRY_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveLocalRegistry(reg) {
    try {
      global.localStorage.setItem(LOCAL_REGISTRY_KEY, JSON.stringify(reg));
    } catch (_) {}
  }

  function writeLocalSnapshot(snapshot) {
    const reg = loadLocalRegistry();
    reg[snapshot.code] = snapshot;
    saveLocalRegistry(reg);
    if (channel) {
      try {
        channel.postMessage({ type: 'household_update', snapshot });
      } catch (_) {}
    }
  }

  function readLocalSnapshot(code) {
    const reg = loadLocalRegistry();
    return reg[code] || null;
  }

  function buildPayload(code, memberName) {
    const st = global.AppState.getState();
    return {
      code,
      memberName: memberName || (st.household && st.household.memberName) || 'Ik',
      phaseId: st.phaseId,
      shoppingMealIds: st.shoppingMealIds || [],
      checkedProductIds: st.checkedProductIds || [],
      customHouseholdItems: st.customHouseholdItems || [],
      selectedStore: st.selectedStore || 'ah',
      updatedBy: memberName || (st.household && st.household.memberName) || 'Ik',
      updatedAt: new Date().toISOString()
    };
  }

  async function remotePush(payload) {
    if (!isHttpOrigin()) {
      return { mode: 'local', snapshot: payload };
    }
    try {
      const res = await fetch('/api/household', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok && data.household) {
          return { mode: 'cloud', snapshot: data.household };
        }
      }
      return { mode: 'local', snapshot: payload };
    } catch (_) {
      return { mode: 'local', snapshot: payload };
    }
  }

  async function remoteFetch(code) {
    if (isHttpOrigin()) {
      try {
        const res = await fetch(`/api/household?code=${encodeURIComponent(code)}`, {
          cache: 'no-store'
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok && data.household) {
            return { found: true, mode: 'cloud', snapshot: data.household };
          }
        }
        if (res.status === 404) {
          const localSnap = readLocalSnapshot(code);
          if (localSnap) return { found: true, mode: 'local', snapshot: localSnap };
          return { found: false, mode: 'cloud', snapshot: null };
        }
      } catch (_) {
        /* fall through to local registry */
      }
    }
    const localSnap = readLocalSnapshot(code);
    if (localSnap) {
      return { found: true, mode: 'local', snapshot: localSnap };
    }
    return { found: false, mode: 'local', snapshot: null };
  }

  function startPolling() {
    stopPolling();
    pollTimer = global.setInterval(() => {
      if (document.hidden) return;
      const st = global.AppState.getState();
      if (!st.household || !st.household.code) return;
      if (Date.now() - lastLocalPushAt < 1800) return;
      pullNow({ silent: true });
    }, POLL_INTERVAL_MS);
  }

  function stopPolling() {
    if (pollTimer) {
      global.clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  async function createHousehold(memberName) {
    const cleanName = String(memberName || 'Ik').trim().slice(0, 24) || 'Ik';
    const code = generateCode();
    global.AppState.updateHouseholdMeta({
      code,
      memberName: cleanName,
      syncStatus: 'syncing',
      panelOpen: false
    });

    const payload = buildPayload(code, cleanName);
    lastLocalPushAt = Date.now();
    const result = await remotePush(payload);
    writeLocalSnapshot(result.snapshot);

    global.AppState.updateHouseholdMeta({
      code,
      memberName: cleanName,
      syncStatus: result.mode === 'cloud' ? 'synced' : 'local',
      lastSyncedAt: result.snapshot.updatedAt,
      lastUpdatedBy: cleanName
    });
    startPolling();
    return { ok: true, code, mode: result.mode };
  }

  async function joinHousehold(rawCode, memberName) {
    const code = normalizeCode(rawCode);
    const cleanName = String(memberName || 'Partner').trim().slice(0, 24) || 'Partner';
    if (code.length < 4) {
      return { ok: false, error: 'Vul een geldige code van minimaal 4 tekens in.' };
    }

    global.AppState.updateHouseholdMeta({ syncStatus: 'syncing' });
    const res = await remoteFetch(code);
    if (!res.found || !res.snapshot) {
      global.AppState.updateHouseholdMeta({ syncStatus: 'idle' });
      return { ok: false, error: `Geen huishoudlijst gevonden voor code ${code}.` };
    }

    writeLocalSnapshot(res.snapshot);
    global.AppState.updateHouseholdMeta({
      code,
      memberName: cleanName,
      panelOpen: false
    });
    global.AppState.applyRemoteHouseholdSnapshot(res.snapshot, res.mode);
    startPolling();
    return { ok: true, code, mode: res.mode };
  }

  async function pullNow(options) {
    const st = global.AppState.getState();
    const code = st.household && st.household.code;
    if (!code) return { ok: false };

    if (!options || !options.silent) {
      global.AppState.updateHouseholdMeta({ syncStatus: 'syncing' });
    }

    const res = await remoteFetch(code);
    if (!res.found || !res.snapshot) {
      global.AppState.updateHouseholdMeta({ syncStatus: 'local' });
      return { ok: false };
    }

    const prevTs = (st.household && st.household.lastSyncedAt) || '';
    const nextTs = res.snapshot.updatedAt || '';
    if (!options || !options.silent || nextTs > prevTs) {
      writeLocalSnapshot(res.snapshot);
      global.AppState.applyRemoteHouseholdSnapshot(res.snapshot, res.mode);
      return { ok: true, changed: nextTs > prevTs, mode: res.mode };
    }
    return { ok: true, changed: false, mode: res.mode };
  }

  function schedulePush() {
    const st = global.AppState.getState();
    if (!st.household || !st.household.code) return;

    if (pushTimer) global.clearTimeout(pushTimer);
    pushTimer = global.setTimeout(async () => {
      pushTimer = null;
      const cur = global.AppState.getState();
      if (!cur.household || !cur.household.code) return;
      const payload = buildPayload(cur.household.code, cur.household.memberName);
      lastLocalPushAt = Date.now();
      writeLocalSnapshot(payload);
      const res = await remotePush(payload);
      global.AppState.updateHouseholdMeta({
        syncStatus: res.mode === 'cloud' ? 'synced' : 'local',
        lastSyncedAt: res.snapshot.updatedAt,
        lastUpdatedBy: cur.household.memberName || 'Ik'
      });
    }, PUSH_DEBOUNCE_MS);
  }

  function leaveHousehold() {
    stopPolling();
    if (pushTimer) {
      global.clearTimeout(pushTimer);
      pushTimer = null;
    }
    global.AppState.updateHouseholdMeta({
      code: '',
      panelOpen: false,
      syncStatus: 'idle',
      lastSyncedAt: null,
      lastUpdatedBy: ''
    });
  }

  function getShareUrl(code) {
    try {
      const url = new URL(global.location.href);
      url.searchParams.set('household', code);
      return url.toString();
    } catch (_) {
      return `?household=${code}`;
    }
  }

  function init() {
    if (typeof global.BroadcastChannel === 'function') {
      try {
        channel = new global.BroadcastChannel(CHANNEL_NAME);
        channel.onmessage = (ev) => {
          const msg = ev && ev.data;
          if (!msg || msg.type !== 'household_update' || !msg.snapshot) return;
          const st = global.AppState.getState();
          if (st.household && st.household.code && st.household.code === msg.snapshot.code) {
            const prevTs = st.household.lastSyncedAt || '';
            if (!prevTs || msg.snapshot.updatedAt > prevTs) {
              global.AppState.applyRemoteHouseholdSnapshot(msg.snapshot, 'local');
            }
          }
        };
      } catch (_) {}
    }

    global.AppState.subscribeGroceryMutations(() => {
      schedulePush();
    });

    /* Auto-join when opened via shared ?household=CODE link */
    try {
      const params = new URLSearchParams(global.location.search);
      const urlCode = normalizeCode(params.get('household'));
      if (urlCode && urlCode.length >= 4) {
        joinHousehold(urlCode, 'Huishouden').then((res) => {
          if (res.ok) {
            global.AppState.navigate('shopping');
            if (global.AppUI && global.AppUI.showToast) {
              global.AppUI.showToast(`Gekoppeld aan huishouden ${urlCode}`);
            }
          }
        });
        return;
      }
    } catch (_) {}

    /* Resume polling if already connected from persisted state */
    const st = global.AppState.getState();
    if (st.household && st.household.code) {
      startPolling();
      pullNow({ silent: true });
    }
  }

  global.HouseholdSync = {
    init,
    createHousehold,
    joinHousehold,
    leaveHousehold,
    pullNow,
    getShareUrl
  };
})(window);
