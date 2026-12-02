import React, { useState } from 'react';
import { BatteryCharging, Nfc, Radio, Zap } from 'lucide-react';
import type { RunnerRecord, StationCode, StationNode } from '../../types/orivex';
import Topography from '../reactbits/Topography';
import SloshGauge from '../reactbits/SloshGauge';
import StatusMark from '../reactbits/StatusMark';
import DecryptedText from '../reactbits/DecryptedText';
import ClickSpark from '../reactbits/ClickSpark';

interface TopoMapPanelProps {
  stations: StationNode[];
  runners: RunnerRecord[];
  selectedStation: StationCode;
  onSelectStation: (code: StationCode) => void;
  onSimulateTap: (bib: string, station: StationCode) => void;
  onToggleSprayTest: (code: StationCode) => void;
  oledLines: [string, string, string];
  lastTapFlash: 'NONE' | 'OK' | 'ERR';
  hasSarAlert: boolean;
}

export const TopoMapPanel: React.FC<TopoMapPanelProps> = ({
  stations,
  runners,
  selectedStation,
  onSelectStation,
  onSimulateTap,
  onToggleSprayTest,
  oledLines,
  lastTapFlash,
  hasSarAlert,
}) => {
  const [tapBib, setTapBib] = useState<string>('08');

  const activeNode = stations.find((s) => s.code === selectedStation) ?? stations[1];

  return (
    <div className="border border-line bg-surface">
      {/* Header Panel */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-elevated px-5 py-3">
        <div>
          <span className="font-mono text-[10px] font-bold tracking-widest text-brand-text">
            01 / PETA TOPOGRAFI &amp; TELEMETRI NODE
          </span>
          <h2 className="font-display text-2xl uppercase text-ink">
            LINTASAN KALIURANG - MERAPI (+385M)
          </h2>
        </div>
        <span className="font-mono text-[11px] font-bold text-ok tabular-nums">
          ESP-NOW MESH: {stations.filter((s) => s.isOnline).length}/{stations.length} ONLINE
        </span>
      </div>

      {/* Peta SVG Interaktif + Latar WebGL Topography */}
      <div className="relative overflow-hidden border-b border-line bg-[#0B0B0D] p-4">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <Topography
            color={hasSarAlert ? '#f87171' : '#ff551a'}
            lightMode={false}
            lineCount={22}
            lineWidth={1.1}
            elevation={0.95}
            foreground={0.22}
            tilt={36}
            speed={0.14}
            direction="forward"
            glow={0.35}
            depthOfField={0.3}
            fog={0.45}
            hoverEffect="lift"
            clickEffect="pulse"
            majorLines
            scale={1.05}
            detail={0.35}
            morph={0.12}
            brightness={0.95}
            markers="plus"
            glitch={0}
            opacity={0.25}
            mouseInteraction
            mouseRadius={0.9}
            mouseStrength={0.4}
            trail={0.25}
            parallax={0.3}
            intro
          />
        </div>

        <svg
          viewBox="0 0 600 280"
          className="relative z-10 h-auto w-full"
          role="img"
          aria-label="Peta topografi lintasan Kaliurang Merapi dengan 4 stasiun kontrol ORIVEX"
        >
          <defs>
            <pattern id="topoGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1E1E26" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="600" height="280" fill="url(#topoGrid)" opacity="0.6" />

          {/* Garis kontur topografi elevasi */}
          <path
            d="M 20 250 Q 170 210 290 140 T 580 70"
            fill="none"
            stroke="#27272E"
            strokeWidth="1.2"
          />
          <path
            d="M 40 270 Q 220 220 350 130 T 590 110"
            fill="none"
            stroke="#27272E"
            strokeWidth="1.2"
          />
          <path
            d="M 140 20 Q 320 65 440 40 T 590 150"
            fill="none"
            stroke="#27272E"
            strokeWidth="1.2"
          />
          <ellipse
            cx="415"
            cy="68"
            rx="95"
            ry="42"
            fill="none"
            stroke="#32323D"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <text
            x="415"
            y="38"
            textAnchor="middle"
            fill="#A6A6AE"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9"
          >
            PUNCAK SADEL 1215M
          </text>

          {/* Segmen Lintasan: START -> POS31 */}
          <line
            x1={stations[0].coords.x * 6}
            y1={stations[0].coords.y * 2.8}
            x2={stations[1].coords.x * 6}
            y2={stations[1].coords.y * 2.8}
            stroke="#FF551A"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />

          {/* Segmen Lintasan: POS31 -> POS32 (Merah tegas saat SAR ALERT aktif!) */}
          <line
            x1={stations[1].coords.x * 6}
            y1={stations[1].coords.y * 2.8}
            x2={stations[2].coords.x * 6}
            y2={stations[2].coords.y * 2.8}
            stroke={hasSarAlert ? '#F87171' : '#FF551A'}
            strokeWidth={hasSarAlert ? '4' : '2.5'}
            strokeDasharray={hasSarAlert ? 'none' : '6 4'}
          />
          {hasSarAlert && (
            <g>
              <rect
                x="275"
                y="78"
                width="122"
                height="22"
                fill="#991B1B"
                stroke="#F87171"
                strokeWidth="1"
              />
              <text
                x="336"
                y="92"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="JetBrains Mono, monospace"
                fontSize="9"
                fontWeight="700"
              >
                ZONA SAR: BIB #07
              </text>
            </g>
          )}

          {/* Segmen Lintasan: POS32 -> FINISH */}
          <line
            x1={stations[2].coords.x * 6}
            y1={stations[2].coords.y * 2.8}
            x2={stations[3].coords.x * 6}
            y2={stations[3].coords.y * 2.8}
            stroke="#22C55E"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />

          {/* Node Stasiun Kontrol */}
          {stations.map((st) => {
            const cx = st.coords.x * 6;
            const cy = st.coords.y * 2.8;
            const isSel = st.code === selectedStation;
            return (
              <g
                key={st.code}
                onClick={() => onSelectStation(st.code)}
                style={{ cursor: 'pointer' }}
              >
                {isSel && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="21"
                    fill="none"
                    stroke="#FF551A"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                )}
                <rect
                  x={cx - 12}
                  y={cy - 12}
                  width="24"
                  height="24"
                  fill={isSel ? '#FF551A' : '#141418'}
                  stroke={isSel ? '#F4F4F0' : '#FF551A'}
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={cy + 3}
                  textAnchor="middle"
                  fill={isSel ? '#0B0B0D' : '#F4F4F0'}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="8"
                  fontWeight="700"
                >
                  {st.code === 'START'
                    ? 'ST'
                    : st.code === 'FINISH'
                      ? 'FN'
                      : st.code.replace('POS', '')}
                </text>
                <text
                  x={cx}
                  y={cy + 27}
                  textAnchor="middle"
                  fill="#F4F4F0"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="9"
                  fontWeight="700"
                >
                  {st.code} ({st.elevationM}m)
                </text>
              </g>
            );
          })}
        </svg>

        {/* Tombol pilih stasiun ramah keyboard di bawah peta */}
        <div className="relative z-10 mt-3 grid grid-cols-4 gap-2">
          {stations.map((st) => (
            <button
              key={st.code}
              type="button"
              onClick={() => onSelectStation(st.code)}
              className={`min-h-[38px] border px-2 font-mono text-[11px] font-bold transition-colors ${
                st.code === selectedStation
                  ? 'border-[#FF551A] bg-[#FF551A] text-[#0B0B0D]'
                  : 'border-[#2C2C35] bg-[#141418]/90 text-[#F4F4F0] hover:border-[#FF551A]'
              }`}
            >
              {st.code}
            </button>
          ))}
        </div>
      </div>

      {/* Bawah Peta: Inspektor Node (SloshGauge + StatusMark + DecryptedText OLED) + ClickSpark Tap */}
      <div className="grid grid-cols-1 divide-y divide-line md:grid-cols-12 md:divide-x md:divide-y-0">
        {/* Kiri: Inspektor Telemetri Node + Uji Semprot Air IP67 */}
        <div className="p-5 md:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] font-bold text-brand-text">
                INSPEKTOR NODE TERPILIH
              </span>
              <h3 className="font-display text-2xl uppercase text-ink">
                {activeNode.code} - {activeNode.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onToggleSprayTest(activeNode.code)}
              className={`inline-flex min-h-[38px] items-center border px-3 font-mono text-[10px] font-bold transition-colors ${
                activeNode.waterproofTestActive
                  ? 'border-ok bg-ok/10 text-ok'
                  : 'border-line-strong bg-canvas text-ink hover:border-brand'
              }`}
            >
              <StatusMark
                status={activeNode.waterproofTestActive ? 'done' : 'pending'}
                label={activeNode.waterproofTestActive ? 'IP67 BASAH: OK' : 'UJI AIR IP67'}
                color={activeNode.waterproofTestActive ? 'var(--status-ok)' : 'var(--text-primary)'}
                doneColor="var(--status-ok)"
                size={15}
                fontSize={10.5}
                strike={false}
              />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
            <div className="flex items-center justify-between gap-2 border border-line bg-canvas p-2">
              <div>
                <span className="flex items-center gap-1 text-[10px] text-muted">
                  <BatteryCharging className="h-3 w-3" aria-hidden="true" />
                  18650
                </span>
                <span className="mt-1 block text-[11px] font-bold text-ink">
                  {activeNode.batteryVoltage.toFixed(2)}V
                </span>
              </div>
              <SloshGauge
                value={activeNode.batteryPct}
                interactive={false}
                showValue
                liquidColor={activeNode.batteryPct < 30 ? '#ff551a' : '#22c55e'}
                glassColor="var(--bg-surface)"
                width={42}
                height={52}
                radius={0}
                ticks={3}
                viscosity={0.18}
                tilt={0.45}
                splash={0.4}
                unit="%"
                ariaLabel={`Kapasitas baterai 18650 ${activeNode.code}`}
              />
            </div>

            <div className="border border-line bg-canvas p-2.5">
              <span className="flex items-center gap-1 text-[10px] text-muted">
                <Radio className="h-3 w-3" aria-hidden="true" />
                DRIFT RTC
              </span>
              <span className="mt-1 block font-bold text-ok">±{activeNode.rtcDriftPpm} ppm</span>
            </div>

            <div className="border border-line bg-canvas p-2.5">
              <span className="flex items-center gap-1 text-[10px] text-muted">
                <Zap className="h-3 w-3" aria-hidden="true" />
                STORAGE
              </span>
              <span className="mt-1 block font-bold text-ink">W25Q32 OK</span>
            </div>
          </div>

          {/* Layar OLED 0.96 inci SSD1306 Virtual dengan DecryptedText */}
          <div className="relative mt-4 overflow-hidden border-2 border-line-strong bg-[#05080F] p-3.5 font-mono text-xs text-[#60A5FA] tabular-nums">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-1.5 text-[10px]">
              <span className="text-[#FACC15]">OLED 0.96&quot; SSD1306 (0x3C)</span>
              <span className="flex items-center gap-1.5">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    lastTapFlash === 'OK' ? 'bg-[#22C55E]' : 'bg-[#1E293B]'
                  }`}
                />
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    lastTapFlash === 'ERR' ? 'bg-[#EF4444]' : 'bg-[#1E293B]'
                  }`}
                />
                <span className="inline-block h-2 w-2 rounded-full bg-[#38BDF8]" />
              </span>
            </div>
            <div className="mt-2 space-y-1 text-[#E2E8F0]">
              <div className="font-bold text-[#22C55E]">
                <DecryptedText
                  key={`oled-0-${oledLines[0]}`}
                  text={oledLines[0]}
                  animateOn="view"
                  effect="scramble"
                  sequential
                  speed={20}
                  maxIterations={5}
                  scrambleColor={lastTapFlash === 'ERR' ? '#F87171' : '#FF551A'}
                  characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-_/#"
                />
              </div>
              <div>
                <DecryptedText
                  key={`oled-1-${oledLines[1]}`}
                  text={oledLines[1]}
                  animateOn="view"
                  effect="scramble"
                  sequential
                  speed={20}
                  maxIterations={5}
                  scrambleColor={lastTapFlash === 'ERR' ? '#F87171' : '#FF551A'}
                  characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-_/#±"
                />
              </div>
              <div className="text-[#94A3B8]">
                <DecryptedText
                  key={`oled-2-${oledLines[2]}`}
                  text={oledLines[2]}
                  animateOn="view"
                  effect="scramble"
                  sequential
                  speed={20}
                  maxIterations={5}
                  scrambleColor={lastTapFlash === 'ERR' ? '#F87171' : '#FF551A'}
                  characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-_/#>"
                />
              </div>
            </div>
            {activeNode.waterproofTestActive && (
              <div className="mt-2 border-t border-[#1E293B] pt-1.5 text-[10px] font-bold text-[#38BDF8]">
                [UJI SEMPROT AIR AKTIF] GASKET SILIKON IP67 RAPAT - RF 13.56MHZ STABIL
              </div>
            )}
          </div>
        </div>

        {/* Kanan: Simulator Tap Gelang RFID Manual dengan ClickSpark */}
        <div className="flex flex-col justify-between p-5 md:col-span-6">
          <div>
            <span className="font-mono text-[10px] font-bold text-brand-text">
              SIMULATOR TAP GELANG RFID (13.56 MHZ)
            </span>
            <p className="mt-1 text-xs text-muted">
              Pilih pelari lalu tekan tombol TAP untuk menyuntikkan peristiwa punch langsung ke
              mesin verifikasi anti-cheat dan AI Isolation Forest.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="sim-runner-select"
                  className="block font-mono text-[11px] font-bold text-ink"
                >
                  PILIH PESERTA (GELANG NTAG215)
                </label>
                <select
                  id="sim-runner-select"
                  value={tapBib}
                  onChange={(e) => setTapBib(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full border border-line-strong bg-canvas px-3 font-mono text-xs text-ink"
                >
                  {runners.map((r) => (
                    <option key={r.bib} value={r.bib}>
                      #{r.bib} - {r.name} ({r.club}) [{r.status}]
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div className="border border-line bg-canvas p-2.5">
                  <span className="block text-[10px] text-muted">POS TARGET</span>
                  <span className="font-bold text-brand-text">{activeNode.code}</span>
                </div>
                <div className="border border-line bg-canvas p-2.5">
                  <span className="block text-[10px] text-muted">DUAL STORAGE</span>
                  <span className="font-bold text-ok">TAG + FLASH 4MB</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <ClickSpark
              sparkColor="#ff551a"
              shape="line"
              sparkCount={10}
              sparkSize={12}
              sparkRadius={28}
              duration={420}
            >
              <button
                type="button"
                onClick={() => onSimulateTap(tapBib, activeNode.code)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-brand px-4 font-mono text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition-transform hover:brightness-110 active:scale-[0.99]"
              >
                <Nfc className="h-4 w-4" aria-hidden="true" />
                <span>
                  TAP GELANG #{tapBib} KE {activeNode.code} (&lt;50MS)
                </span>
              </button>
            </ClickSpark>
          </div>
        </div>
      </div>
    </div>
  );
};