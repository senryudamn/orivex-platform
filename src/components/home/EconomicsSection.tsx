import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const FORMAT_IDR = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export const EconomicsSection: React.FC = () => {
  const [eventsPerYear, setEventsPerYear] = useState<number>(6);
  const [athletesPerEvent, setAthletesPerEvent] = useState<number>(120);

  // Perhitungan berbasis data terverifikasi (HPP Club Kit Rp3,95 jt, Harga Jual Rp6,2 jt, Sewa Rp1,5 jt/event)
  const sportidentKitCost = 39_986_000;
  const orivexClubCost = 6_200_000;
  const savingsAmount = sportidentKitCost - orivexClubCost;
  const savingsPct = ((savingsAmount / sportidentKitCost) * 100).toFixed(1);

  const rentalRevPerEvent = 1_500_000;
  const rentalOpsPerEvent = 450_000;
  const rentalNetContribution = rentalRevPerEvent - rentalOpsPerEvent;
  const rentalBepEvents = Math.ceil(3_950_000 / rentalNetContribution);

  const annualRentalGross = eventsPerYear * rentalRevPerEvent;
  const annualTagRevenue = eventsPerYear * athletesPerEvent * 18_000;
  const annualSaasRevenue = 1_200_000;
  const estimatedAnnualTotal = annualRentalGross + annualTagRevenue + annualSaasRevenue;

  return (
    <section id="bisnis" className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-bold tracking-widest text-brand-text">
              DATA PASAR &amp; EKONOMI UNIT
            </span>
            <h2 className="mt-2 font-display text-4xl uppercase tracking-tight text-ink sm:text-5xl">
              EFISIENSI 84,5% DAN MODEL HYBRID SAAS
            </h2>
          </div>
          <p className="max-w-md font-mono text-xs uppercase text-muted">
            SUMBER DATA: BPS (5.940 PT), KEMENDIKBUDRISTEK (29.058 SMA/SMK), KLHK (189 TN/TWA),
            DAN KATALOG RESMI SPORTIDENT.
          </p>
        </div>

        {/* 3 Metrik Pasar TAM / SAM / SOM */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="border border-line bg-surface p-6">
            <span className="font-mono text-xs text-muted">TAM NASIONAL (4 SEGMEN)</span>
            <div className="mt-2 font-display text-5xl text-ink tabular-nums">RP 43,73 M</div>
            <p className="mt-2 text-sm text-muted">
              Mencakup 1.485 Mapala, 4.359 SMA/SMK, 189 TN/TWA, Desa Wisata, dan ekosistem trail
              run Indonesia.
            </p>
          </div>

          <div className="border border-line bg-surface p-6">
            <span className="font-mono text-xs text-muted">SAM KORIDOR JAWA &amp; BALI</span>
            <div className="mt-2 font-display text-5xl text-ink tabular-nums">RP 9,14 M</div>
            <p className="mt-2 text-sm text-muted">
              20,9% dari TAM dengan pusat kepadatan kampus (192 PT di DIY) dan jadwal trail run
              terpadat.
            </p>
          </div>

          <div className="border border-brand bg-surface p-6">
            <span className="font-mono text-xs font-bold text-brand-text">
              SOM TARGET TAHUN KE-3
            </span>
            <div className="mt-2 font-display text-5xl text-brand-text tabular-nums">RP 579,8 JT</div>
            <p className="mt-2 text-sm text-muted">
              Blended Gross Margin 50,5% dari kombinasi Hardware (36,3%), Sewa (70%), Gelang
              Custom (47,2%), dan Cloud AI SaaS (85%).
            </p>
          </div>
        </div>

        {/* Kalkulator Interaktif Perbandingan & Proyeksi */}
        <div className="mt-8 grid grid-cols-1 border border-line bg-surface lg:grid-cols-12">
          <div className="border-b border-line p-6 sm:p-8 lg:col-span-6 lg:border-b-0 lg:border-r">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-brand-text">
              SIMULATOR ARUS KAS EO &amp; KLUB
            </h3>
            <p className="mt-1 text-sm text-muted">
              Geser parameter untuk melihat estimasi pendapatan layanan sewa, gelang custom, dan
              Cloud AI Safety per tahun.
            </p>

            <div className="mt-6 space-y-6">
              <div>
                <div className="flex justify-between font-mono text-xs">
                  <label htmlFor="events-slider" className="font-semibold text-ink">
                    JUMLAH EVENT PER TAHUN
                  </label>
                  <span className="font-bold text-brand-text tabular-nums">
                    {eventsPerYear} EVENT
                  </span>
                </div>
                <input
                  id="events-slider"
                  type="range"
                  min={2}
                  max={30}
                  value={eventsPerYear}
                  onChange={(e) => setEventsPerYear(Number(e.target.value))}
                  className="mt-2 h-2 w-full accent-[var(--accent-orange)]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-xs">
                  <label htmlFor="athletes-slider" className="font-semibold text-ink">
                    RATA-RATA PESERTA PER EVENT
                  </label>
                  <span className="font-bold text-brand-text tabular-nums">
                    {athletesPerEvent} PELARI
                  </span>
                </div>
                <input
                  id="athletes-slider"
                  type="range"
                  min={30}
                  max={500}
                  step={10}
                  value={athletesPerEvent}
                  onChange={(e) => setAthletesPerEvent(Number(e.target.value))}
                  className="mt-2 h-2 w-full accent-[var(--accent-orange)]"
                />
              </div>
            </div>

            <div className="mt-6 border-t border-line pt-4 font-mono text-xs tabular-nums">
              <div className="flex justify-between py-1">
                <span className="text-muted">HEMAT INVESTASI VS SPORTIDENT BASIC</span>
                <span className="font-bold text-ok">
                  {FORMAT_IDR.format(savingsAmount)} ({savingsPct}%)
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted">TITIK IMPAS (BEP) 1 SET SEWA</span>
                <span className="font-bold text-ink">{rentalBepEvents} EVENT</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-elevated p-6 sm:p-8 lg:col-span-6">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
                ESTIMASI PENDAPATAN LAYANAN / TAHUN
              </span>
              <div className="mt-2 font-display text-5xl text-ink tabular-nums sm:text-6xl">
                {FORMAT_IDR.format(estimatedAnnualTotal)}
              </div>

              <div className="mt-6 space-y-2 border-t border-line pt-4 font-mono text-xs tabular-nums">
                <div className="flex justify-between">
                  <span className="text-muted">Sewa Event + Operator (Rp1,5 jt × {eventsPerYear})</span>
                  <span className="font-semibold text-ink">{FORMAT_IDR.format(annualRentalGross)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Gelang RFID Custom (Rp18 rb × {eventsPerYear * athletesPerEvent})</span>
                  <span className="font-semibold text-ink">{FORMAT_IDR.format(annualTagRevenue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Langganan Cloud AI Safety (1 Lisensi)</span>
                  <span className="font-semibold text-ink">{FORMAT_IDR.format(annualSaasRevenue)}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/console"
                className="inline-flex min-h-[44px] items-center gap-3 bg-brand px-5 font-mono text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition-transform hover:brightness-110"
              >
                <span>UJI DEMO KONSOL</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/leaderboard"
                className="inline-flex min-h-[44px] items-center gap-2 border border-line-strong bg-surface px-5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:border-ink"
              >
                <span>LIHAT LEADERBOARD</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};