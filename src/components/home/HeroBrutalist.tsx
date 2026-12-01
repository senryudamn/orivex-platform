import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export const HeroBrutalist: React.FC = () => {
  return (
    <section className="relative overflow-hidden border-b border-line bg-canvas">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Kiri: Tipografi Display Raksasa + Subcopy Monospace */}
        <div className="relative z-10 flex flex-col justify-between px-6 py-10 sm:px-10 sm:py-14 lg:col-span-7 lg:py-16">
          <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <h1 className="font-display text-[clamp(4.2rem,10.5vw,8.6rem)] uppercase leading-[0.88] tracking-[-0.03em] text-ink">
                TIMING
                <br />
                HUTAN
                <br />
                TANPA
                <br />
                <span className="text-brand">KOMPROMI.</span>
              </h1>
            </div>

            <div className="sm:col-span-5 sm:pt-3">
              <p className="font-mono text-xs uppercase leading-relaxed tracking-wide text-muted sm:text-[13px]">
                SISTEM E-PUNCH IP67 DAN AI SAFETY UNTUK ORIENTEERING, TRAIL RUN, SERTA WISATA
                ALAM. HEMAT 84,5% DIBANDING PERANGKAT IMPOR.
              </p>
              <div className="mt-6 border-t border-line pt-4 font-mono text-[11px] text-ink tabular-nums">
                <div className="flex justify-between py-1">
                  <span className="text-muted">RESPON TAP NFC</span>
                  <span className="font-bold">&lt; 50 MS</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted">PRESISI RTC</span>
                  <span className="font-bold">DS3231 ±2 PPM</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted">SINKRONISASI</span>
                  <span className="font-bold">ESP-NOW OFFLINE</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link
              to="/console"
              className="group inline-flex min-h-[44px] items-center gap-2 border-b-2 border-ink pb-1 font-mono text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:border-brand hover:text-brand-text"
            >
              <span>BUKA KONSOL LIVE</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <Link
              to="/hardware"
              className="group inline-flex min-h-[44px] items-center gap-2 border-b border-line-strong pb-1 font-mono text-xs font-medium uppercase tracking-wider text-muted transition-colors hover:border-ink hover:text-ink"
            >
              <span>LIHAT BLUEPRINT IP67</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Kanan: Blok Geometri Oranye Bleed + Artefak Blueprint Monokrom + Stamp */}
        <div className="relative min-h-[400px] border-t border-line lg:col-span-5 lg:min-h-[600px] lg:border-l lg:border-t-0">
          {/* Blok huruf O oranye raksasa sebagai background bleed */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-[62%] bg-brand"
          >
            <div className="absolute right-[-18%] top-[10%] h-[58%] w-[82%] bg-canvas" />
          </div>

          {/* Artefak Visual Teknis Monokrom (Bisa diganti <img src="/assets/hero-prototype.jpg" /> saat foto fisik siap) */}
          <div className="relative z-10 flex h-full items-center justify-center p-8 sm:p-12">
            <div className="relative w-full max-w-[360px] border border-line-strong bg-[#0B0B0D] p-6 text-[#F4F4F0]">
              <div className="flex items-center justify-between border-b border-[#27272E] pb-3 font-mono text-[10px] tracking-widest text-[#A6A6AE]">
                <span>UNIT FISIK: POS-31</span>
                <span className="text-[#22C55E]">IP67 / 13.56MHZ</span>
              </div>

              {/* Gambar Ortografis SVG Stasiun Kontrol ORIVEX */}
              <svg
                viewBox="0 0 300 220"
                className="my-5 h-auto w-full"
                role="img"
                aria-label="Ilustrasi teknis stasiun kontrol ORIVEX 120x80mm"
              >
                {/* Kontur topografi latar */}
                <circle cx="150" cy="110" r="95" fill="none" stroke="#27272E" strokeWidth="1" strokeDasharray="4 4" />
                <circle cx="150" cy="110" r="68" fill="none" stroke="#27272E" strokeWidth="1" />
                {/* Loop webbing kiri */}
                <rect x="26" y="68" width="22" height="84" rx="6" fill="none" stroke="#F4F4F0" strokeWidth="2.5" />
                <rect x="33" y="84" width="8" height="52" rx="2" fill="#0B0B0D" stroke="#A6A6AE" strokeWidth="1.5" />
                {/* Bodi utama casing 120x80 */}
                <rect x="48" y="34" width="218" height="152" rx="16" fill="#141418" stroke="#F4F4F0" strokeWidth="3" />
                {/* Bumper sudut TPU */}
                <path d="M48 60 V50 A16 16 0 0 1 64 34 H76" fill="none" stroke="#FF551A" strokeWidth="5" />
                <path d="M238 34 H250 A16 16 0 0 1 266 50 V60" fill="none" stroke="#FF551A" strokeWidth="5" />
                <path d="M48 160 V170 A16 16 0 0 0 64 186 H76" fill="none" stroke="#FF551A" strokeWidth="5" />
                <path d="M238 186 H250 A16 16 0 0 0 266 170 V160" fill="none" stroke="#FF551A" strokeWidth="5" />
                {/* Zona TAP NFC */}
                <circle cx="122" cy="106" r="42" fill="#0B0B0D" stroke="#FF551A" strokeWidth="2" />
                <circle cx="122" cy="106" r="28" fill="none" stroke="#FF551A" strokeWidth="1.2" strokeDasharray="3 3" />
                <text x="122" y="103" textAnchor="middle" fill="#F4F4F0" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700">
                  TAP / PUNCH
                </text>
                <text x="122" y="116" textAnchor="middle" fill="#FF551A" fontFamily="JetBrains Mono, monospace" fontSize="8">
                  13.56 MHZ
                </text>
                {/* Jendela OLED 0.96 inci */}
                <rect x="180" y="64" width="64" height="38" fill="#05070B" stroke="#F4F4F0" strokeWidth="1.8" />
                <text x="186" y="79" fill="#22C55E" fontFamily="JetBrains Mono, monospace" fontSize="8">
                  POS 31 OK
                </text>
                <text x="186" y="93" fill="#F4F4F0" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700">
                  08:14:22
                </text>
                {/* 3x LED Light Pipe */}
                <circle cx="192" cy="118" r="4" fill="#22C55E" />
                <circle cx="212" cy="118" r="4" fill="#FF551A" />
                <circle cx="232" cy="118" r="4" fill="#38BDF8" />
                {/* Kisi Buzzer 85dB */}
                <circle cx="212" cy="148" r="12" fill="none" stroke="#6E6E7A" strokeWidth="1.5" />
                <circle cx="212" cy="148" r="2" fill="#A6A6AE" />
                <circle cx="205" cy="148" r="1.5" fill="#A6A6AE" />
                <circle cx="219" cy="148" r="1.5" fill="#A6A6AE" />
                <circle cx="212" cy="141" r="1.5" fill="#A6A6AE" />
                <circle cx="212" cy="155" r="1.5" fill="#A6A6AE" />
              </svg>

              <div className="grid grid-cols-3 border-t border-[#27272E] pt-3 font-mono text-[10px] tabular-nums">
                <div>
                  <span className="block text-[#A6A6AE]">DIMENSI</span>
                  <span className="font-bold">120×80×45</span>
                </div>
                <div>
                  <span className="block text-[#A6A6AE]">BATERAI</span>
                  <span className="font-bold">18650 3Ah</span>
                </div>
                <div>
                  <span className="block text-[#A6A6AE]">HARGA SET</span>
                  <span className="font-bold text-[#FF551A]">RP 6,2 JT</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stempel Melingkar Kanan Bawah (Identitas Motif Referensi) */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 right-4 z-20 flex h-24 w-24 items-center justify-center rounded-full border border-line bg-canvas sm:bottom-6 sm:right-6 sm:h-28 sm:w-28"
          >
            <svg viewBox="0 0 100 100" className="animate-stamp-spin h-full w-full p-1">
              <defs>
                <path
                  id="orivexStampPath"
                  d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                />
              </defs>
              <text
                fill="currentColor"
                className="font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] text-ink"
              >
                <textPath href="#orivexStampPath">
                  ORIVEX TIMING • IP67 • AI SAFETY •
                </textPath>
              </text>
            </svg>
            <span className="pointer-events-none absolute font-display text-2xl text-ink">
              O<span className="text-brand">.</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};