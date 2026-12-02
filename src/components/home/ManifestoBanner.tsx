import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Magnet from '../reactbits/Magnet';

export const ManifestoBanner: React.FC = () => {
  return (
    <section className="band-dark border-b">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-end gap-8 px-6 py-14 sm:px-10 sm:py-20 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2 className="font-display text-[clamp(3.2rem,8.5vw,6.8rem)] uppercase leading-[0.9] tracking-[-0.025em] text-[var(--text-on-band)]">
            TINGGALKAN
            <br />
            KARTU PLONG
            <br />
            MANUAL.
          </h2>
        </div>

        <div className="flex flex-col items-start gap-5 lg:col-span-4 lg:pb-2">
          <p className="font-mono text-xs uppercase leading-relaxed tracking-wide text-[var(--text-on-band-muted)]">
            REKAP HASIL LOMBA BEBAS SENGKETA, BEBAS SAMPAH KERTAS DI HUTAN, DAN LANGSUNG
            TERHUBUNG KE ESP32-S3 LEWAT USB-C ATAU CLOUDFLARE.
          </p>
          <Magnet padding={56} magnetStrength={5} maxOffset={8} tilt={2}>
            <Link
              to="/console"
              className="inline-flex min-h-[48px] items-center gap-4 bg-brand px-6 font-mono text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition-transform hover:brightness-110"
            >
              <span>HUBUNGKAN ESP32 SEKARANG</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Magnet>
        </div>
      </div>
    </section>
  );
};