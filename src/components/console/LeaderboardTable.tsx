import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Printer,
  Search,
  ShieldAlert,
} from 'lucide-react';
import type { RunnerRecord, RunnerStatus } from '../../types/orivex';
import { formatClockWib, formatDuration, getRunnerTotalMs } from '../../lib/isolationForest';
import RubberSegment, { type RubberSegmentItem } from '../reactbits/RubberSegment';

interface LeaderboardTableProps {
  runners: RunnerRecord[];
  selectedBib: string;
  onSelectRunner: (bib: string) => void;
}

const BADGE_STYLE: Record<RunnerStatus, string> = {
  FINISHED: 'border-ok text-ok bg-ok/10',
  RACING: 'border-line-strong text-ink bg-elevated',
  SAR_ALERT: 'border-danger text-danger bg-danger/10',
  MISSED_PUNCH: 'border-brand text-brand-text bg-brand/10',
};

const STATUS_FILTER_ITEMS: RubberSegmentItem[] = [
  { value: 'ALL', label: 'ALL' },
  { value: 'SAR_ALERT', label: 'SAR' },
  { value: 'MISSED_PUNCH', label: 'DNF' },
  { value: 'FINISHED', label: 'FINISHED' },
  { value: 'RACING', label: 'RACING' },
];

export const LeaderboardTable: React.FC<LeaderboardTableProps> = ({
  runners,
  selectedBib,
  onSelectRunner,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | RunnerStatus>('ALL');

  const sortedFiltered = useMemo(() => {
    const weight: Record<RunnerStatus, number> = {
      SAR_ALERT: 0,
      MISSED_PUNCH: 1,
      FINISHED: 2,
      RACING: 3,
    };
    const q = query.trim().toLowerCase();

    return [...runners]
      .filter((r) => {
        if (filter !== 'ALL' && r.status !== filter) return false;
        if (!q) return true;
        return (
          r.bib.includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.club.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (weight[a.status] !== weight[b.status]) return weight[a.status] - weight[b.status];
        const ta = getRunnerTotalMs(a) ?? Number.MAX_SAFE_INTEGER;
        const tb = getRunnerTotalMs(b) ?? Number.MAX_SAFE_INTEGER;
        return ta - tb;
      });
  }, [runners, query, filter]);

  return (
    <div className="border border-line bg-surface">
      <div className="flex flex-col justify-between gap-3 border-b border-line bg-elevated px-5 py-3 lg:flex-row lg:items-center">
        <div>
          <span className="font-mono text-[10px] font-bold tracking-widest text-brand-text">
            03 / VERIFIKASI SPLIT-TIME &amp; ANTI-CHEAT
          </span>
          <h2 className="font-display text-2xl uppercase text-ink">
            LIVE RACE TABLE ({runners.length} PELARI)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <label htmlFor="console-table-search" className="sr-only">
              Cari peserta di tabel konsol
            </label>
            <input
              id="console-table-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter BIB / nama..."
              className="min-h-[36px] w-44 border border-line-strong bg-canvas pl-8 pr-2.5 font-mono text-xs text-ink placeholder:text-muted"
            />
          </div>

          <div className="max-w-full overflow-x-auto">
            <RubberSegment
              items={STATUS_FILTER_ITEMS}
              value={filter}
              onChange={(val) => setFilter(val as 'ALL' | RunnerStatus)}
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
              aria-label="Filter status pelari konsol"
              className="font-mono"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-canvas font-mono text-[10px] uppercase text-muted">
              <th className="px-4 py-2.5">BIB</th>
              <th className="px-4 py-2.5">Peserta</th>
              <th className="px-4 py-2.5">Start</th>
              <th className="px-4 py-2.5">Pos 31</th>
              <th className="px-4 py-2.5">Pos 32</th>
              <th className="px-4 py-2.5">Finish</th>
              <th className="px-4 py-2.5">Total</th>
              <th className="px-4 py-2.5">Status / Audit</th>
              <th className="px-4 py-2.5 text-right">Struk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line font-mono text-xs tabular-nums">
            {sortedFiltered.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-muted">
                  Tidak ada pelari yang cocok dengan filter saat ini.
                </td>
              </tr>
            ) : (
              sortedFiltered.map((r) => {
                const totalMs = getRunnerTotalMs(r);
                const isSelected = r.bib === selectedBib;
                return (
                  <tr
                    key={r.bib}
                    className={`transition-colors ${
                      isSelected ? 'bg-brand/10' : 'hover:bg-elevated/60'
                    }`}
                  >
                    <td className="px-4 py-3 font-bold text-ink">#{r.bib}</td>
                    <td className="px-4 py-3 font-sans">
                      <div className="font-semibold text-ink">{r.name}</div>
                      <div className="font-mono text-[10px] text-muted">{r.club}</div>
                    </td>
                    <td className="px-4 py-3 text-muted">{formatClockWib(r.punches.START)}</td>
                    <td className="px-4 py-3 text-ink">
                      {r.punches.POS31 !== undefined ? (
                        formatClockWib(r.punches.POS31)
                      ) : r.status === 'MISSED_PUNCH' ? (
                        <span className="font-bold text-danger">MISS</span>
                      ) : (
                        '--:--:--'
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink">{formatClockWib(r.punches.POS32)}</td>
                    <td className="px-4 py-3 text-ink">{formatClockWib(r.punches.FINISH)}</td>
                    <td className="px-4 py-3 font-bold text-ink">
                      {totalMs !== null ? formatDuration(totalMs / 1000) : '--:--'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-bold ${BADGE_STYLE[r.status]}`}
                      >
                        {r.status === 'FINISHED' && (
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        )}
                        {r.status === 'RACING' && <Clock className="h-3 w-3" aria-hidden="true" />}
                        {r.status === 'SAR_ALERT' && (
                          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        )}
                        {r.status === 'MISSED_PUNCH' && (
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{r.status.replace('_', ' ')}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectRunner(r.bib)}
                        className={`inline-flex min-h-[34px] items-center gap-1 border px-2.5 text-[10px] font-bold ${
                          isSelected
                            ? 'border-brand bg-brand text-[#0B0B0D]'
                            : 'border-line-strong bg-canvas text-ink hover:border-brand'
                        }`}
                      >
                        <Printer className="h-3 w-3" aria-hidden="true" />
                        <span>STRUK</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};