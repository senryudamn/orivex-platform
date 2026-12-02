import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import AnimatedContent from '../reactbits/AnimatedContent';
import SpotlightCard from '../reactbits/SpotlightCard';

const PILLARS = [
  {
    num: '01',
    title: 'E-PUNCH < 50 MS',
    desc: 'Pembacaan gelang silikon RFID Rp12.000 dengan simpan ganda di tag NTAG215 dan memori Flash 4 MB anti hilang.',
    to: '/hardware',
  },
  {
    num: '02',
    title: 'ESP-NOW OFFLINE',
    desc: 'Sinkronisasi jam presisi DS3231 (±2 ppm) antarpos kontrol di zona hutan tanpa bergantung sinyal seluler.',
    to: '/console',
  },
  {
    num: '03',
    title: 'AI SAFETY SAR',
    desc: 'Algoritma Isolation Forest mendeteksi anomali keterlambatan peserta antarpos untuk peringatan dini cedera atau tersesat.',
    to: '/console',
  },
  {
    num: '04',
    title: 'CLOUD & STRUK 3D',
    desc: 'Verifikasi otomatis missed punch, cetak struk split-time 58 mm di garis finish, serta papan skor QR real-time.',
    to: '/leaderboard',
  },
];

export const CorePillarsBand: React.FC = () => {
  return (
    <section id="sistem" className="band-dark border-b">
      <div className="mx-auto flex max-w-[1440px] flex-col md:flex-row">
        {/* Label Vertikal Kiri */}
        <div className="flex items-center justify-between border-b border-[var(--border-band)] px-6 py-4 md:w-16 md:flex-col md:justify-center md:border-b-0 md:border-r md:px-0">
          <span className="font-mono text-[11px] font-bold tracking-[0.22em] text-[var(--text-on-band-muted)] md:writing-vertical">
            SISTEM INTI
          </span>
        </div>

        {/* 4 Kolom Pilar dengan AnimatedContent Stagger + SpotlightCard Signal Orange */}
        <AnimatedContent
          trigger="scroll"
          distance={28}
          duration={0.55}
          stagger={0.08}
          threshold={0.12}
          className="grid flex-1 grid-cols-1 divide-y divide-[var(--border-band)] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0"
        >
          {PILLARS.map((item) => (
            <SpotlightCard
              key={item.num}
              theme="dark"
              spotlightColor="#ff551a"
              intensity={0.14}
              spotlightSize={250}
              borderGlow={0.5}
              proximity={70}
              className="p-0"
              style={
                {
                  '--spotlight-card-surface': 'transparent',
                  '--spotlight-card-border': 'transparent',
                  '--spotlight-card-shadow': 'none',
                } as React.CSSProperties
              }
            >
              <Link
                to={item.to}
                className="group flex h-full flex-col justify-between p-7 transition-colors hover:bg-[var(--bg-band-surface)]/70 sm:p-8"
              >
                <div>
                  <span className="font-mono text-sm font-bold text-brand tabular-nums">
                    {item.num}
                  </span>
                  <h2 className="mt-3 font-display text-2xl uppercase tracking-tight text-[var(--text-on-band)]">
                    {item.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-on-band-muted)]">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-8 flex items-center gap-2 font-mono text-xs text-[var(--text-on-band)]">
                  <span className="opacity-70 transition-opacity group-hover:opacity-100">
                    DETAIL
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-brand transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </SpotlightCard>
          ))}
        </AnimatedContent>
      </div>
    </section>
  );
};