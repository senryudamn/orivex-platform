-- ============================================================================
-- ORIVEX SEED DATA: KALIURANG - MERAPI TRIAL 2026
-- Anchor waktu lomba: 2026-12-18T08:00:00+07:00 = 1797555600000 ms
-- ============================================================================

insert into public.events (slug, name, location, status, started_at_ms)
values (
  'kaliurang-merapi-2026',
  'Kaliurang - Merapi Trial 2026',
  'Kaliurang, Sleman, D.I. Yogyakarta',
  'LIVE',
  1797555600000
)
on conflict (slug) do update set
  name = excluded.name,
  status = excluded.status;

-- 4 Stasiun Kontrol
insert into public.stations (
  id, event_slug, code, name, elevation_m, battery_pct, battery_voltage,
  rtc_drift_ppm, last_sync_iso, is_online, coord_x, coord_y
) values
  ('st-start',  'kaliurang-merapi-2026', 'START',  'Gerbang Kaliurang',         890,  98, 4.16, 1.40, '2026-12-18T07:00:00+07:00', true, 14, 74),
  ('st-31',     'kaliurang-merapi-2026', 'POS31',  'Punggung Bukit Plawangan', 1040,  94, 4.08, 1.70, '2026-12-18T07:00:00+07:00', true, 40, 48),
  ('st-32',     'kaliurang-merapi-2026', 'POS32',  'Sadel Hutan Merapi',       1215,  91, 4.01, 1.90, '2026-12-18T07:00:00+07:00', true, 69, 24),
  ('st-finish', 'kaliurang-merapi-2026', 'FINISH', 'Basecamp Readout Finish',   910, 100, 4.20, 0.80, '2026-12-18T07:00:00+07:00', true, 87, 66)
on conflict (id) do update set
  battery_pct = excluded.battery_pct,
  battery_voltage = excluded.battery_voltage,
  is_online = excluded.is_online;

-- 12 Peserta Simulasi (Ganti tag_uid sesuai UID gelang fisik kamu saat demo!)
insert into public.runners (
  event_slug, bib, name, club, tag_uid, category, status, anomaly_score, flagged_segment
) values
  ('kaliurang-merapi-2026', '01', 'Raka Pratama',    'MAPALA UNY',       '04A1B2C301', 'MEN_ELITE',   'FINISHED',     0.38, null),
  ('kaliurang-merapi-2026', '02', 'Nadia Kusuma',    'PALAPA UII',       '04A1B2C302', 'WOMEN_ELITE', 'FINISHED',     0.41, null),
  ('kaliurang-merapi-2026', '03', 'Dimas Wijaya',    'MAPAGAMA UGM',     '04A1B2C303', 'MEN_ELITE',   'FINISHED',     0.43, null),
  ('kaliurang-merapi-2026', '04', 'Siti Rahmawati',  'WANADRI JOGJA',    '04A1B2C304', 'WOMEN_ELITE', 'FINISHED',     0.44, null),
  ('kaliurang-merapi-2026', '05', 'Fajar Nugroho',   'FONI DIY',         '04A1B2C305', 'MEN_ELITE',   'FINISHED',     0.46, null),
  ('kaliurang-merapi-2026', '06', 'Alya Putri',      'MAPALA UPNVY',     '04A1B2C306', 'MAPALA_OPEN', 'FINISHED',     0.49, null),
  ('kaliurang-merapi-2026', '07', 'Bima Santoso',    'KPA MERAPI',       '04A1B2C307', 'MAPALA_OPEN', 'SAR_ALERT',    0.81, 'POS31->POS32'),
  ('kaliurang-merapi-2026', '08', 'Bagas Saputra',   'ALTI SLEMAN',      '04A1B2C308', 'MEN_ELITE',   'RACING',       0.42, null),
  ('kaliurang-merapi-2026', '09', 'Hendra Gunawan',  'TRAIL RUN BANTUL', '04A1B2C309', 'MAPALA_OPEN', 'MISSED_PUNCH', 0.52, 'POS31 (TERLEWAT)'),
  ('kaliurang-merapi-2026', '10', 'Larasati Dewi',   'PALAPA UII',       '04A1B2C310', 'WOMEN_ELITE', 'RACING',       0.45, null),
  ('kaliurang-merapi-2026', '11', 'Yoga Mahendra',   'MAPALA UNY',       '04A1B2C311', 'MAPALA_OPEN', 'FINISHED',     0.48, null),
  ('kaliurang-merapi-2026', '12', 'Tania Maharani',  'SISPALA JOGJA',    '04A1B2C312', 'WOMEN_ELITE', 'RACING',       0.43, null)
on conflict (event_slug, bib) do update set
  status = excluded.status,
  anomaly_score = excluded.anomaly_score,
  flagged_segment = excluded.flagged_segment;

-- Bersihkan punch lama untuk event demo ini lalu isi baseline bersih
delete from public.punches where event_slug = 'kaliurang-merapi-2026';

insert into public.punches (event_slug, runner_bib, tag_uid, station_code, timestamp_ms, source, dual_stored) values
  -- #01 Raka Pratama
  ('kaliurang-merapi-2026', '01', '04A1B2C301', 'START',  1797555600000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '01', '04A1B2C301', 'POS31',  1797556265000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '01', '04A1B2C301', 'POS32',  1797557145000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '01', '04A1B2C301', 'FINISH', 1797557695000, 'SIMULATOR', true),
  -- #02 Nadia Kusuma
  ('kaliurang-merapi-2026', '02', '04A1B2C302', 'START',  1797555660000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '02', '04A1B2C302', 'POS31',  1797556358000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '02', '04A1B2C302', 'POS32',  1797557288000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '02', '04A1B2C302', 'FINISH', 1797557860000, 'SIMULATOR', true),
  -- #03 Dimas Wijaya
  ('kaliurang-merapi-2026', '03', '04A1B2C303', 'START',  1797555720000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '03', '04A1B2C303', 'POS31',  1797556430000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '03', '04A1B2C303', 'POS32',  1797557385000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '03', '04A1B2C303', 'FINISH', 1797557975000, 'SIMULATOR', true),
  -- #04 Siti Rahmawati
  ('kaliurang-merapi-2026', '04', '04A1B2C304', 'START',  1797555780000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '04', '04A1B2C304', 'POS31',  1797556525000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '04', '04A1B2C304', 'POS32',  1797557510000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '04', '04A1B2C304', 'FINISH', 1797558130000, 'SIMULATOR', true),
  -- #05 Fajar Nugroho
  ('kaliurang-merapi-2026', '05', '04A1B2C305', 'START',  1797555840000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '05', '04A1B2C305', 'POS31',  1797556590000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '05', '04A1B2C305', 'POS32',  1797557615000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '05', '04A1B2C305', 'FINISH', 1797558255000, 'SIMULATOR', true),
  -- #06 Alya Putri
  ('kaliurang-merapi-2026', '06', '04A1B2C306', 'START',  1797555900000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '06', '04A1B2C306', 'POS31',  1797556690000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '06', '04A1B2C306', 'POS32',  1797557765000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '06', '04A1B2C306', 'FINISH', 1797558440000, 'SIMULATOR', true),
  -- #07 Bima Santoso (SAR ALERT: terhenti setelah POS31)
  ('kaliurang-merapi-2026', '07', '04A1B2C307', 'START',  1797555960000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '07', '04A1B2C307', 'POS31',  1797556740000, 'SIMULATOR', true),
  -- #08 Bagas Saputra (RACING menuju FINISH)
  ('kaliurang-merapi-2026', '08', '04A1B2C308', 'START',  1797556800000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '08', '04A1B2C308', 'POS31',  1797557535000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '08', '04A1B2C308', 'POS32',  1797558490000, 'SIMULATOR', true),
  -- #09 Hendra Gunawan (MISSED_PUNCH: sengaja lewati POS31)
  ('kaliurang-merapi-2026', '09', '04A1B2C309', 'START',  1797556020000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '09', '04A1B2C309', 'POS32',  1797557340000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '09', '04A1B2C309', 'FINISH', 1797557910000, 'SIMULATOR', true),
  -- #10 Larasati Dewi
  ('kaliurang-merapi-2026', '10', '04A1B2C310', 'START',  1797557100000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '10', '04A1B2C310', 'POS31',  1797557855000, 'SIMULATOR', true),
  -- #11 Yoga Mahendra
  ('kaliurang-merapi-2026', '11', '04A1B2C311', 'START',  1797556080000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '11', '04A1B2C311', 'POS31',  1797556885000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '11', '04A1B2C311', 'POS32',  1797557940000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '11', '04A1B2C311', 'FINISH', 1797558585000, 'SIMULATOR', true),
  -- #12 Tania Maharani
  ('kaliurang-merapi-2026', '12', '04A1B2C312', 'START',  1797557400000, 'SIMULATOR', true),
  ('kaliurang-merapi-2026', '12', '04A1B2C312', 'POS31',  1797558130000, 'SIMULATOR', true);

-- Seed 1 Early SAR Alert awal untuk #07
insert into public.ai_alerts (
  id, event_slug, runner_bib, runner_name, segment, anomaly_score, elapsed_sec, expected_sec, severity, acknowledged
) values (
  'sar-07', 'kaliurang-merapi-2026', '07', 'Bima Santoso', 'POS31->POS32', 0.81, 2340, 960, 'CRITICAL_SAR', false
)
on conflict (id) do update set
  anomaly_score = excluded.anomaly_score,
  acknowledged = false;