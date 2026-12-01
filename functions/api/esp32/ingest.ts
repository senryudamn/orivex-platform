// POST /api/esp32/ingest -> Terima data punch dari ESP32 via Wi-Fi & simpan ke Supabase

interface CloudflareEnv {
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  ORIVEX_ESP32_API_KEY?: string;
}

interface EventContext {
  request: Request;
  env: CloudflareEnv;
}

interface IngestBody {
  event_slug?: string;
  station_code?: string;
  runner_bib?: string;
  tag_uid?: string;
  timestamp_ms?: number;
  battery_mv?: number;
  dual_stored?: boolean;
}

const VALID_STATIONS = new Set(['START', 'POS31', 'POS32', 'FINISH']);

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-ORIVEX-KEY',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
  });
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context: EventContext): Promise<Response> {
  const { request, env } = context;

  // 1. Validasi API Key ESP32
  const expectedKey = env.ORIVEX_ESP32_API_KEY || 'ORIVEX-DEMO-2026';
  const providedKey = request.headers.get('X-ORIVEX-KEY') || '';
  if (providedKey !== expectedKey) {
    return jsonResponse({ ok: false, error: 'Unauthorized: X-ORIVEX-KEY tidak valid' }, 401);
  }

  const supabaseUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supabaseUrl || !serviceKey) {
    return jsonResponse(
      { ok: false, error: 'Server belum dikonfigurasi (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)' },
      500
    );
  }

  // 2. Parse & validasi payload JSON dari ESP32
  let body: IngestBody;
  try {
    body = (await request.json()) as IngestBody;
  } catch {
    return jsonResponse({ ok: false, error: 'Payload JSON tidak valid' }, 400);
  }

  const eventSlug = (body.event_slug || 'kaliurang-merapi-2026').trim();
  const stationCode = (body.station_code || '').trim().toUpperCase();
  const tagUid = (body.tag_uid || '').trim().toUpperCase();
  let runnerBib = (body.runner_bib || '').trim();
  const timestampMs =
    typeof body.timestamp_ms === 'number' && body.timestamp_ms > 1_600_000_000_000
      ? Math.round(body.timestamp_ms)
      : Date.now();

  if (!VALID_STATIONS.has(stationCode)) {
    return jsonResponse({ ok: false, error: 'station_code harus START, POS31, POS32, atau FINISH' }, 400);
  }
  if (!tagUid && !runnerBib) {
    return jsonResponse({ ok: false, error: 'Wajib menyertakan tag_uid atau runner_bib' }, 400);
  }

  const sbHeaders = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  // 3. Resolusi runner_bib dari tag_uid jika ESP32 hanya mengirim UID kartu
  if ((!runnerBib || runnerBib === 'AUTO') && tagUid) {
    const lookupRes = await fetch(
      `${supabaseUrl}/rest/v1/runners?event_slug=eq.${encodeURIComponent(eventSlug)}&tag_uid=eq.${encodeURIComponent(tagUid)}&select=bib`,
      { headers: sbHeaders }
    );
    const rows = (await lookupRes.json()) as Array<{ bib: string }>;
    if (!Array.isArray(rows) || rows.length === 0) {
      return jsonResponse(
        { ok: false, error: `UID ${tagUid} belum terdaftar di tabel runners`, tag_uid: tagUid },
        404
      );
    }
    runnerBib = rows[0].bib;
  }

  // 4. Upsert punch ke tabel public.punches (memicu Supabase Realtime otomatis!)
  const upsertRes = await fetch(
    `${supabaseUrl}/rest/v1/punches?on_conflict=event_slug,runner_bib,station_code`,
    {
      method: 'POST',
      headers: {
        ...sbHeaders,
        Prefer: 'resolution=merge-duplicates,return=representation',
      },
      body: JSON.stringify({
        event_slug: eventSlug,
        runner_bib: runnerBib,
        tag_uid: tagUid || `UID-${runnerBib}`,
        station_code: stationCode,
        timestamp_ms: timestampMs,
        source: 'CLOUD_ESP32',
        dual_stored: body.dual_stored ?? true,
      }),
    }
  );

  if (!upsertRes.ok) {
    const errText = await upsertRes.text();
    return jsonResponse({ ok: false, error: `Supabase punch error: ${errText}` }, 502);
  }

  // 5. Verifikasi cepat status peserta (jika FINISH -> cek apakah START, POS31, POS32 lengkap)
  const allPunchesRes = await fetch(
    `${supabaseUrl}/rest/v1/punches?event_slug=eq.${encodeURIComponent(eventSlug)}&runner_bib=eq.${encodeURIComponent(runnerBib)}&select=station_code`,
    { headers: sbHeaders }
  );
  const punchList = (await allPunchesRes.json()) as Array<{ station_code: string }>;
  const hitSet = new Set(Array.isArray(punchList) ? punchList.map((p) => p.station_code) : []);

  let nextStatus: 'RACING' | 'FINISHED' | 'MISSED_PUNCH' = 'RACING';
  let flaggedSegment: string | null = null;
  if (hitSet.has('FINISH')) {
    const missing = ['START', 'POS31', 'POS32'].filter((s) => !hitSet.has(s));
    if (missing.length > 0) {
      nextStatus = 'MISSED_PUNCH';
      flaggedSegment = `${missing.join(', ')} (TERLEWAT)`;
    } else {
      nextStatus = 'FINISHED';
    }
  }

  await fetch(
    `${supabaseUrl}/rest/v1/runners?event_slug=eq.${encodeURIComponent(eventSlug)}&bib=eq.${encodeURIComponent(runnerBib)}`,
    {
      method: 'PATCH',
      headers: sbHeaders,
      body: JSON.stringify({
        status: nextStatus,
        flagged_segment: flaggedSegment,
        updated_at: new Date().toISOString(),
      }),
    }
  );

  // 6. Opsional: perbarui telemetri tegangan baterai stasiun
  if (typeof body.battery_mv === 'number' && body.battery_mv >= 3000 && body.battery_mv <= 4350) {
    const volt = Number((body.battery_mv / 1000).toFixed(2));
    const pct = Math.max(0, Math.min(100, Math.round(((volt - 3.3) / (4.2 - 3.3)) * 100)));
    await fetch(
      `${supabaseUrl}/rest/v1/stations?event_slug=eq.${encodeURIComponent(eventSlug)}&code=eq.${encodeURIComponent(stationCode)}`,
      {
        method: 'PATCH',
        headers: sbHeaders,
        body: JSON.stringify({
          battery_voltage: volt,
          battery_pct: pct,
          is_online: true,
          last_sync_iso: new Date().toISOString(),
        }),
      }
    );
  }

  return jsonResponse({
    ok: true,
    runner_bib: runnerBib,
    station_code: stationCode,
    status: nextStatus,
    timestamp_ms: timestampMs,
  });
}