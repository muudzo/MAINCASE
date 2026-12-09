import { list, get, del } from '@vercel/blob';
import { metric } from '@vercel/functions';

const WINDOW_KEY_RE = /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}$/;
const RESEARCH_PREFIX = 'research/';

async function listAllBlobs(prefix) {
  const blobs = [];
  let cursor;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return blobs;
}

async function readBatchBlob(pathname) {
  const result = await get(pathname, { access: 'private' });
  if (!result || result.statusCode !== 200 || !result.stream) return [];
  const text = await new Response(result.stream).text();
  try {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed.events) ? parsed.events : [];
  } catch (_) {
    return [];
  }
}

async function loadEventsForBlobs(blobs) {
  const CONCURRENCY = 12;
  const deduped = new Map();

  for (let i = 0; i < blobs.length; i += CONCURRENCY) {
    const slice = blobs.slice(i, i + CONCURRENCY);
    const batches = await Promise.all(slice.map((b) => readBatchBlob(b.pathname)));
    for (const batch of batches) {
      for (const ev of batch) {
        if (!ev || !ev.id) continue;
        if (!deduped.has(ev.id)) {
          deduped.set(ev.id, ev);
        }
      }
    }
  }

  return Array.from(deduped.values()).sort((a, b) =>
    String(a.timestamp_iso || '').localeCompare(String(b.timestamp_iso || ''))
  );
}

function summarizeWindows(events) {
  const map = new Map();
  for (const ev of events) {
    const key = ev.window_key;
    if (!key) continue;
    if (!map.has(key)) {
      map.set(key, {
        key,
        label: String(ev.window_label || key)
          .replace(' ', ' · ')
          .replace(/(\d{2}:\d{2})-(\d{2}:\d{2})/, '$1–$2'),
        sortTs: Number(ev.window_sort) || 0,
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
  }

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

function buildCsv(events) {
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
  for (const ev of events) {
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
  }

  return '\uFEFF' + lines.join('\r\n');
}

export async function GET(request) {
  const startedAt = performance.now();
  let outcome = 'error';
  let mode = 'summary';

  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
      outcome = 'unconfigured';
      return Response.json(
        { ok: false, error: 'Blob storage is not configured in this environment.' },
        { status: 503 }
      );
    }

    const url = new URL(request.url);
    const windowsParam = url.searchParams.get('windows') || url.searchParams.get('window') || '';
    const format = (url.searchParams.get('format') || '').toLowerCase();
    const includeEvents = url.searchParams.get('includeEvents') === '1';

    const requestedKeys = windowsParam
      .split(',')
      .map((s) => s.trim())
      .filter((s) => WINDOW_KEY_RE.test(s));

    let blobs = [];
    if (requestedKeys.length > 0) {
      const lists = await Promise.all(
        requestedKeys.map((key) => listAllBlobs(`${RESEARCH_PREFIX}${key}/`))
      );
      blobs = lists.flat();
    } else {
      blobs = await listAllBlobs(RESEARCH_PREFIX);
    }

    const events = await loadEventsForBlobs(blobs);

    if (format === 'csv' || (requestedKeys.length > 0 && format !== 'json')) {
      mode = 'csv';
      const csv = buildCsv(events);
      const sortedKeys = requestedKeys.length > 0 ? [...requestedKeys].sort() : ['all'];
      const suffix =
        sortedKeys.length === 1
          ? sortedKeys[0]
          : `${sortedKeys[0]}_to_${sortedKeys[sortedKeys.length - 1]}`;

      outcome = 'success';
      metric('research.export.requests', 1, { outcome, mode });
      return new Response(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="maincase-research-${suffix}.csv"`,
          'Cache-Control': 'no-store'
        }
      });
    }

    const windows = summarizeWindows(events);
    outcome = 'success';
    metric('research.export.requests', 1, { outcome, mode });

    return Response.json(
      {
        ok: true,
        totalEvents: events.length,
        windows,
        recent: events.slice(-10).reverse(),
        ...(includeEvents ? { events } : {})
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[api/export] GET failed:', err);
    metric('research.export.requests', 1, { outcome: 'error', mode });
    return Response.json({ ok: false, error: 'Failed to export research events.' }, { status: 500 });
  } finally {
    metric('research.export.duration_ms', Math.round(performance.now() - startedAt), {
      outcome,
      mode
    });
  }
}

export async function DELETE(request) {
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

    const url = new URL(request.url);
    const windowKey = (url.searchParams.get('window') || '').trim();
    if (!WINDOW_KEY_RE.test(windowKey)) {
      outcome = 'bad_request';
      return Response.json({ ok: false, error: 'Valid window parameter required.' }, { status: 400 });
    }

    const blobs = await listAllBlobs(`${RESEARCH_PREFIX}${windowKey}/`);
    if (blobs.length > 0) {
      await del(blobs.map((b) => b.url));
    }

    outcome = 'success';
    metric('research.export.requests', 1, { outcome, mode: 'delete' });
    return Response.json({ ok: true, window: windowKey, deletedBlobs: blobs.length });
  } catch (err) {
    console.error('[api/export] DELETE failed:', err);
    metric('research.export.requests', 1, { outcome: 'error', mode: 'delete' });
    return Response.json({ ok: false, error: 'Failed to delete 4-hour block.' }, { status: 500 });
  } finally {
    metric('research.export.duration_ms', Math.round(performance.now() - startedAt), {
      outcome,
      mode: 'delete'
    });
  }
}
