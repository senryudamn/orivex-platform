-- ============================================================================
-- ORIVEX TIMING & AI SAFETY PLATFORM - SUPABASE POSTGRESQL SCHEMA
-- Jalankan seluruh file ini di Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Tabel Event Lomba
create table if not exists public.events (
  slug text primary key,
  name text not null,
  location text not null,
  status text not null default 'LIVE',
  started_at_ms bigint not null,
  created_at timestamptz not null default now()
);

-- 2. Tabel Stasiun Kontrol (START, POS31, POS32, FINISH)
create table if not exists public.stations (
  id text primary key,
  event_slug text not null references public.events(slug) on delete cascade,
  code text not null check (code in ('START', 'POS31', 'POS32', 'FINISH')),
  name text not null,
  elevation_m integer not null default 0,
  battery_pct integer not null default 100,
  battery_voltage numeric(4,2) not null default 4.20,
  rtc_drift_ppm numeric(4,2) not null default 1.50,
  last_sync_iso timestamptz not null default now(),
  is_online boolean not null default true,
  coord_x integer not null default 50,
  coord_y integer not null default 50,
  unique (event_slug, code)
);

-- 3. Tabel Peserta & Gelang RFID (NTAG215 / MIFARE 1K)
create table if not exists public.runners (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null references public.events(slug) on delete cascade,
  bib text not null,
  name text not null,
  club text not null,
  tag_uid text not null,
  category text not null check (category in ('MEN_ELITE', 'WOMEN_ELITE', 'MAPALA_OPEN')),
  status text not null default 'RACING' check (status in ('RACING', 'FINISHED', 'MISSED_PUNCH', 'SAR_ALERT')),
  anomaly_score numeric(4,2) not null default 0.40,
  flagged_segment text,
  updated_at timestamptz not null default now(),
  unique (event_slug, bib),
  unique (event_slug, tag_uid)
);

-- 4. Tabel Log Punch (1 baris unik per pelari per pos kontrol)
create table if not exists public.punches (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null references public.events(slug) on delete cascade,
  runner_bib text not null,
  tag_uid text not null,
  station_code text not null check (station_code in ('START', 'POS31', 'POS32', 'FINISH')),
  timestamp_ms bigint not null,
  source text not null default 'SIMULATOR' check (source in ('SIMULATOR', 'USB_SERIAL', 'CLOUD_ESP32')),
  dual_stored boolean not null default true,
  created_at timestamptz not null default now(),
  unique (event_slug, runner_bib, station_code)
);

-- 5. Tabel Early SAR Alert (AI Isolation Forest)
create table if not exists public.ai_alerts (
  id text primary key,
  event_slug text not null references public.events(slug) on delete cascade,
  runner_bib text not null,
  runner_name text not null,
  segment text not null,
  anomaly_score numeric(4,2) not null,
  elapsed_sec integer not null,
  expected_sec integer not null,
  severity text not null check (severity in ('WARNING', 'CRITICAL_SAR')),
  acknowledged boolean not null default false,
  created_at timestamptz not null default now()
);

-- Indeks performa untuk pembacaan cepat di Leaderboard & Edge Function ESP32
create index if not exists idx_punches_event_bib on public.punches(event_slug, runner_bib);
create index if not exists idx_runners_event_uid on public.runners(event_slug, tag_uid);
create index if not exists idx_alerts_event on public.ai_alerts(event_slug);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Catatan: Untuk prototipe lomba, kebijakan anon baca/tulis diaktifkan agar
-- Konsol & Leaderboard langsung jalan tanpa login. Saat produksi komersial,
-- batasi operasi INSERT/UPDATE hanya untuk role authenticated / service_role.
-- ============================================================================
alter table public.events enable row level security;
alter table public.stations enable row level security;
alter table public.runners enable row level security;
alter table public.punches enable row level security;
alter table public.ai_alerts enable row level security;

drop policy if exists "orivex_public_events" on public.events;
create policy "orivex_public_events" on public.events for all using (true) with check (true);

drop policy if exists "orivex_public_stations" on public.stations;
create policy "orivex_public_stations" on public.stations for all using (true) with check (true);

drop policy if exists "orivex_public_runners" on public.runners;
create policy "orivex_public_runners" on public.runners for all using (true) with check (true);

drop policy if exists "orivex_public_punches" on public.punches;
create policy "orivex_public_punches" on public.punches for all using (true) with check (true);

drop policy if exists "orivex_public_alerts" on public.ai_alerts;
create policy "orivex_public_alerts" on public.ai_alerts for all using (true) with check (true);

-- ============================================================================
-- AKTIVASI SUPABASE REALTIME PUBLICATION (IDEMPOTENT)
-- ============================================================================
do $$
declare
  tbl text;
begin
  foreach tbl in array array['stations', 'runners', 'punches', 'ai_alerts']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;