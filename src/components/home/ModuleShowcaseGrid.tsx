import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import SpotlightCard from '../reactbits/SpotlightCard';
import LatticeLoader from '../reactbits/LatticeLoader';
import CallChip from '../reactbits/CallChip';
import CountUp from '../reactbits/CountUp';

export const ModuleShowcaseGrid: React.FC = () => {
  const { theme } = useTheme();
  const signalHex = theme === 'light' ? '#ff4500' : '#ff551a';

  return (
    <section className="border-b border-line bg-canvas">
      <div className="mx-auto flex max-w-[1440px] flex-col md:flex-row">
        {/* Label Vertikal Kiri */}
        <div className="flex items-center border-b border-line px-6 py-4 md:w-16 md:justify-center md:border-b-0 md:border-r md:px-0">
          <span className="font-mono text-[11px] font-bold tracking-[0.22em] text-muted md:writing-vertical">
            MODUL UTAMA
          </span>
        </div>

        {/* Grid Asimetris 01/ sampai 04/ */}
        <div className="grid flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-12">
          {/* 01/ Kiri Tinggi: SpotlightCard + LatticeLoader 4/4 SYNC */}
          <SpotlightCard
            theme={theme}
            spotlightColor={signalHex}
            intensity={0.13}
            spotlightSize={260}
            borderGlow={0.7}
            className="p-0 lg:col-span-4 lg:row-span-2"
          >
            <Link
              to="/console"
              className="group flex h-full flex-col justify-between p-6 transition-colors"
            >
              <div>
                <span className="font-mono text-xs font-bold text-brand-text">01 /</span>
                <h3 className="mt-2 font-display text-4xl uppercase leading-none text-ink">
                  COMMAND
                  <br />
                  CONSOLE
                </h3>
                <p className="mt-2 font-mono text-[11px] uppercase text-muted">
                  WEB SERIAL USB-C, PETA POS &amp; SIMULATOR DEMO
                </p>
                <ArrowUpRight
                  className="mt-4 h-5 w-5 text-ink transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-8 border border-line bg-elevated p-4 font-mono text-[11px] text-ink tabular-nums">
                <div className="flex items-center justify-between border-b border-line pb-2">
                  <span>NODE AKTIF</span>
                  <LatticeLoader
                    status="working"
                    pattern="orbit"
                    grid={3}
                    shape="square"
                    label="4 / 4 SYNC"
                    color="var(--status-ok)"
                    doneColor="var(--status-ok)"
                    cellSize={3}
                    gap={1.5}
                    fontSize={10.5}
                    showTimer={false}
                    className="text-ok"
                  />
                </div>
                <div className="mt-2 space-y-1.5 text-muted">
                  <div className="flex justify-between">
                    <span>START (890m)</span>
                    <span className="text-ink">98% BAT</span>
                  </div>
                  <div className="flex justify-between">
                    <span>POS 31 (1040m)</span>
                    <span className="text-ink">94% BAT</span>
                  </div>
                  <div className="flex justify-between">
                    <span>POS 32 (1215m)</span>
                    <span className="text-ink">91% BAT</span>
                  </div>
                  <div className="flex justify-between">
                    <span>FINISH (910m)</span>
                    <span className="text-ink">USB-C</span>
                  </div>
                </div>
              </div>
            </Link>
          </SpotlightCard>

          {/* 02/ Tengah Atas (Blok Penuh Safety Orange + CallChip Alert) */}
          <Link
            to="/console"
            className="group flex flex-col justify-between border border-brand bg-brand p-6 text-[#0B0B0D] transition-transform hover:brightness-105 lg:col-span-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold">02 /</span>
                <CallChip
                  icon="search"
                  name="IF-SCORE"
                  argument="> 0.60 SAR"
                  status="done"
                  size={24}
                  radius={0}
                  color="#F4F4F0"
                  surfaceColor="#0B0B0D"
                  doneColor="#FF551A"
                  showTimer={false}
                  className="border-[#0B0B0D] font-mono"
                />
              </div>
              <h3 className="mt-2 font-display text-4xl uppercase leading-none">
                AI SAFETY
                <br />
                ISOLATION
              </h3>
              <p className="mt-2 font-mono text-[11px] uppercase opacity-85">
                EARLY SAR ALERT &amp; DETEKSI ANOMALI PACE
              </p>
              <ArrowUpRight
                className="mt-4 h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </div>

            <div className="mt-6 border border-[#0B0B0D]/30 bg-[#0B0B0D]/10 p-3 font-mono text-[11px] font-semibold tabular-nums">
              IF-SCORE &gt; 0.60 → PICU PERINGATAN TIM SAR SEGMEN POS 31-32
            </div>
          </Link>

          {/* 03/ Kanan Atas: SpotlightCard + CountUp 150 MS */}
          <SpotlightCard
            theme={theme}
            spotlightColor={signalHex}
            intensity={0.13}
            spotlightSize={240}
            borderGlow={0.7}
            className="p-0 lg:col-span-4"
          >
            <Link
              to="/leaderboard"
              className="group flex h-full flex-col justify-between p-6 transition-colors"
            >
              <div>
                <span className="font-mono text-xs font-bold text-brand-text">03 /</span>
                <h3 className="mt-2 font-display text-4xl uppercase leading-none text-ink">
                  LIVE QR
                  <br />
                  SCOREBOARD
                </h3>
                <p className="mt-2 font-mono text-[11px] uppercase text-muted">
                  SUPABASE REALTIME &amp; KARTU SHARE ATLET
                </p>
                <ArrowUpRight
                  className="mt-4 h-5 w-5 text-ink transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-line pt-3 font-mono text-[11px] text-muted">
                <span>LATENSI SYNC</span>
                <span className="font-bold text-ink tabular-nums">
                  <CountUp
                    from={0}
                    to={150}
                    prefix="< "
                    suffix=" MS"
                    duration={1.1}
                    easing="expo"
                    trigger="view"
                    replayOnHover
                  />
                </span>
              </div>
            </Link>
          </SpotlightCard>

          {/* 04/ Bawah Lebar: Gelap Architectural Hardware Card + SpotlightCard */}
          <SpotlightCard
            theme="dark"
            spotlightColor="#ff551a"
            intensity={0.16}
            spotlightSize={300}
            borderGlow={0.75}
            className="p-0 lg:col-span-8"
            style={
              {
                '--spotlight-card-surface': '#0B0B0D',
                '--spotlight-card-border': '#27272E',
              } as React.CSSProperties
            }
          >
            <Link
              to="/hardware"
              className="group flex h-full flex-col justify-between p-6 text-[#F4F4F0] sm:flex-row sm:items-end"
            >
              <div className="max-w-md">
                <span className="font-mono text-xs font-bold text-[#FF551A]">04 /</span>
                <h3 className="mt-2 font-display text-4xl uppercase leading-none">
                  HARDWARE IP67 &amp; PCB 2-LAYER
                </h3>
                <p className="mt-2 font-mono text-[11px] uppercase text-[#A6A6AE]">
                  ESP32-S3-WROOM-1, PN532 SPI, DS3231SN, W25Q32JV 4MB, AP2112K-3.3 600MA
                </p>
                <ArrowUpRight
                  className="mt-4 h-5 w-5 text-[#FF551A] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#27272E] pt-4 font-mono text-[11px] tabular-nums sm:mt-0 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                <div>
                  <span className="block text-[#A6A6AE]">CAD ASSEMBLY</span>
                  <span className="font-bold">12 PART B-REP</span>
                </div>
                <div>
                  <span className="block text-[#A6A6AE]">AUDIT DRC PCB</span>
                  <span className="font-bold text-[#22C55E]">0 ERROR</span>
                </div>
                <div>
                  <span className="block text-[#A6A6AE]">DAYA SIAGA</span>
                  <span className="font-bold">~44 HARI</span>
                </div>
                <div>
                  <span className="block text-[#A6A6AE]">HARGA GELANG</span>
                  <span className="font-bold text-[#FF551A]">RP 12.000</span>
                </div>
              </div>
            </Link>
          </SpotlightCard>
        </div>

        {/* Pita Oranye Vertikal Kanan */}
        <Link
          to="/console"
          className="flex min-h-[48px] items-center justify-center bg-brand px-4 font-mono text-xs font-bold tracking-[0.2em] text-[#0B0B0D] transition-colors hover:brightness-110 md:w-14 md:px-0"
        >
          <span className="md:writing-vertical">BUKA SEMUA MODUL</span>
        </Link>
      </div>
    </section>
  );
};