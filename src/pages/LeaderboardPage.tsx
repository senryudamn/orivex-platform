import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Download,
  RefreshCw,
  Search,
  Share2,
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
import { useTheme } from '../context/ThemeContext';
import LatticeLoader from '../components/reactbits/LatticeLoader';
import StatusMark, { type StatusMarkStatus } from '../components/reactbits/StatusMark';
import CountUp from '../components/reactbits/CountUp';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import ElectricBorder from '../components/reactbits/ElectricBorder';
import RubberSegment, { type RubberSegmentItem } from '../components/reactbits/RubberSegment';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import TiltedCard, { TiltedCardLayer } from '../components/reactbits/TiltedCard';
import Magnet from '../components/reactbits/Magnet';

type CategoryFilter = 'ALL' | RunnerRecord['category'];
type StatusFilter = 'ALL' | RunnerStatus;
type ShareCardTheme = 'CARBON' | 'ORANGE' | 'SWISS';

const STATUS_META: Record<
  RunnerStatus,
  {
    label: string;
    badgeClass: string;
    shortLabel: string;
    markStatus: StatusMarkStatus;
    markColor: string;
  }
> = {
  FINISHED: {
    label: 'FINISHED VALID',
    shortLabel: 'VALID',
    badgeClass: 'border-ok text-ok bg-ok/10',
    markStatus: 'done',
    markColor: 'var(--status-ok)',
  },
  RACING: {
    label: 'DI LINTASAN',
    shortLabel: 'RACING',
    badgeClass: 'border-line-strong text-ink bg-elevated',
    markStatus: 'running',
    markColor: 'var(--text-primary)',
  },
  SAR_ALERT: {
    label: 'AI SAR ALERT',
    shortLabel: 'SAR ALERT',
    badgeClass: 'border-danger text-danger bg-danger/10',
    markStatus: 'failed',
    markColor: 'var(--status-err)',
  },
  MISSED_PUNCH: {
    label: 'MISSED PUNCH / DNF',
    shortLabel: 'DNF',
    badgeClass: 'border-brand text-brand-text bg-brand/10',
    markStatus: 'cancelled',
    markColor: 'var(--accent-orange-text)',
  },
};

const CATEGORY_ITEMS: RubberSegmentItem[] = [
  { value: 'ALL', label: 'SEMUA KELAS' },
  { value: 'MEN_ELITE', label: 'MEN ELITE' },
  { value: 'WOMEN_ELITE', label: 'WOMEN ELITE' },
  { value: 'MAPALA_OPEN', label: 'MAPALA OPEN' },
];

const STATUS_ITEMS: RubberSegmentItem[] = [
  { value: 'ALL', label: 'ALL' },
  { value: 'FINISHED', label: 'VALID' },
  { value: 'RACING', label: 'RACING' },
  { value: 'SAR_ALERT', label: 'SAR' },
  { value: 'MISSED_PUNCH', label: 'DNF' },
];

const SHARE_THEME_ITEMS: RubberSegmentItem[] = [
  { value: 'CARBON', label: 'CARBON DARK' },
  { value: 'ORANGE', label: 'SAFETY ORANGE' },
  { value: 'SWISS', label: 'SWISS PAPER' },
];

function getSharePalette(cardTheme: ShareCardTheme) {
  if (cardTheme === 'ORANGE') {
    return {
      bg: '#FF4500',
      surface: '#E03D00',
      ink: '#0B0B0D',
      muted: '#2B140A',
      accent: '#FFFFFF',
      line: 'rgba(11,11,13,0.28)',
    };
  }
  if (cardTheme === 'SWISS') {
    return {
      bg: '#F6F5F2',
      surface: '#FFFFFF',
      ink: '#0B0B0D',
      muted: '#47474D',
      accent: '#FF4500',
      line: '#C8C5BC',
    };
  }
  return {
    bg: '#0A0A0C',
    surface: '#141418',
    ink: '#F4F4F0',
    muted: '#A6A6AE',
    accent: '#FF551A',
    line: '#2A2A34',
  };
}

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

  const palette = getSharePalette(cardTheme);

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
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const signalHex = isLight ? '#ff4500' : '#ff551a';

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

  const previewPalette = getSharePalette(cardTheme);
  const selectedRank = selectedRunner ? (rankedRunners.rankMap.get(selectedRunner.bib) ?? null) : null;
  const selectedTotalMs = selectedRunner ? getRunnerTotalMs(selectedRunner) : null;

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
                  className={`inline-flex items-center border px-2.5 py-1 font-bold ${
                    realtimeActive
                      ? 'border-ok bg-ok/10 text-ok'
                      : 'border-line-strong bg-canvas text-muted'
                  }`}
                >
                  <LatticeLoader
                    status={realtimeActive ? 'working' : 'done'}
                    pattern="orbit"
                    grid={3}
                    shape="square"
                    label="SUPABASE REALTIME AKTIF"
                    doneLabel="MODE LOKAL OFFLINE"
                    color={realtimeActive ? 'var(--status-ok)' : 'var(--text-muted)'}
                    doneColor="var(--text-muted)"
                    cellSize={3}
                    gap={1.5}
                    fontSize={10.5}
                    showTimer={false}
                  />
                </span>
                <span className="inline-flex items-center text-muted tabular-nums">
                  <StatusMark
                    status={loading ? 'running' : errorMsg ? 'failed' : 'done'}
                    label={`UPDATE ${lastUpdated} WIB`}
                    color="var(--text-muted)"
                    doneColor="var(--status-ok)"
                    errorColor="var(--status-err)"
                    size={15}
                    fontSize={11}
                    strike={false}
                  />
                </span>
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
                <RefreshCw
                  className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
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

          {/* 4 Kartu KPI Ringkasan Status: SpotlightCard + CountUp + ElectricBorder pada AI SAR ALERT */}
          <AnimatedContent
            trigger="mount"
            distance={22}
            duration={0.5}
            stagger={0.07}
            className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            <SpotlightCard
              theme={theme}
              spotlightColor={signalHex}
              intensity={0.13}
              spotlightSize={220}
              borderGlow={0.7}
              className="p-4"
              style={{ '--spotlight-card-surface': 'var(--bg-canvas)' } as React.CSSProperties}
            >
              <span className="font-mono text-[11px] text-muted">FINISH VALID</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-4xl text-ok tabular-nums">
                  <CountUp
                    from={0}
                    to={summary.finished}
                    duration={0.9}
                    easing="expo"
                    trigger="view"
                  />
                </span>
                <span className="font-mono text-xs text-muted">/ {runners.length}</span>
              </div>
            </SpotlightCard>

            <SpotlightCard
              theme={theme}
              spotlightColor={signalHex}
              intensity={0.13}
              spotlightSize={220}
              borderGlow={0.7}
              className="p-4"
              style={{ '--spotlight-card-surface': 'var(--bg-canvas)' } as React.CSSProperties}
            >
              <span className="font-mono text-[11px] text-muted">DI LINTASAN</span>
              <div className="mt-1 font-display text-4xl text-ink tabular-nums">
                <CountUp
                  from={0}
                  to={summary.racing}
                  duration={0.9}
                  easing="expo"
                  trigger="view"
                />
              </div>
            </SpotlightCard>

            {summary.alerts > 0 ? (
              <ElectricBorder
                color="#f87171"
                theme={theme}
                speed={1.05}
                chaos={0.4}
                spread={0.4}
                strands={2}
                thickness={1.25}
                glow={isLight ? 0.25 : 0.55}
                intensity={0.85}
                arcs={1}
                flicker={0.35}
                borderRadius={0}
                interactive
              >
                <SpotlightCard
                  theme={theme}
                  spotlightColor="#f87171"
                  intensity={0.16}
                  spotlightSize={220}
                  borderGlow={0.8}
                  className="h-full p-4"
                  style={{ '--spotlight-card-surface': 'var(--bg-canvas)' } as React.CSSProperties}
                >
                  <span className="font-mono text-[11px] font-bold text-danger">AI SAR ALERT</span>
                  <div className="mt-1 font-display text-4xl text-danger tabular-nums">
                    <CountUp
                      from={0}
                      to={summary.alerts}
                      duration={0.9}
                      easing="expo"
                      trigger="view"
                    />
                  </div>
                </SpotlightCard>
              </ElectricBorder>
            ) : (
              <SpotlightCard
                theme={theme}
                spotlightColor={signalHex}
                intensity={0.13}
                spotlightSize={220}
                borderGlow={0.7}
                className="p-4"
                style={{ '--spotlight-card-surface': 'var(--bg-canvas)' } as React.CSSProperties}
              >
                <span className="font-mono text-[11px] text-muted">AI SAR ALERT</span>
                <div className="mt-1 font-display text-4xl text-ink tabular-nums">0</div>
              </SpotlightCard>
            )}

            <SpotlightCard
              theme={theme}
              spotlightColor={signalHex}
              intensity={0.13}
              spotlightSize={220}
              borderGlow={0.7}
              className="p-4"
              style={{ '--spotlight-card-surface': 'var(--bg-canvas)' } as React.CSSProperties}
            >
              <span className="font-mono text-[11px] text-muted">MISSED PUNCH</span>
              <div className="mt-1 font-display text-4xl text-brand-text tabular-nums">
                <CountUp from={0} to={summary.dnf} duration={0.9} easing="expo" trigger="view" />
              </div>
            </SpotlightCard>
          </AnimatedContent>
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

        {/* Bar Pencarian + 2 Filter RubberSegment (Kelas & Status) */}
        <div className="grid grid-cols-1 gap-4 border border-line bg-surface p-4 xl:grid-cols-12 xl:items-center">
          <div className="relative xl:col-span-3">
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
              className="min-h-[40px] w-full border border-line-strong bg-canvas pl-10 pr-3 font-mono text-xs text-ink placeholder:text-muted"
            />
          </div>

          <div className="max-w-full overflow-x-auto pb-0.5 xl:col-span-5 xl:pb-0">
            <RubberSegment
              items={CATEGORY_ITEMS}
              value={category}
              onChange={(val) => setCategory(val as CategoryFilter)}
              trackColor="var(--bg-canvas)"
              thumbColor="var(--text-primary)"
              textColor="var(--text-primary)"
              activeTextColor="var(--bg-canvas)"
              size="sm"
              radius={0}
              inset={3}
              equalSlots={false}
              stretch={85}
              squash={2}
              draggable
              aria-label="Filter kelas lomba"
              className="font-mono"
            />
          </div>

          <div className="flex max-w-full overflow-x-auto pb-0.5 xl:col-span-4 xl:justify-end xl:pb-0">
            <RubberSegment
              items={STATUS_ITEMS}
              value={statusFilter}
              onChange={(val) => setStatusFilter(val as StatusFilter)}
              trackColor="var(--bg-canvas)"
              thumbColor="var(--accent-orange)"
              textColor="var(--text-primary)"
              activeTextColor="#0B0B0D"
              size="sm"
              radius={0}
              inset={3}
              equalSlots={false}
              stretch={85}
              squash={2}
              draggable
              aria-label="Filter status peserta"
              className="font-mono"
            />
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
          <AnimatedContent
            key={`lb-table-${category}-${statusFilter}`}
            trigger="mount"
            distance={18}
            duration={0.45}
            className="mt-4 overflow-x-auto border border-line bg-surface"
          >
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
                          className={`inline-flex items-center border px-2.5 py-1 font-mono text-[10px] font-bold ${meta.badgeClass}`}
                        >
                          <StatusMark
                            status={meta.markStatus}
                            label={meta.label}
                            color={meta.markColor}
                            doneColor="var(--status-ok)"
                            errorColor="var(--status-err)"
                            size={14}
                            fontSize={10}
                            strike={false}
                          />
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
          </AnimatedContent>
        )}
      </section>

      {/* Modal Detail Pelari + Preview TiltedCard 3D + RubberSegment Tema + Magnet Unduh PNG */}
      {selectedRunner && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="runner-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-line-strong bg-surface p-6">
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-brand-text">
                  BIB #{selectedRunner.bib} | UID {selectedRunner.tagUid}
                </span>
                <h2
                  id="runner-modal-title"
                  className="mt-1 font-display text-4xl uppercase text-ink"
                >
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-ink">
                  PILIH TEMA KARTU SHARE STORY (1080×1920 PNG)
                </span>
                {selectedRank !== null && (
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-brand-text">
                    <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                    RANK #{selectedRank}
                  </span>
                )}
              </div>

              <div className="mt-3">
                <RubberSegment
                  items={SHARE_THEME_ITEMS}
                  value={cardTheme}
                  onChange={(val) => setCardTheme(val as ShareCardTheme)}
                  trackColor="var(--bg-canvas)"
                  thumbColor="var(--accent-orange)"
                  textColor="var(--text-primary)"
                  activeTextColor="#0B0B0D"
                  size="md"
                  radius={0}
                  inset={3}
                  equalSlots
                  stretch={85}
                  squash={2}
                  draggable
                  aria-label="Pilih tema kartu finisher"
                  className="w-full font-mono"
                />
              </div>

              {/* Preview 3D Interaktif Kartu Finisher via TiltedCard */}
              <div className="mt-5 flex flex-col items-center border border-line bg-canvas px-4 py-5">
                <span className="mb-3 font-mono text-[10px] font-bold tracking-widest text-muted">
                  PREVIEW 3D KARTU FINISHER (MIRINGKAN / KLIK UNTUK BALIK SPLIT-TIME)
                </span>

                <TiltedCard
                  containerWidth="100%"
                  containerHeight="310px"
                  imageWidth="236px"
                  imageHeight="300px"
                  rotateAmplitude={12}
                  scaleOnHover={1.04}
                  radius={0}
                  glare={0.42}
                  glareColor={cardTheme === 'SWISS' ? '#ff4500' : '#ffffff'}
                  shadow={0.45}
                  captionText="KLIK UNTUK BALIK KARTU"
                  showTooltip
                  flipOnClick
                  backContent={
                    <div
                      className="flex h-full w-full flex-col justify-between p-4 font-mono text-[10px] tabular-nums"
                      style={{
                        backgroundColor: previewPalette.bg,
                        color: previewPalette.ink,
                        border: `1px solid ${previewPalette.line}`,
                      }}
                    >
                      <div
                        className="flex items-center justify-between border-b pb-2"
                        style={{ borderColor: previewPalette.line }}
                      >
                        <span className="font-bold">SPLIT-TIME DS3231</span>
                        <span style={{ color: previewPalette.accent }}>#{selectedRunner.bib}</span>
                      </div>

                      <div className="space-y-2">
                        {[
                          [
                            'SEG 01 · POS 31',
                            formatDuration(
                              getSegmentDurationSec(selectedRunner, 'START', 'POS31')
                            ),
                          ],
                          [
                            'SEG 02 · POS 32',
                            formatDuration(
                              getSegmentDurationSec(selectedRunner, 'POS31', 'POS32')
                            ),
                          ],
                          [
                            'SEG 03 · FINISH',
                            formatDuration(
                              getSegmentDurationSec(selectedRunner, 'POS32', 'FINISH')
                            ),
                          ],
                        ].map(([segLabel, segVal]) => (
                          <div
                            key={segLabel}
                            className="flex items-center justify-between border px-2.5 py-2"
                            style={{
                              backgroundColor: previewPalette.surface,
                              borderColor: previewPalette.line,
                            }}
                          >
                            <span style={{ color: previewPalette.muted }}>{segLabel}</span>
                            <span className="font-bold">{segVal}</span>
                          </div>
                        ))}
                      </div>

                      <div
                        className="border-t pt-2 text-[9px]"
                        style={{
                          borderColor: previewPalette.line,
                          color: previewPalette.muted,
                        }}
                      >
                        <div className="flex justify-between">
                          <span>AI SCORE</span>
                          <span className="font-bold" style={{ color: previewPalette.ink }}>
                            {selectedRunner.anomalyScore.toFixed(2)}
                          </span>
                        </div>
                        <div className="mt-1 tracking-wider">ORIVEX IP67 · ESP-NOW VERIFIED</div>
                      </div>
                    </div>
                  }
                >
                  <div
                    className="flex h-full w-full flex-col justify-between p-4"
                    style={{
                      backgroundColor: previewPalette.bg,
                      color: previewPalette.ink,
                      border: `1px solid ${previewPalette.line}`,
                    }}
                  >
                    <div
                      className="flex items-center justify-between border-b pb-2"
                      style={{ borderColor: previewPalette.line }}
                    >
                      <span className="font-display text-lg leading-none">ORIVEX.</span>
                      <span
                        className="font-mono text-[8.5px] font-bold"
                        style={{ color: previewPalette.muted }}
                      >
                        MERAPI TRIAL 2026
                      </span>
                    </div>

                    <TiltedCardLayer
                      depth={18}
                      className="pointer-events-none flex flex-col justify-center px-4"
                    >
                      <span
                        className="font-display text-5xl leading-none"
                        style={{ color: previewPalette.accent }}
                      >
                        #{selectedRunner.bib}
                      </span>
                      <div className="mt-1 truncate font-sans text-sm font-extrabold uppercase">
                        {selectedRunner.name}
                      </div>
                      <div
                        className="truncate font-mono text-[9px]"
                        style={{ color: previewPalette.muted }}
                      >
                        {selectedRunner.club}
                      </div>
                    </TiltedCardLayer>

                    <div
                      className="border p-2.5 font-mono tabular-nums"
                      style={{
                        backgroundColor: previewPalette.surface,
                        borderColor: previewPalette.line,
                      }}
                    >
                      <div className="flex items-center justify-between text-[8.5px]">
                        <span style={{ color: previewPalette.muted }}>TOTAL WAKTU</span>
                        {selectedRank !== null && (
                          <span className="font-bold" style={{ color: previewPalette.accent }}>
                            RANK #{selectedRank}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xl font-bold leading-tight">
                        {selectedTotalMs !== null
                          ? formatDuration(selectedTotalMs / 1000)
                          : STATUS_META[selectedRunner.status].shortLabel}
                      </div>
                    </div>
                  </div>
                </TiltedCard>
              </div>

              <div className="mt-4">
                <Magnet
                  padding={48}
                  magnetStrength={5}
                  maxOffset={6}
                  wrapperClassName="w-full"
                  innerClassName="w-full"
                  style={{ display: 'block', width: '100%' }}
                >
                  <button
                    type="button"
                    onClick={() => handleDownloadCard(selectedRunner)}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-ink font-mono text-xs font-bold uppercase tracking-wider text-canvas transition-opacity hover:opacity-90"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>UNDUH KARTU FINISHER PNG</span>
                  </button>
                </Magnet>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};