import React from 'react';
import { Download, Printer, Terminal } from 'lucide-react';
import type { RunnerRecord } from '../../types/orivex';
import {
  formatClockWib,
  formatDuration,
  getRunnerTotalMs,
  getSegmentDurationSec,
} from '../../lib/isolationForest';

interface ThermalReceiptCardProps {
  runner: RunnerRecord;
  serialLogs: string[];
}

export const ThermalReceiptCard: React.FC<ThermalReceiptCardProps> = ({
  runner,
  serialLogs,
}) => {
  const totalMs = getRunnerTotalMs(runner);
  const seg1 = getSegmentDurationSec(runner, 'START', 'POS31');
  const seg2 = getSegmentDurationSec(runner, 'POS31', 'POS32');
  const seg3 = getSegmentDurationSec(runner, 'POS32', 'FINISH');

  const handlePrintThermal = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Struk ORIVEX BIB #${runner.bib}</title>
<style>
  @page { size: 58mm auto; margin: 2mm; }
  body { font-family: 'Courier New', monospace; font-size: 11px; width: 52mm; margin: 0 auto; color: #000; }
  .center { text-align: center; }
  .bold { font-weight: bold; }
  .hr { border-top: 1px dashed #000; margin: 6px 0; }
  .row { display: flex; justify-content: space-between; margin: 2px 0; }
</style>
</head>
<body>
  <div class="center bold" style="font-size:14px;">ORIVEX TIMING</div>
  <div class="center">KALIURANG - MERAPI TRIAL</div>
  <div class="center">IP67 E-PUNCH + DS3231 RTC</div>
  <div class="hr"></div>
  <div class="row"><span>BIB / UID</span><span class="bold">#${runner.bib} / ${runner.tagUid.slice(-4)}</span></div>
  <div class="row"><span>NAMA</span><span class="bold">${runner.name}</span></div>
  <div class="row"><span>KLUB</span><span>${runner.club}</span></div>
  <div class="hr"></div>
  <div class="row"><span>START</span><span>${formatClockWib(runner.punches.START)}</span></div>
  <div class="row"><span>POS 31</span><span>${formatClockWib(runner.punches.POS31)} (${formatDuration(seg1)})</span></div>
  <div class="row"><span>POS 32</span><span>${formatClockWib(runner.punches.POS32)} (${formatDuration(seg2)})</span></div>
  <div class="row"><span>FINISH</span><span>${formatClockWib(runner.punches.FINISH)} (${formatDuration(seg3)})</span></div>
  <div class="hr"></div>
  <div class="row bold" style="font-size:13px;"><span>TOTAL</span><span>${totalMs !== null ? formatDuration(totalMs / 1000) : runner.status}</span></div>
  <div class="row"><span>VERIFIKASI</span><span class="bold">${runner.status}</span></div>
  <div class="row"><span>AI SCORE</span><span>${runner.anomalyScore.toFixed(2)}</span></div>
  <div class="hr"></div>
  <div class="center">DUAL STORAGE: TAG + W25Q32</div>
  <div class="center">TERIMA KASIH / PAPERLESS SPORT</div>
</body>
</html>`);
    doc.close();

    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => document.body.removeChild(iframe), 1200);
  };

  const handleExportLogsCsv = () => {
    const header = 'timestamp_log,raw_serial_payload\n';
    const body = serialLogs
      .map((line) => `"${new Date().toISOString()}","${line.replace(/"/g, '""')}"`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ORIVEX_Serial_Log_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Kartu Struk Thermal 58 mm */}
      <div className="border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line bg-elevated px-5 py-3">
          <div>
            <span className="font-mono text-[10px] font-bold tracking-widest text-brand-text">
              04 / STRUK THERMAL 58MM
            </span>
            <h2 className="font-display text-2xl uppercase text-ink">
              BIB #{runner.bib} - {runner.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={handlePrintThermal}
            className="inline-flex min-h-[40px] items-center gap-1.5 bg-brand px-3.5 font-mono text-[11px] font-bold text-[#0B0B0D] hover:brightness-110"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CETAK</span>
          </button>
        </div>

        {/* Kertas Struk Monospace Realistis */}
        <div className="flex justify-center bg-canvas p-5">
          <div className="w-full max-w-[300px] border border-[#C8C5BC] bg-[#FFFFFF] p-4 font-mono text-[11px] leading-relaxed text-[#0B0B0D] tabular-nums">
            <div className="text-center">
              <div className="font-display text-2xl tracking-wide">ORIVEX TIMING</div>
              <div className="text-[10px] text-[#47474D]">KALIURANG - MERAPI TRIAL 2026</div>
              <div className="text-[10px] text-[#47474D]">IP67 E-PUNCH + RTC DS3231</div>
            </div>

            <div className="my-2.5 border-t border-dashed border-[#6E6E77]" />

            <div className="flex justify-between">
              <span>BIB / UID</span>
              <span className="font-bold">
                #{runner.bib} / {runner.tagUid.slice(-4)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>ATLET</span>
              <span className="font-bold">{runner.name}</span>
            </div>
            <div className="flex justify-between">
              <span>KLUB</span>
              <span>{runner.club}</span>
            </div>

            <div className="my-2.5 border-t border-dashed border-[#6E6E77]" />

            <div className="space-y-1">
              <div className="flex justify-between">
                <span>START</span>
                <span>{formatClockWib(runner.punches.START)}</span>
              </div>
              <div className="flex justify-between">
                <span>POS 31</span>
                <span>
                  {formatClockWib(runner.punches.POS31)} ({formatDuration(seg1)})
                </span>
              </div>
              <div className="flex justify-between">
                <span>POS 32</span>
                <span>
                  {formatClockWib(runner.punches.POS32)} ({formatDuration(seg2)})
                </span>
              </div>
              <div className="flex justify-between">
                <span>FINISH</span>
                <span>
                  {formatClockWib(runner.punches.FINISH)} ({formatDuration(seg3)})
                </span>
              </div>
            </div>

            <div className="my-2.5 border-t border-dashed border-[#6E6E77]" />

            <div className="flex justify-between text-sm font-bold">
              <span>TOTAL</span>
              <span>{totalMs !== null ? formatDuration(totalMs / 1000) : '--:--'}</span>
            </div>
            <div className="mt-1 flex justify-between">
              <span>STATUS</span>
              <span
                className={`font-bold ${
                  runner.status === 'FINISHED'
                    ? 'text-[#15803D]'
                    : runner.status === 'SAR_ALERT'
                      ? 'text-[#B91C1C]'
                      : 'text-[#B83200]'
                }`}
              >
                {runner.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span>AI iFOREST</span>
              <span>s = {runner.anomalyScore.toFixed(2)}</span>
            </div>

            <div className="my-2.5 border-t border-dashed border-[#6E6E77]" />
            <div className="text-center text-[10px] text-[#47474D]">
              DUAL-REDUNDANCY: NTAG215 + W25Q32
              <br />
              VERIFIED BY ORIVEX OS REV 2.1
            </div>
          </div>
        </div>
      </div>

      {/* Terminal Log Serial ESP32 */}
      <div className="border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line bg-elevated px-5 py-3">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-ink">
            <Terminal className="h-4 w-4 text-brand-text" aria-hidden="true" />
            <span>LIVE SERIAL / EVENT LOG</span>
          </div>
          <button
            type="button"
            onClick={handleExportLogsCsv}
            className="inline-flex min-h-[34px] items-center gap-1.5 border border-line-strong bg-canvas px-3 font-mono text-[10px] font-bold text-ink hover:border-brand"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>EXPORT CSV</span>
          </button>
        </div>

        <div className="h-48 overflow-y-auto bg-[#0B0B0D] p-4 font-mono text-[11px] leading-relaxed text-[#22C55E] tabular-nums">
          {serialLogs.map((line, idx) => (
            <div key={`${idx}-${line.slice(0, 12)}`} className="border-b border-[#18181F] py-0.5">
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};