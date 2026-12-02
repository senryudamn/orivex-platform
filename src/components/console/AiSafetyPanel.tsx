import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import type { AIAlertEvent, RunnerRecord } from '../../types/orivex';
import { EXPECTED_SEGMENT_SEC, formatDuration } from '../../lib/isolationForest';
import { useTheme } from '../../context/ThemeContext';
import CallChip, { type CallChipStatus } from '../reactbits/CallChip';
import ElasticSlider from '../reactbits/ElasticSlider';
import ElectricBorder from '../reactbits/ElectricBorder';
import AnimatedList, { type AnimatedListItem } from '../reactbits/AnimatedList';
import HoldButton from '../reactbits/HoldButton';
import StatusMark from '../reactbits/StatusMark';

interface AiSafetyPanelProps {
  runners: RunnerRecord[];
  alerts: AIAlertEvent[];
  threshold: number;
  simClockMs: number;
  onThresholdChange: (val: number) => void;
  onAcknowledgeAlert: (alertId: string) => void;
  onInjectSarAnomaly: () => void;
}

interface PlotPoint {
  bib: string;
  name: string;
  ratio: number;
  excessMin: number;
  score: number;
  status: RunnerRecord['status'];
}

export const AiSafetyPanel: React.FC<AiSafetyPanelProps> = ({
  runners,
  alerts,
  threshold,
  simClockMs,
  onThresholdChange,
  onAcknowledgeAlert,
  onInjectSarAnomaly,
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [hoveredBib, setHoveredBib] = useState<string | null>(null);
  const [injectStatus, setInjectStatus] = useState<CallChipStatus>('idle');
  const injectTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    return () => clearTimeout(injectTimerRef.current);
  }, []);

  useEffect(() => {
    if (alerts.length === 0 && injectStatus === 'error') {
      setInjectStatus('idle');
    }
  }, [alerts.length, injectStatus]);

  const handleInjectClick = () => {
    onInjectSarAnomaly();
    setInjectStatus('running');
    clearTimeout(injectTimerRef.current);
    injectTimerRef.current = setTimeout(() => setInjectStatus('error'), 650);
  };

  const points: PlotPoint[] = useMemo(() => {
    return runners.map((r) => {
      let ratio = 1.0;
      let excessMin = 0;

      const onPos31ToPos32 =
        r.punches.POS31 !== undefined &&
        r.punches.POS32 === undefined &&
        r.punches.FINISH === undefined;

      if (r.status === 'SAR_ALERT' || onPos31ToPos32) {
        const lastTs = r.punches.POS31 ?? r.punches.START ?? simClockMs - 2400_000;
        const elapsed = Math.max(120, (simClockMs - lastTs) / 1000);
        const exp = EXPECTED_SEGMENT_SEC['POS31->POS32'];
        ratio = Math.max(0.75, Math.min(2.15, elapsed / exp));
        excessMin = Math.max(-4, Math.min(22, (elapsed - exp) / 60));
      } else if (r.punches.START !== undefined && r.punches.POS31 !== undefined) {
        const seg = (r.punches.POS31 - r.punches.START) / 1000;
        const exp = EXPECTED_SEGMENT_SEC['START->POS31'];
        ratio = Math.max(0.75, Math.min(1.8, seg / exp));
        excessMin = Math.max(-4, Math.min(18, (seg - exp) / 60));
      }

      return {
        bib: r.bib,
        name: r.name,
        ratio: Number(ratio.toFixed(2)),
        excessMin: Number(excessMin.toFixed(1)),
        score: r.anomalyScore,
        status: r.status,
      };
    });
  }, [runners, simClockMs]);

  const alertListItems: AnimatedListItem[] = useMemo(
    () =>
      alerts.map((al) => ({
        id: al.id,
        title: `${al.severity} #${al.runnerBib}`,
        description: al.segment,
        meta: al.anomalyScore.toFixed(2),
      })),
    [alerts]
  );

  const hoveredPoint = points.find((p) => p.bib === hoveredBib) ?? null;

  // Mapping koordinat plot SVG (X: ratio 0.7..2.2 -> 46..456, Y: excessMin -5..24 -> 185..22)
  const mapX = (ratio: number) => 46 + ((Math.min(2.2, Math.max(0.7, ratio)) - 0.7) / 1.5) * 410;
  const mapY = (ex: number) => 185 - ((Math.min(24, Math.max(-5, ex)) + 5) / 29) * 163;

  const boundaryRatio = 1.15 + (threshold - 0.5) * 1.4;
  const boundaryX = mapX(boundaryRatio);

  return (
    <div className="flex flex-col border border-line bg-surface">
      {/* Header + CallChip Merah Simulasi Anomali */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-elevated px-5 py-3">
        <div>
          <span className="font-mono text-[10px] font-bold tracking-widest text-brand-text">
            02 / MESIN AI SAFETY &amp; ANOMALI PACE
          </span>
          <h2 className="font-display text-2xl uppercase text-ink">
            ISOLATION FOREST (64 TREES)
          </h2>
        </div>

        <button
          type="button"
          onClick={handleInjectClick}
          className="inline-flex min-h-[38px] items-center focus-visible:outline-none"
        >
          <CallChip
            icon={<ShieldAlert className="h-3.5 w-3.5 text-danger" aria-hidden="true" />}
            name="ANOMALI #07"
            argument={injectStatus === 'running' ? 'SCANNING...' : 'SIMULASI SAR'}
            status={injectStatus}
            expectedMs={650}
            size={36}
            radius={0}
            color="var(--status-err)"
            surfaceColor="color-mix(in srgb, var(--status-err) 10%, var(--bg-canvas))"
            progressColor="var(--status-err)"
            errorColor="var(--status-err)"
            showTimer={false}
            className="border-danger font-mono font-bold"
          />
        </button>
      </div>

      {/* Slider Ambang Batas Sensitivitas dengan ElasticSlider */}
      <div className="border-b border-line bg-canvas px-5 py-3">
        <div className="mb-1 flex items-center justify-between font-mono text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-ink">
            <SlidersHorizontal className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
            <span>AMBANG SKOR ANOMALI (s)</span>
          </span>
          <span className="font-bold text-brand-text tabular-nums">
            s &ge; {threshold.toFixed(2)}
          </span>
        </div>
        <ElasticSlider
          value={threshold}
          startingValue={0.5}
          maxValue={0.8}
          isStepped
          stepSize={0.02}
          onChange={(val) => onThresholdChange(Number(val.toFixed(2)))}
          valuePosition="none"
          thickness={6}
          activeThickness={10}
          radius={0}
          maxStretch={20}
          bounce={0.4}
          rangeColor="var(--status-err)"
          trackColor="var(--border-grid)"
          thumbColor="var(--text-primary)"
          thumb
          ariaLabel="Ambang skor anomali Isolation Forest"
        />
      </div>

      {/* Scatter Plot Isolation Forest */}
      <div className="border-b border-line bg-[#0B0B0D] p-4">
        <svg
          viewBox="0 0 480 220"
          className="h-auto w-full"
          role="img"
          aria-label="Grafik scatter plot skor anomali Isolation Forest pelari"
        >
          <rect
            x={boundaryX}
            y={22}
            width={Math.max(10, 456 - boundaryX)}
            height={163}
            fill="#991B1B"
            fillOpacity="0.24"
          />
          <line
            x1={boundaryX}
            y1={22}
            x2={boundaryX}
            y2={185}
            stroke="#F87171"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <text
            x={Math.min(350, boundaryX + 6)}
            y={35}
            fill="#F87171"
            fontFamily="JetBrains Mono, monospace"
            fontSize="8.5"
            fontWeight="700"
          >
            ZONA SAR (s &ge; {threshold.toFixed(2)})
          </text>

          <line x1="46" y1="185" x2="456" y2="185" stroke="#52525B" strokeWidth="1.2" />
          <line x1="46" y1="22" x2="46" y2="185" stroke="#52525B" strokeWidth="1.2" />

          {[0.8, 1.0, 1.3, 1.6, 2.0].map((v) => {
            const gx = mapX(v);
            return (
              <g key={v}>
                <line x1={gx} y1="22" x2={gx} y2="185" stroke="#1E1E26" strokeWidth="1" />
                <text
                  x={gx}
                  y="200"
                  textAnchor="middle"
                  fill="#A6A6AE"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="8.5"
                >
                  {v.toFixed(1)}x
                </text>
              </g>
            );
          })}

          {[0, 10, 20].map((m) => {
            const gy = mapY(m);
            return (
              <g key={m}>
                <line x1="46" y1={gy} x2="456" y2={gy} stroke="#1E1E26" strokeWidth="1" />
                <text
                  x="40"
                  y={gy + 3}
                  textAnchor="end"
                  fill="#A6A6AE"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="8.5"
                >
                  +{m}m
                </text>
              </g>
            );
          })}

          <text
            x="251"
            y="214"
            textAnchor="middle"
            fill="#A6A6AE"
            fontFamily="JetBrains Mono, monospace"
            fontSize="8.5"
          >
            RASIO PACE AKTUAL / EKSPEKTASI MEDAN
          </text>

          {points.map((pt) => {
            const px = mapX(pt.ratio);
            const py = mapY(pt.excessMin);
            const isAlert = pt.status === 'SAR_ALERT' || pt.score >= threshold;
            const fill = isAlert
              ? '#F87171'
              : pt.status === 'MISSED_PUNCH'
                ? '#FF551A'
                : '#22C55E';

            return (
              <g
                key={pt.bib}
                onMouseEnter={() => setHoveredBib(pt.bib)}
                onMouseLeave={() => setHoveredBib(null)}
                onClick={() => setHoveredBib(pt.bib)}
                style={{ cursor: 'pointer' }}
              >
                {isAlert && (
                  <circle cx={px} cy={py} r="11" fill="none" stroke="#F87171" strokeWidth="1.5" />
                )}
                <circle cx={px} cy={py} r="5.5" fill={fill} stroke="#0B0B0D" strokeWidth="1.2" />
                <text
                  x={px}
                  y={py - 8}
                  textAnchor="middle"
                  fill="#F4F4F0"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="8"
                  fontWeight="700"
                >
                  #{pt.bib}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-2 min-h-[20px] font-mono text-[11px] text-[#A6A6AE] tabular-nums">
          {hoveredPoint ? (
            <span>
              <strong className="text-[#F4F4F0]">
                BIB #{hoveredPoint.bib} ({hoveredPoint.name})
              </strong>{' '}
              | Rasio: {hoveredPoint.ratio}x | Deviasi: {hoveredPoint.excessMin > 0 ? '+' : ''}
              {hoveredPoint.excessMin} mnt | Skor iForest:{' '}
              <strong
                className={hoveredPoint.score >= threshold ? 'text-[#F87171]' : 'text-[#22C55E]'}
              >
                {hoveredPoint.score.toFixed(2)}
              </strong>
            </span>
          ) : (
            <span>
              Arahkan kursor atau klik titik #BIB pada grafik untuk inspeksi skor iForest.
            </span>
          )}
        </div>
      </div>

      {/* Daftar Early SAR Dispatch Alert: AnimatedList + ElectricBorder + HoldButton / StatusMark */}
      <div className="p-5">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="font-bold text-ink">EARLY SAR DISPATCH QUEUE</span>
          <span className="font-bold text-danger tabular-nums">{alerts.length} AKTIF</span>
        </div>

        {alerts.length === 0 ? (
          <div className="mt-3 flex items-center gap-2 border border-ok/40 bg-ok/10 p-3.5 font-mono text-xs text-ok">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Seluruh pelari di lintasan berada dalam batas pace normal.</span>
          </div>
        ) : (
          <div className="mt-3">
            <AnimatedList
              items={alertListItems}
              animation="slide"
              theme={theme}
              accentColor="#f87171"
              width="100%"
              maxHeight={360}
              radius={0}
              gap={10}
              frame={false}
              showGradients={false}
              selectOnHover={false}
              enableArrowNavigation={false}
              itemClassName="!p-0 !bg-transparent cursor-default"
              renderItem={(_item, idx) => {
                const al = alerts[idx];
                if (!al) return null;

                const cardBody = (
                  <div
                    className={`w-full border p-3.5 ${
                      al.acknowledged
                        ? 'border-line bg-canvas'
                        : 'border-danger/60 bg-danger/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <span className="font-bold text-danger">
                        [{al.severity}] BIB #{al.runnerBib} - {al.runnerName}
                      </span>
                      <span className="font-bold text-ink tabular-nums">
                        SKOR s = {al.anomalyScore.toFixed(2)}
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-[11px] text-muted tabular-nums">
                      Segmen: <strong className="text-ink">{al.segment}</strong> | Durasi:{' '}
                      <strong className="text-danger">{formatDuration(al.elapsedSec)}</strong>{' '}
                      (Normal {formatDuration(al.expectedSec)}) | Terdeteksi {al.createdAt} WIB
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase text-muted">
                        {al.acknowledged
                          ? 'TIM SAR SUDAH DIBERANGKATKAN KE SEGMEN'
                          : 'POTENSI CEDERA / TERSESAT DI HUTAN'}
                      </span>

                      {al.acknowledged ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAcknowledgeAlert(al.id);
                          }}
                          className="inline-flex min-h-[36px] items-center border border-ok bg-ok/10 px-3 font-mono text-[10px] font-bold text-ok"
                        >
                          <StatusMark
                            status="done"
                            label="TERKONFIRMASI"
                            color="var(--status-ok)"
                            doneColor="var(--status-ok)"
                            size={14}
                            fontSize={10}
                            strike={false}
                          />
                        </button>
                      ) : (
                        <div onClick={(e) => e.stopPropagation()}>
                          <HoldButton
                            doneLabel="TIM SAR DIKIRIM"
                            backgroundColor="var(--bg-canvas)"
                            fillColor="var(--status-err)"
                            textColor="var(--status-err)"
                            fillTextColor="#ffffff"
                            size="sm"
                            radius={0}
                            holdTime={850}
                            releaseTime={180}
                            wave={false}
                            glow={false}
                            resetAfter={0}
                            onHold={() => onAcknowledgeAlert(al.id)}
                            className="border-danger"
                          >
                            TAHAN: KIRIM SAR
                          </HoldButton>
                        </div>
                      )}
                    </div>
                  </div>
                );

                if (al.acknowledged) return cardBody;

                return (
                  <div className="w-full p-0.5">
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
                      {cardBody}
                    </ElectricBorder>
                  </div>
                );
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};