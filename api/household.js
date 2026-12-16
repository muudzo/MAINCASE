import { put, get } from '@vercel/blob';
import { metric } from '@vercel/functions';

const CODE_RE = /^[A-Z0-9]{4,12}$/;
const HOUSEHOLD_PREFIX = 'households/';

function sanitizeStr(val, maxLen) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeIdList(arr, maxItems) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const out = [];
  for (const item of arr.slice(0, maxItems)) {
    const clean = sanitizeStr(item, 48).replace(/[^a-zA-Z0-9_-]/g, '');
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

function sanitizeCustomItems(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .slice(0, 40)
    .map((it) => {
      if (!it || typeof it !== 'object') return null;
      const name = sanitizeStr(it.name, 60);
      if (!name) return null;
      return {
        id: sanitizeStr(it.id, 40) || `item_${Date.now().toString(36)}`,
        name,
        qty: sanitizeStr(it.qty, 24),
        addedBy: sanitizeStr(it.addedBy, 24) || 'Huishouden',
        checked: Boolean(it.checked)
      };
    })
    .filter(Boolean);
}

function isBlobConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

async function readHousehold(code) {
  try {
    const result = await get(`${HOUSEHOLD_PREFIX}${code}.json`, { access: 'private' });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const text = await new Response(result.stream).text();
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (_) {
    return null;
  }
}

export async function GET(request) {
  const startedAt = performance.now();
  let outcome = 'error';

  try {
    if (!isBlobConfigured()) {
      outcome = 'unconfigured';
      return Response.json(
        { ok: false, error: 'Remote household storage is not configured in this environment.' },
        { status: 503 }
      );
    }

    const url = new URL(request.url);
    const code = sanitizeStr(url.searchParams.get('code'), 16).toUpperCase();
    if (!CODE_RE.test(code)) {
      outcome = 'bad_request';
      return Response.json({ ok: false, error: 'Ongeldige huishoudcode.' }, { status: 400 });
    }

    const household = await readHousehold(code);
    if (!household) {
      outcome = 'not_found';
      return Response.json({ ok: false, error: 'Huishouden niet gevonden.' }, { status: 404 });
    }

    outcome = 'success';
    metric('household.requests', 1, { method: 'GET', outcome });
    return Response.json(
      { ok: true, household },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[api/household] GET failed:', err);
    metric('household.requests', 1, { method: 'GET', outcome: 'error' });
    return Response.json({ ok: false, error: 'Kon gedeelde lijst niet ophalen.' }, { status: 500 });
  } finally {
    metric('household.duration_ms', Math.round(performance.now() - startedAt), {
      method: 'GET',
      outcome
    });
  }
}

export async function POST(request) {
  const startedAt = performance.now();
  let outcome = 'error';

  try {
    if (!isBlobConfigured()) {
      outcome = 'unconfigured';
      return Response.json(
        { ok: false, error: 'Remote household storage is not configured in this environment.' },
        { status: 503 }
      );
    }

    const rawBody = await request.text();
    if (!rawBody || rawBody.length > 100000) {
      outcome = 'bad_request';
      return Response.json({ ok: false, error: 'Ongeldige payload.' }, { status: 400 });
    }

    let body;
    try {
      body = JSON.parse(rawBody);
    } catch (_) {
      outcome = 'bad_request';
      return Response.json({ ok: false, error: 'Ongeldige JSON.' }, { status: 400 });
    }

    const code = sanitizeStr(body.code, 16).toUpperCase();
    if (!CODE_RE.test(code)) {
      outcome = 'bad_request';
      return Response.json({ ok: false, error: 'Ongeldige huishoudcode.' }, { status: 400 });
    }

    const existing = await readHousehold(code);
    const nowIso = new Date().toISOString();
    const memberName = sanitizeStr(body.memberName, 24) || 'Huishouden';
    const membersSet = new Set(Array.isArray(existing && existing.members) ? existing.members : []);
    membersSet.add(memberName);

    const snapshot = {
      code,
      phaseId: sanitizeStr(body.phaseId, 16) || (existing && existing.phaseId) || 'fase-1',
      shoppingMealIds: sanitizeIdList(body.shoppingMealIds, 30),
      checkedProductIds: sanitizeIdList(body.checkedProductIds, 50),
      customHouseholdItems: sanitizeCustomItems(body.customHouseholdItems),
      selectedStore: body.selectedStore === 'jumbo' ? 'jumbo' : 'ah',
      members: Array.from(membersSet).slice(0, 10),
      updatedBy: memberName,
      updatedAt: nowIso
    };

    await put(`${HOUSEHOLD_PREFIX}${code}.json`, JSON.stringify(snapshot), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true
    });

    outcome = 'success';
    metric('household.requests', 1, { method: 'POST', outcome });
    return Response.json(
      { ok: true, household: snapshot },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[api/household] POST failed:', err);
    metric('household.requests', 1, { method: 'POST', outcome: 'error' });
    return Response.json({ ok: false, error: 'Kon gedeelde lijst niet opslaan.' }, { status: 500 });
  } finally {
    metric('household.duration_ms', Math.round(performance.now() - startedAt), {
      method: 'POST',
      outcome
    });
  }
}
