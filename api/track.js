import { put } from '@vercel/blob';
import { metric } from '@vercel/functions';

const WINDOW_KEY_RE = /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}$/;
const MAX_BATCH_SIZE = 200;

function sanitizeStr(val, maxLen) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeNum(val) {
  if (val === '' || val === null || val === undefined) return '';
  const n = Number(val);
  return Number.isFinite(n) ? n : '';
}

function sanitizeEvent(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const windowKey = sanitizeStr(raw.window_key, 24);
  if (!WINDOW_KEY_RE.test(windowKey)) return null;

  const pid = sanitizeStr(raw.participant_id || 'P01', 24).replace(/[^a-zA-Z0-9_-]/g, '') || 'P01';
  const id = sanitizeStr(raw.id, 48) || `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  return {
    id,
    window_key: windowKey,
    window_label: sanitizeStr(raw.window_label, 32),
    window_sort: sanitizeNum(raw.window_sort) || 0,
    timestamp_iso: sanitizeStr(raw.timestamp_iso, 40) || new Date().toISOString(),
    local_time: sanitizeStr(raw.local_time, 16),
    participant_id: pid,
    elapsed_ms: sanitizeNum(raw.elapsed_ms),
    event_type: sanitizeStr(raw.event_type, 24) || 'action_click',
    screen: sanitizeStr(raw.screen, 40),
    action: sanitizeStr(raw.action, 64),
    target_label: sanitizeStr(raw.target_label, 100),
    recipe_id: sanitizeStr(raw.recipe_id, 48),
    ingredient_id: sanitizeStr(raw.ingredient_id, 48),
    store: sanitizeStr(raw.store, 24),
    x_pct: sanitizeNum(raw.x_pct),
    y_pct: sanitizeNum(raw.y_pct),
    dwell_ms: sanitizeNum(raw.dwell_ms)
  };
}

export async function POST(request) {
  const startedAt = performance.now();
  let outcome = 'error';

  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
      outcome = 'unconfigured';
      return Response.json(
        { ok: false, error: 'Blob storage is not configured in this environment.' },
        { status: 503 }
      );
    }

    const rawBody = await request.text();
    if (!rawBody || rawBody.length > 512000) {
      outcome = 'bad_request';
      return Response.json({ ok: false, error: 'Invalid or oversized payload.' }, { status: 400 });
    }

    let parsed;
    try {
      parsed = JSON.parse(rawBody);
    } catch (_) {
      outcome = 'bad_request';
      return Response.json({ ok: false, error: 'Malformed JSON.' }, { status: 400 });
    }

    const incoming = Array.isArray(parsed.events) ? parsed.events.slice(0, MAX_BATCH_SIZE) : [];
    const byWindow = new Map();
    let totalValid = 0;

    for (const item of incoming) {
      const clean = sanitizeEvent(item);
      if (!clean) continue;
      if (!byWindow.has(clean.window_key)) {
        byWindow.set(clean.window_key, []);
      }
      byWindow.get(clean.window_key).push(clean);
      totalValid += 1;
    }

    if (totalValid === 0) {
      outcome = 'empty';
      return Response.json({ ok: true, saved: 0, windows: [] });
    }

    const nowTs = Date.now();
    const writes = [];
    for (const [windowKey, batchEvents] of byWindow.entries()) {
      const firstPid = batchEvents[0].participant_id || 'P01';
      const rand = Math.random().toString(36).slice(2, 8);
      const pathname = `research/${windowKey}/${firstPid}_${nowTs}_${rand}.json`;

      writes.push(
        put(
          pathname,
          JSON.stringify({
            window_key: windowKey,
            uploaded_at: new Date(nowTs).toISOString(),
            events: batchEvents
          }),
          {
            access: 'private',
            contentType: 'application/json',
            addRandomSuffix: false
          }
        )
      );
    }

    await Promise.all(writes);
    outcome = 'success';
    metric('research.events.ingested', totalValid, { outcome: 'success' });

    return Response.json({
      ok: true,
      saved: totalValid,
      windows: Array.from(byWindow.keys())
    });
  } catch (err) {
    console.error('[api/track] Failed to persist research events:', err);
    metric('research.events.ingested', 1, { outcome: 'error' });
    return Response.json({ ok: false, error: 'Failed to store research batch.' }, { status: 500 });
  } finally {
    metric('research.track.duration_ms', Math.round(performance.now() - startedAt), { outcome });
  }
}
