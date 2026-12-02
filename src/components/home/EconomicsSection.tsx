import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import SpotlightCard from '../reactbits/SpotlightCard';
import ElectricBorder from '../reactbits/ElectricBorder';
import CountUp from '../reactbits/CountUp';
import ElasticSlider from '../reactbits/ElasticSlider';
import Counter from '../reactbits/Counter';
import SpringCheck from '../reactbits/SpringCheck';
import Magnet from '../reactbits/Magnet';

const FORMAT_IDR = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export const EconomicsSection: React.FC = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const signalHex = isLight ? '#ff4500' : '#ff551a';

  const [eventsPerYear, setEventsPerYear] = useState<number>(6);
  const [athletesPerEvent, setAthletesPerEvent] = useState<number>(120);
  const [includeSaas, setIncludeSaas] = useState<boolean>(true);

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
  const annualSaasRevenue = includeSaas ? 1_200_000 : 0;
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

        {/* 3 Metrik Pasar TAM / SAM / SOM: SpotlightCard + CountUp + ElectricBorder pada SOM */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <SpotlightCard
            theme={theme}
            spotlightColor={signalHex}
            intensity={0.13}
            spotlightSize={250}
            borderGlow={0.7}
            className="p-6"
          >
            <span className="font-mono text-xs text-muted">TAM NASIONAL (4 SEGMEN)</span>
            <div className="mt-2 font-display text-5xl text-ink tabular-nums">
              <CountUp
                from={0}
                to={43.73}
                decimals={2}
                prefix="RP "
                suffix=" M"
                duration={1.25}
                easing="expo"
                trigger="view"
                replayOnHover
              />
            </div>
            <p className="mt-2 text-sm text-muted">
              Mencakup 1.485 Mapala, 4.359 SMA/SMK, 189 TN/TWA, Desa Wisata, dan ekosistem trail
              run Indonesia.
            </p>
          </SpotlightCard>

          <SpotlightCard
            theme={theme}
            spotlightColor={signalHex}
            intensity={0.13}
            spotlightSize={250}
            borderGlow={0.7}
            className="p-6"
          >
            <span className="font-mono text-xs text-muted">SAM KORIDOR JAWA &amp; BALI</span>
            <div className="mt-2 font-display text-5xl text-ink tabular-nums">
              <CountUp
                from={0}
                to={9.14}
                decimals={2}
                prefix="RP "
                suffix=" M"
                duration={1.25}
                easing="expo"
                trigger="view"
                replayOnHover
              />
            </div>
            <p className="mt-2 text-sm text-muted">
              20,9% dari TAM dengan pusat kepadatan kampus (192 PT di DIY) dan jadwal trail run
              terpadat.
            </p>
          </SpotlightCard>

          <ElectricBorder
            color={signalHex}
            theme={theme}
            speed={0.95}
            chaos={0.35}
            spread={0.38}
            strands={2}
            thickness={1.2}
            glow={isLight ? 0.25 : 0.55}
            intensity={0.82}
            arcs={1}
            flicker={0.3}
            borderRadius={0}
            interactive
          >
            <SpotlightCard
              theme={theme}
              spotlightColor={signalHex}
              intensity={0.16}
              spotlightSize={260}
              borderGlow={0.8}
              className="h-full p-6"
            >
              <span className="font-mono text-xs font-bold text-brand-text">
                SOM TARGET TAHUN KE-3
              </span>
              <div className="mt-2 font-display text-5xl text-brand-text tabular-nums">
                <CountUp
                  from={0}
                  to={579.8}
                  decimals={1}
                  prefix="RP "
                  suffix=" JT"
                  duration={1.25}
                  easing="expo"
                  trigger="view"
                  replayOnHover
                />
              </div>
              <p className="mt-2 text-sm text-muted">
                Blended Gross Margin 50,5% dari kombinasi Hardware (36,3%), Sewa (70%), Gelang
                Custom (47,2%), dan Cloud AI SaaS (85%).
              </p>
            </SpotlightCard>
          </ElectricBorder>
        </div>

        {/* Kalkulator Interaktif Perbandingan & Proyeksi: ElasticSlider + SpringCheck + Counter */}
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
                <div className="mb-1.5 flex justify-between font-mono text-xs">
                  <span className="font-semibold text-ink">JUMLAH EVENT PER TAHUN</span>
                  <span className="font-bold text-brand-text tabular-nums">
                    {eventsPerYear} EVENT
                  </span>
                </div>
                <ElasticSlider
                  value={eventsPerYear}
                  startingValue={2}
                  maxValue={30}
                  isStepped
                  stepSize={1}
                  onChange={setEventsPerYear}
                  valuePosition="none"
                  thickness={6}
                  activeThickness={10}
                  radius={0}
                  maxStretch={24}
                  bounce={0.4}
                  rangeColor="var(--accent-orange)"
                  trackColor="var(--border-grid)"
                  thumbColor="var(--text-primary)"
                  thumb
                  ariaLabel="Jumlah event per tahun"
                />
              </div>

              <div>
                <div className="mb-1.5 flex justify-between font-mono text-xs">
                  <span className="font-semibold text-ink">RATA-RATA PESERTA PER EVENT</span>
                  <span className="font-bold text-brand-text tabular-nums">
                    {athletesPerEvent} PELARI
                  </span>
                </div>
                <ElasticSlider
                  value={athletesPerEvent}
                  startingValue={30}
                  maxValue={500}
                  isStepped
                  stepSize={10}
                  onChange={setAthletesPerEvent}
                  valuePosition="none"
                  thickness={6}
                  activeThickness={10}
                  radius={0}
                  maxStretch={24}
                  bounce={0.4}
                  rangeColor="var(--accent-orange)"
                  trackColor="var(--border-grid)"
                  thumbColor="var(--text-primary)"
                  thumb
                  ariaLabel="Rata-rata peserta per event"
                />
              </div>

              <div className="border border-line bg-canvas px-3.5 py-1">
                <SpringCheck
                  label="Sertakan Langganan Cloud AI Safety (1 Lisensi · Rp1,2 jt/thn)"
                  checked={includeSaas}
                  onChange={setIncludeSaas}
                  color="var(--text-primary)"
                  fillColor="var(--accent-orange)"
                  checkColor="#0b0b0d"
                  boxSize={18}
                  boxRadius={0}
                  fontSize={11.5}
                  bounce={0.22}
                  strike="none"
                  doneOpacity={1}
                  className="w-full font-mono"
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
              <div className="flex items-center justify-between py-1">
                <span className="text-muted">TITIK IMPAS (BEP) 1 SET SEWA</span>
                <Counter
                  value={rentalBepEvents}
                  locale="id-ID"
                  suffix=" EVENT"
                  fontSize={13}
                  fontWeight={700}
                  textColor="var(--text-primary)"
                  duration={0.5}
                  bounce={0.18}
                  fade={0.2}
                  intro={false}
                  tabular
                  className="font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-elevated p-6 sm:p-8 lg:col-span-6">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
                ESTIMASI PENDAPATAN LAYANAN / TAHUN
              </span>
              <div className="mt-2 overflow-x-auto font-display text-ink tabular-nums">
                <Counter
                  value={estimatedAnnualTotal}
                  locale="id-ID"
                  prefix="Rp "
                  fontSize="clamp(2.4rem, 4.5vw, 3.6rem)"
                  fontWeight={400}
                  textColor="var(--text-primary)"
                  duration={0.55}
                  bounce={0.16}
                  stagger={0.025}
                  fade={0.22}
                  motionBlur
                  intro={false}
                  tabular
                  className="font-display"
                />
              </div>

              <div className="mt-6 space-y-2 border-t border-line pt-4 font-mono text-xs tabular-nums">
                <div className="flex justify-between">
                  <span className="text-muted">
                    Sewa Event + Operator (Rp1,5 jt × {eventsPerYear})
                  </span>
                  <span className="font-semibold text-ink">
                    {FORMAT_IDR.format(annualRentalGross)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">
                    Gelang RFID Custom (Rp18 rb × {eventsPerYear * athletesPerEvent})
                  </span>
                  <span className="font-semibold text-ink">
                    {FORMAT_IDR.format(annualTagRevenue)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Langganan Cloud AI Safety (1 Lisensi)</span>
                  <span className={`font-semibold ${includeSaas ? 'text-ink' : 'text-muted line-through'}`}>
                    {FORMAT_IDR.format(annualSaasRevenue)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Magnet padding={52} magnetStrength={5} maxOffset={7}>
                <Link
                  to="/console"
                  className="inline-flex min-h-[44px] items-center gap-3 bg-brand px-5 font-mono text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition-transform hover:brightness-110"
                >
                  <span>UJI DEMO KONSOL</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Magnet>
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