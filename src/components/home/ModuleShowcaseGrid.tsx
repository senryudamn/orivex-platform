import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export const ModuleShowcaseGrid: React.FC = () => {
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
          {/* 01/ Kiri Tinggi (Monokrom Terang/Surface) */}
          <Link
            to="/console"
            className="group flex flex-col justify-between border border-line bg-surface p-6 transition-colors hover:border-ink lg:col-span-4 lg:row-span-2"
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
              <div className="flex justify-between border-b border-line pb-2">
                <span>NODE AKTIF</span>
                <span className="font-bold text-ok">4 / 4 SYNC</span>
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

          {/* 02/ Tengah Atas (Blok Penuh Safety Orange) */}
          <Link
            to="/console"
            className="group flex flex-col justify-between border border-brand bg-brand p-6 text-[#0B0B0D] transition-transform hover:brightness-105 lg:col-span-4"
          >
            <div>
              <span className="font-mono text-xs font-bold">02 /</span>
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

          {/* 03/ Kanan Atas (Surface Kontras) */}
          <Link
            to="/leaderboard"
            className="group flex flex-col justify-between border border-line bg-surface p-6 transition-colors hover:border-ink lg:col-span-4"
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
              <span className="font-bold text-ink tabular-nums">&lt; 150 MS</span>
            </div>
          </Link>

          {/* 04/ Bawah Lebar (Gelap / Architectural Hardware Card) */}
          <Link
            to="/hardware"
            className="group flex flex-col justify-between border border-[#27272E] bg-[#0B0B0D] p-6 text-[#F4F4F0] transition-colors hover:border-brand lg:col-span-8 sm:flex-row sm:items-end"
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
        </div>

        {/* Pita Oranye Vertikal Kanan (Sesuai referensi) */}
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