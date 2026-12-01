// GET /api/esp32/time -> Sinkronisasi jam RTC DS3231 ESP32 dari Cloudflare Edge

export async function onRequestGet(): Promise<Response> {
  const nowMs = Date.now();
  const payload = {
    ok: true,
    unix_sec: Math.floor(nowMs / 1000),
    unix_ms: nowMs,
    iso_utc: new Date(nowMs).toISOString(),
    tz_offset_sec: 25200, // WIB (UTC+7)
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    },
  });
}