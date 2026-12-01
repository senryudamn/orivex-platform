import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AIAlertEvent,
  PunchRecord,
  RunnerRecord,
  RunnerStatus,
  StationCode,
  StationNode,
} from '../types/orivex';
import { INITIAL_RUNNERS, INITIAL_STATIONS } from './isolationForest';

export const DEFAULT_EVENT_SLUG = 'kaliurang-merapi-2026';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export const isSupabaseConfigured: boolean =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('YOUR_PROJECT_ID') &&
  !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
      realtime: { params: { eventsPerSecond: 10 } },
    })
  : null;

interface DbStationRow {
  id: string;
  code: StationCode;
  name: string;
  elevation_m: number;
  battery_pct: number;
  battery_voltage: number;
  rtc_drift_ppm: number;
  last_sync_iso: string;
  is_online: boolean;
  coord_x: number;
  coord_y: number;
}

interface DbRunnerRow {
  bib: string;
  name: string;
  club: string;
  tag_uid: string;
  category: RunnerRecord['category'];
  status: RunnerStatus;
  anomaly_score: number;
  flagged_segment: string | null;
}

interface DbPunchRow {
  id: string;
  runner_bib: string;
  tag_uid: string;
  station_code: StationCode;
  timestamp_ms: number;
  source: PunchRecord['source'];
  dual_stored: boolean;
}

interface DbAlertRow {
  id: string;
  acknowledged: boolean;
}

export interface HydratedRaceState {
  stations: StationNode[];
  runners: RunnerRecord[];
  acknowledgedMap: Record<string, boolean>;
  fromCloud: boolean;
}

/**
 * Mengambil state lomba lengkap dari Supabase.
 * Jika Supabase belum dikonfigurasi, mengembalikan data lokal agar demo tetap berjalan 100%.
 */
export async function fetchRaceState(
  eventSlug = DEFAULT_EVENT_SLUG
): Promise<HydratedRaceState> {
  if (!supabase) {
    return {
      stations: INITIAL_STATIONS,
      runners: INITIAL_RUNNERS,
      acknowledgedMap: {},
      fromCloud: false,
    };
  }

  const [stRes, runRes, punchRes, alertRes] = await Promise.all([
    supabase
      .from('stations')
      .select('*')
      .eq('event_slug', eventSlug)
      .order('elevation_m', { ascending: true }),
    supabase
      .from('runners')
      .select('*')
      .eq('event_slug', eventSlug)
      .order('bib', { ascending: true }),
    supabase
      .from('punches')
      .select('*')
      .eq('event_slug', eventSlug)
      .order('timestamp_ms', { ascending: true }),
    supabase.from('ai_alerts').select('id, acknowledged').eq('event_slug', eventSlug),
  ]);

  if (stRes.error) throw new Error(`Gagal memuat stasiun: ${stRes.error.message}`);
  if (runRes.error) throw new Error(`Gagal memuat pelari: ${runRes.error.message}`);
  if (punchRes.error) throw new Error(`Gagal memuat punch: ${punchRes.error.message}`);

  const stRows = (stRes.data ?? []) as DbStationRow[];
  const runRows = (runRes.data ?? []) as DbRunnerRow[];
  const punchRows = (punchRes.data ?? []) as DbPunchRow[];
  const alertRows = (alertRes.data ?? []) as DbAlertRow[];

  // Urutkan sesuai urutan lintasan resmi: START -> POS31 -> POS32 -> FINISH
  const codeOrder: Record<StationCode, number> = { START: 0, POS31: 1, POS32: 2, FINISH: 3 };
  const stations: StationNode[] =
    stRows.length > 0
      ? stRows
          .map((s) => ({
            id: s.id,
            code: s.code,
            name: s.name,
            elevationM: Number(s.elevation_m),
            batteryPct: Number(s.battery_pct),
            batteryVoltage: Number(s.battery_voltage),
            rtcDriftPpm: Number(s.rtc_drift_ppm),
            lastSyncIso: s.last_sync_iso,
            isOnline: Boolean(s.is_online),
            coords: { x: Number(s.coord_x), y: Number(s.coord_y) },
          }))
          .sort((a, b) => codeOrder[a.code] - codeOrder[b.code])
      : INITIAL_STATIONS;

  const punchByBib = new Map<string, Partial<Record<StationCode, number>>>();
  for (const p of punchRows) {
    const existing = punchByBib.get(p.runner_bib) ?? {};
    existing[p.station_code] = Number(p.timestamp_ms);
    punchByBib.set(p.runner_bib, existing);
  }

  const runners: RunnerRecord[] =
    runRows.length > 0
      ? runRows.map((r) => ({
          bib: r.bib,
          name: r.name,
          club: r.club,
          tagUid: r.tag_uid,
          category: r.category,
          status: r.status,
          anomalyScore: Number(r.anomaly_score),
          flaggedSegment: r.flagged_segment ?? undefined,
          punches: punchByBib.get(r.bib) ?? {},
        }))
      : INITIAL_RUNNERS;

  const acknowledgedMap: Record<string, boolean> = {};
  for (const al of alertRows) {
    acknowledgedMap[al.id] = Boolean(al.acknowledged);
  }

  return { stations, runners, acknowledgedMap, fromCloud: true };
}

/**
 * Menyimpan peristiwa punch ke Supabase + memperbarui status/skor pelari.
 */
export async function pushPunchToCloud(params: {
  bib: string;
  tagUid: string;
  stationCode: StationCode;
  timestampMs: number;
  source: PunchRecord['source'];
  status: RunnerStatus;
  anomalyScore: number;
  flaggedSegment?: string;
  eventSlug?: string;
}): Promise<void> {
  if (!supabase) return;
  const eventSlug = params.eventSlug ?? DEFAULT_EVENT_SLUG;

  const [punchRes, runnerRes] = await Promise.all([
    supabase.from('punches').upsert(
      {
        event_slug: eventSlug,
        runner_bib: params.bib,
        tag_uid: params.tagUid,
        station_code: params.stationCode,
        timestamp_ms: Math.round(params.timestampMs),
        source: params.source,
        dual_stored: true,
      },
      { onConflict: 'event_slug,runner_bib,station_code' }
    ),
    supabase
      .from('runners')
      .update({
        status: params.status,
        anomaly_score: params.anomalyScore,
        flagged_segment: params.flaggedSegment ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('event_slug', eventSlug)
      .eq('bib', params.bib),
  ]);

  if (punchRes.error) throw new Error(punchRes.error.message);
  if (runnerRes.error) throw new Error(runnerRes.error.message);
}

/**
 * Memperbarui timestamp sinkronisasi ESP-NOW seluruh stasiun di Supabase.
 */
export async function syncStationsCloud(
  lastSyncIso: string,
  eventSlug = DEFAULT_EVENT_SLUG
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('stations')
    .update({ last_sync_iso: lastSyncIso, is_online: true })
    .eq('event_slug', eventSlug);
  if (error) throw new Error(error.message);
}

/**
 * Menyimpan konfirmasi pengiriman tim SAR (Early SAR Dispatch).
 */
export async function acknowledgeAlertCloud(
  alert: AIAlertEvent,
  acknowledged: boolean,
  eventSlug = DEFAULT_EVENT_SLUG
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('ai_alerts').upsert(
    {
      id: alert.id,
      event_slug: eventSlug,
      runner_bib: alert.runnerBib,
      runner_name: alert.runnerName,
      segment: alert.segment,
      anomaly_score: alert.anomalyScore,
      elapsed_sec: alert.elapsedSec,
      expected_sec: alert.expectedSec,
      severity: alert.severity,
      acknowledged,
    },
    { onConflict: 'id' }
  );
  if (error) throw new Error(error.message);
}

/**
 * Mengembalikan data lomba di Supabase ke baseline demo awal (12 pelari & 4 pos).
 */
export async function resetCloudDemoData(eventSlug = DEFAULT_EVENT_SLUG): Promise<void> {
  if (!supabase) return;

  await supabase.from('punches').delete().eq('event_slug', eventSlug);
  await supabase.from('ai_alerts').delete().eq('event_slug', eventSlug);

  const punchRows: Array<{
    event_slug: string;
    runner_bib: string;
    tag_uid: string;
    station_code: StationCode;
    timestamp_ms: number;
    source: PunchRecord['source'];
    dual_stored: boolean;
  }> = [];

  for (const r of INITIAL_RUNNERS) {
    await supabase
      .from('runners')
      .update({
        status: r.status,
        anomaly_score: r.anomalyScore,
        flagged_segment: r.flaggedSegment ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('event_slug', eventSlug)
      .eq('bib', r.bib);

    for (const [st, ts] of Object.entries(r.punches)) {
      if (typeof ts === 'number') {
        punchRows.push({
          event_slug: eventSlug,
          runner_bib: r.bib,
          tag_uid: r.tagUid,
          station_code: st as StationCode,
          timestamp_ms: ts,
          source: 'SIMULATOR',
          dual_stored: true,
        });
      }
    }
  }

  if (punchRows.length > 0) {
    const { error } = await supabase.from('punches').insert(punchRows);
    if (error) throw new Error(error.message);
  }
}

export interface RealtimePunchPayload {
  runnerBib: string;
  stationCode: StationCode;
  timestampMs: number;
  source: PunchRecord['source'];
}

/**
 * Berlangganan pembaruan Supabase Realtime WebSocket untuk tabel punches, runners, stations, dan ai_alerts.
 */
export function subscribeRaceRealtime(handlers: {
  onPunchReceived?: (p: RealtimePunchPayload) => void;
  onDataChanged: () => void;
  onStatusChange?: (connected: boolean) => void;
  eventSlug?: string;
}): () => void {
  if (!supabase) {
    handlers.onStatusChange?.(false);
    return () => {};
  }

  const eventSlug = handlers.eventSlug ?? DEFAULT_EVENT_SLUG;
  const channel: RealtimeChannel = supabase
    .channel(`orivex-live-${eventSlug}-${Math.random().toString(36).slice(2, 7)}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'punches',
        filter: `event_slug=eq.${eventSlug}`,
      },
      (payload) => {
        const row = payload.new as Partial<DbPunchRow> | null;
        if (row?.runner_bib && row?.station_code && row?.timestamp_ms) {
          handlers.onPunchReceived?.({
            runnerBib: row.runner_bib,
            stationCode: row.station_code,
            timestampMs: Number(row.timestamp_ms),
            source: row.source ?? 'CLOUD_ESP32',
          });
        }
        handlers.onDataChanged();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'runners', filter: `event_slug=eq.${eventSlug}` },
      () => handlers.onDataChanged()
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'stations', filter: `event_slug=eq.${eventSlug}` },
      () => handlers.onDataChanged()
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'ai_alerts', filter: `event_slug=eq.${eventSlug}` },
      () => handlers.onDataChanged()
    )
    .subscribe((status) => {
      handlers.onStatusChange?.(status === 'SUBSCRIBED');
    });

  return () => {
    supabase.removeChannel(channel);
  };
}