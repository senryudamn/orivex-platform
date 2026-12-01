import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Cloud,
  Download,
  RefreshCw,
  Search,
  Share2,
  ShieldAlert,
  Trophy,
  X,
} from 'lucide-react';
import type { RunnerRecord, RunnerStatus } from '../types/orivex';
import {
  formatClockWib,
  formatDuration,
  getRunnerTotalMs,
  getSegmentDurationSec,
  INITIAL_RUNNERS,
} from '../lib/isolationForest';
import {
  fetchRaceState,
  isSupabaseConfigured,
  subscribeRaceRealtime,
} from '../lib/supabase';

type CategoryFilter = 'ALL' | RunnerRecord['category'];
type StatusFilter = 'ALL' | RunnerStatus;
type ShareCardTheme = 'CARBON' | 'ORANGE' | 'SWISS';

const STATUS_META: Record<
  RunnerStatus,
  { label: string; badgeClass: string; shortLabel: string }
> = {
  FINISHED: {
    label: 'FINISHED VALID',
    shortLabel: 'VALID',
    badgeClass: 'border-ok text-ok bg-ok/10',
  },
  RACING: {
    label: 'DI LINTASAN',
    shortLabel: 'RACING',
    badgeClass: 'border-line-strong text-ink bg-elevated',
  },
  SAR_ALERT: {
    label: 'AI SAR ALERT',
    shortLabel: 'SAR ALERT',
    badgeClass: 'border-danger text-danger bg-danger/10',
  },
  MISSED_PUNCH: {
    label: 'MISSED PUNCH / DNF',
    shortLabel: 'DNF',
    badgeClass: 'border-brand text-brand-text bg-brand/10',
  },
};

function renderShareCardToCanvas(
  runner: RunnerRecord,
  rank: number | null,
  cardTheme: ShareCardTheme
): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const palette =
    cardTheme === 'ORANGE'
      ? {
          bg: '#FF4500',
          surface: '#E03D00',
          ink: '#0B0B0D',
          muted: '#2B140A',
          accent: '#FFFFFF',
          line: 'rgba(11,11,13,0.28)',
        }
      : cardTheme === 'SWISS'
        ? {
            bg: '#F6F5F2',
            surface: '#FFFFFF',
            ink: '#0B0B0D',
            muted: '#47474D',
            accent: '#FF4500',
            line: '#C8C5BC',
          }
        : {
            bg: '#0A0A0C',
            surface: '#141418',
            ink: '#F4F4F0',
            muted: '#A6A6AE',
            accent: '#FF551A',
            line: '#2A2A34',
          };

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, 968, 1808);

  ctx.fillStyle = palette.ink;
  ctx.font = '900 64px "Anton", Impact, sans-serif';
  ctx.fillText('ORIVEX.', 104, 158);

  ctx.fillStyle = palette.muted;
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('KALIURANG - MERAPI TRIAL 2026', 104, 206);
  ctx.fillText('OFFICIAL E-PUNCH RESULT', 640, 152);

  ctx.beginPath();
  ctx.moveTo(56, 250);
  ctx.lineTo(1024, 250);
  ctx.stroke();

  ctx.fillStyle = palette.accent;
  ctx.font = '900 180px "Anton", Impact, sans-serif';
  ctx.fillText(`#${runner.bib}`, 104, 460);

  ctx.fillStyle = palette.ink;
  ctx.font = '800 64px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(runner.name.toUpperCase(), 104, 560);

  ctx.fillStyle = palette.muted;
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.fillText(`${runner.club}  |  ${runner.category.replace('_', ' ')}`, 104, 622);

  ctx.fillStyle = palette.surface;
  ctx.fillRect(104, 700, 872, 300);
  ctx.strokeStyle = palette.line;
  ctx.strokeRect(104, 700, 872, 300);

  ctx.fillStyle = palette.muted;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText('TOTAL WAKTU TEMPUH', 152, 772);
  if (rank !== null) {
    ctx.fillStyle = palette.accent;
    ctx.fillText(`PERINGKAT #${rank}`, 720, 772);
  }

  const totalMs = getRunnerTotalMs(runner);
  ctx.fillStyle = palette.ink;
  ctx.font = '900 132px "JetBrains Mono", monospace';
  ctx.fillText(
    totalMs !== null ? formatDuration(totalMs / 1000) : STATUS_META[runner.status].shortLabel,
    152,
    930
  );

  const s1 = getSegmentDurationSec(runner, 'START', 'POS31');
  const s2 = getSegmentDurationSec(runner, 'POS31', 'POS32');
  const s3 = getSegmentDurationSec(runner, 'POS32', 'FINISH');

  const segs = [
    { label: 'SEG 01 / START -> POS 31 (+150m)', val: formatDuration(s1) },
    { label: 'SEG 02 / POS 31 -> POS 32 (+175m)', val: formatDuration(s2) },
    { label: 'SEG 03 / POS 32 -> FINISH (-305m)', val: formatDuration(s3) },
  ];

  ctx.fillStyle = palette.muted;
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('SPLIT-TIME TERVERIFIKASI RTC DS3231', 104, 1085);

  segs.forEach((seg, idx) => {
    const y = 1130 + idx * 135;
    ctx.fillStyle = palette.surface;
    ctx.fillRect(104, y, 872, 108);
    ctx.strokeStyle = palette.line;
    ctx.strokeRect(104, y, 872, 108);

    ctx.fillStyle = palette.muted;
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText(seg.label, 144, y + 64);

    ctx.fillStyle = palette.ink;
    ctx.font = '700 40px "JetBrains Mono", monospace';
    ctx.fillText(seg.val, 780, y + 68);
  });

  ctx.fillStyle = palette.ink;
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(
    `AI ISOLATION SCORE: ${runner.anomalyScore.toFixed(2)}  |  STATUS: ${STATUS_META[runner.status].label}`,
    104,
    1620
  );

  ctx.fillStyle = palette.muted;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('VERIFIED BY ORIVEX IP67 E-PUNCH + ESP-NOW + SUPABASE', 104, 1790);

  return canvas.toDataURL('image/png');
}

export const LeaderboardPage: React.FC = () => {
  const [runners, setRunners] = useState<RunnerRecord[]>(INITIAL_RUNNERS);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [realtimeActive, setRealtimeActive] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [selectedRunner, setSelectedRunner] = useState<RunnerRecord | null>(null);
  const [cardTheme, setCardTheme] = useState<ShareCardTheme>('CARBON');
  const [lastUpdated, setLastUpdated] = useState<string>(() =>
    new Date().toLocaleTimeString('id-ID', { hour12: false })
  );

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const state = await fetchRaceState();
      setRunners(state.runners);
      setLastUpdated(new Date().toLocaleTimeString('id-ID', { hour12: false }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal terhubung ke Supabase');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLeaderboard();

    if (!isSupabaseConfigured) return;
    const unsub = subscribeRaceRealtime({
      onStatusChange: (ok) => setRealtimeActive(ok),
      onDataChanged: () => {
        void loadLeaderboard();
      },
    });
    return () => unsub();
  }, [loadLeaderboard]);

  const rankedRunners = useMemo(() => {
    const orderWeight: Record<RunnerStatus, number> = {
      FINISHED: 0,
      RACING: 1,
      SAR_ALERT: 2,
      MISSED_PUNCH: 3,
    };

    const sorted = [...runners].sort((a, b) => {
      if (orderWeight[a.status] !== orderWeight[b.status]) {
        return orderWeight[a.status] - orderWeight[b.status];
      }
      const ta = getRunnerTotalMs(a) ?? Number.MAX_SAFE_INTEGER;
      const tb = getRunnerTotalMs(b) ?? Number.MAX_SAFE_INTEGER;
      return ta - tb;
    });

    const rankMap = new Map<string, number>();
    let currentRank = 1;
    for (const r of sorted) {
      if (r.status === 'FINISHED') {
        rankMap.set(r.bib, currentRank++);
      }
    }

    return { sorted, rankMap };
  }, [runners]);

  const filteredRunners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rankedRunners.sorted.filter((r) => {
      if (category !== 'ALL' && r.category !== category) return false;
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.bib.toLowerCase().includes(q) ||
        r.club.toLowerCase().includes(q)
      );
    });
  }, [rankedRunners, searchQuery, category, statusFilter]);

  const summary = useMemo(() => {
    const finished = runners.filter((r) => r.status === 'FINISHED').length;
    const racing = runners.filter((r) => r.status === 'RACING').length;
    const alerts = runners.filter((r) => r.status === 'SAR_ALERT').length;
    const dnf = runners.filter((r) => r.status === 'MISSED_PUNCH').length;
    return { finished, racing, alerts, dnf };
  }, [runners]);

  const handleDownloadCard = (runner: RunnerRecord) => {
    const rank = rankedRunners.rankMap.get(runner.bib) ?? null;
    const dataUrl = renderShareCardToCanvas(runner, rank, cardTheme);
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `ORIVEX_Finisher_BIB${runner.bib}_${cardTheme}.png`;
    link.click();
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategory('ALL');
    setStatusFilter('ALL');
  };

  return (
    <main className="bg-canvas pb-20">
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="border border-brand bg-brand px-2.5 py-0.5 font-bold text-[#0B0B0D]">
                  LIVE QR SCOREBOARD
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 font-bold ${
                    realtimeActive
                      ? 'border-ok text-ok bg-ok/10'
                      : 'border-line-strong text-muted bg-canvas'
                  }`}
                >
                  <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                  {realtimeActive ? 'SUPABASE REALTIME AKTIF' : 'MODE LOKAL OFFLINE'}
                </span>
                <span className="text-muted tabular-nums">UPDATE {lastUpdated} WIB</span>
              </div>
              <h1 className="mt-3 font-display text-[clamp(2.6rem,6.5vw,5rem)] uppercase leading-[0.9] tracking-tight text-ink">
                KALIURANG - MERAPI TRIAL 2026
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-muted">
                Papan hasil resmi yang dapat dipindai peserta dan juri dari QR Code Poster A1.
                Ketuk baris peserta mana pun untuk melihat detail split-time dan mengunduh kartu
                finisher PNG.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void loadLeaderboard()}
                className="inline-flex min-h-[44px] items-center gap-2 border border-line-strong bg-canvas px-4 font-mono text-xs font-bold text-ink hover:border-ink"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>REFRESH DATA</span>
              </button>
              <Link
                to="/console"
                className="inline-flex min-h-[44px] items-center gap-2 bg-brand px-5 font-mono text-xs font-bold uppercase text-[#0B0B0D] hover:brightness-110"
              >
                <span>KONSOL PANITIA</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 border border-line bg-canvas sm:grid-cols-4">
            <div className="border-b border-r border-line p-4 sm:border-b-0">
              <span className="font-mono text-[11px] text-muted">FINISH VALID</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-4xl text-ok tabular-nums">{summary.finished}</span>
                <span className="font-mono text-xs text-muted">/ {runners.length}</span>
              </div>
            </div>
            <div className="border-b border-line p-4 sm:border-b-0 sm:border-r">
              <span className="font-mono text-[11px] text-muted">DI LINTASAN</span>
              <div className="mt-1 font-display text-4xl text-ink tabular-nums">{summary.racing}</div>
            </div>
            <div className="border-r border-line p-4">
              <span className="font-mono text-[11px] text-muted">AI SAR ALERT</span>
              <div className="mt-1 font-display text-4xl text-danger tabular-nums">{summary.alerts}</div>
            </div>
            <div className="p-4">
              <span className="font-mono text-[11px] text-muted">MISSED PUNCH</span>
              <div className="mt-1 font-display text-4xl text-brand-text tabular-nums">{summary.dnf}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-8 sm:px-10">
        {errorMsg && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-danger bg-danger/10 px-4 py-3 font-mono text-xs text-danger">
            <span>Menampilkan data cadangan lokal ({errorMsg}).</span>
            <button
              type="button"
              onClick={() => void loadLeaderboard()}
              className="min-h-[34px] border border-danger px-3 font-bold hover:bg-danger hover:text-[#0B0B0D]"
            >
              COBA LAGI
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 border border-line bg-surface p-4 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <label htmlFor="runner-search" className="sr-only">
              Cari nama pelari, nomor BIB, atau klub
            </label>
            <input
              id="runner-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, BIB (01-12), atau klub..."
              className="min-h-[44px] w-full border border-line-strong bg-canvas pl-10 pr-3 font-mono text-xs text-ink placeholder:text-muted"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:col-span-4">
            {(['ALL', 'MEN_ELITE', 'WOMEN_ELITE', 'MAPALA_OPEN'] as CategoryFilter[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] border px-3 font-mono text-[11px] font-bold transition-colors ${
                  category === cat
                    ? 'border-ink bg-ink text-canvas'
                    : 'border-line bg-canvas text-ink hover:border-ink'
                }`}
              >
                {cat === 'ALL' ? 'SEMUA KELAS' : cat.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:col-span-4 lg:justify-end">
            {(['ALL', 'FINISHED', 'RACING', 'SAR_ALERT', 'MISSED_PUNCH'] as StatusFilter[]).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`min-h-[40px] border px-3 font-mono text-[11px] font-bold transition-colors ${
                    statusFilter === st
                      ? 'border-brand bg-brand text-[#0B0B0D]'
                      : 'border-line bg-canvas text-ink hover:border-ink'
                  }`}
                >
                  {st === 'ALL' ? 'ALL' : STATUS_META[st].shortLabel}
                </button>
              )
            )}
          </div>
        </div>

        {loading ? (
          <div className="mt-4 space-y-2 border border-line bg-surface p-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 animate-pulse bg-elevated" />
            ))}
          </div>
        ) : filteredRunners.length === 0 ? (
          <div className="mt-4 border border-line bg-surface px-6 py-14 text-center">
            <p className="font-display text-3xl uppercase text-ink">
              TIDAK ADA PESERTA YANG COCOK
            </p>
            <p className="mt-2 font-mono text-xs text-muted">
              Ubah kata kunci pencarian atau reset filter kelas dan status.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex min-h-[44px] items-center bg-brand px-5 font-mono text-xs font-bold text-[#0B0B0D]"
            >
              RESET SEMUA FILTER
            </button>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto border border-line bg-surface">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-elevated font-mono text-[11px] uppercase text-muted">
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">BIB</th>
                  <th className="px-4 py-3">Peserta &amp; Klub</th>
                  <th className="px-4 py-3">Pos 31</th>
                  <th className="px-4 py-3">Pos 32</th>
                  <th className="px-4 py-3">Total Waktu</th>
                  <th className="px-4 py-3">AI Score</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Kartu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-sm tabular-nums">
                {filteredRunners.map((runner) => {
                  const rank = rankedRunners.rankMap.get(runner.bib) ?? null;
                  const totalMs = getRunnerTotalMs(runner);
                  const seg1 = getSegmentDurationSec(runner, 'START', 'POS31');
                  const seg2 = getSegmentDurationSec(runner, 'POS31', 'POS32');
                  const meta = STATUS_META[runner.status];

                  return (
                    <tr key={runner.bib} className="transition-colors hover:bg-elevated/70">
                      <td className="px-4 py-3.5 font-display text-2xl text-ink">
                        {rank !== null ? (
                          <span className={rank <= 3 ? 'text-brand-text' : 'text-ink'}>
                            #{rank}
                          </span>
                        ) : (
                          <span className="font-mono text-xs text-muted">--</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-ink">
                        {runner.bib}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-ink">{runner.name}</div>
                        <div className="font-mono text-[11px] text-muted">
                          {runner.club} | {runner.category.replace('_', ' ')}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-ink">
                        {formatDuration(seg1)}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-ink">
                        {formatDuration(seg2)}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-sm font-bold text-ink">
                        {totalMs !== null ? formatDuration(totalMs / 1000) : '--:--'}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs">
                        <span
                          className={
                            runner.anomalyScore >= 0.6 ? 'font-bold text-danger' : 'text-muted'
                          }
                        >
                          {runner.anomalyScore.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-bold ${meta.badgeClass}`}
                        >
                          {runner.status === 'FINISHED' && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                          {runner.status === 'RACING' && <Clock className="h-3 w-3" aria-hidden="true" />}
                          {runner.status === 'SAR_ALERT' && <ShieldAlert className="h-3 w-3" aria-hidden="true" />}
                          {runner.status === 'MISSED_PUNCH' && <AlertTriangle className="h-3 w-3" aria-hidden="true" />}
                          <span>{meta.label}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedRunner(runner)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 border border-line-strong bg-canvas px-3 font-mono text-[11px] font-bold text-ink hover:border-brand hover:text-brand-text"
                        >
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>DETAIL</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedRunner && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="runner-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto border border-line-strong bg-surface p-6">
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-brand-text">
                  BIB #{selectedRunner.bib} | UID {selectedRunner.tagUid}
                </span>
                <h2 id="runner-modal-title" className="mt-1 font-display text-4xl uppercase text-ink">
                  {selectedRunner.name}
                </h2>
                <p className="font-mono text-xs text-muted">
                  {selectedRunner.club} | {selectedRunner.category.replace('_', ' ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRunner(null)}
                aria-label="Tutup detail peserta"
                className="flex h-11 w-11 items-center justify-center border border-line text-ink hover:border-brand"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 font-mono text-xs tabular-nums sm:grid-cols-4">
              {(['START', 'POS31', 'POS32', 'FINISH'] as const).map((st) => (
                <div key={st} className="border border-line bg-canvas p-3">
                  <span className="block text-[10px] text-muted">{st}</span>
                  <span className="mt-1 block font-bold text-ink">
                    {formatClockWib(selectedRunner.punches[st])}
                  </span>
                </div>
              ))}
            </div>

            {selectedRunner.flaggedSegment && (
              <div className="mt-4 border border-danger bg-danger/10 p-3 font-mono text-xs text-danger">
                CATATAN SISTEM: {selectedRunner.flaggedSegment} (Skor Isolation Forest:{' '}
                {selectedRunner.anomalyScore.toFixed(2)})
              </div>
            )}

            <div className="mt-6 border-t border-line pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-ink">
                  PILIH TEMA KARTU SHARE STORY (1080×1920 PNG)
                </span>
                {rankedRunners.rankMap.get(selectedRunner.bib) && (
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-brand-text">
                    <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                    RANK #{rankedRunners.rankMap.get(selectedRunner.bib)}
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'CARBON', label: 'CARBON DARK' },
                    { id: 'ORANGE', label: 'SAFETY ORANGE' },
                    { id: 'SWISS', label: 'SWISS PAPER' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCardTheme(t.id)}
                    className={`min-h-[42px] border font-mono text-[11px] font-bold ${
                      cardTheme === t.id
                        ? 'border-brand bg-brand text-[#0B0B0D]'
                        : 'border-line bg-canvas text-ink hover:border-ink'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleDownloadCard(selectedRunner)}
                className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 bg-ink font-mono text-xs font-bold uppercase tracking-wider text-canvas transition-opacity hover:opacity-90"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>UNDUH KARTU FINISHER PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};