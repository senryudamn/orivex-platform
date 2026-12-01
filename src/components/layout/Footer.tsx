import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="band-dark border-t">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-[var(--border-band)] md:grid-cols-12 md:divide-x md:divide-y-0">
        <div className="p-6 sm:p-10 md:col-span-6">
          <div className="font-display text-4xl tracking-tight text-[var(--text-on-band)]">
            ORIVEX<span className="text-brand">.</span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--text-on-band-muted)]">
            Platform pencatat waktu orienteering, trail run, dan deteksi keselamatan hutan
            berbasis ESP32-S3, NFC 13,56 MHz, protokol ESP-NOW offline, dan algoritma Isolation
            Forest.
          </p>
          <p className="mt-6 font-mono text-xs text-[var(--text-on-band-muted)]">
            YOGYAKARTA, INDONESIA / REV 2.1 HARDWARE + CLOUDFLARE + SUPABASE
          </p>
        </div>

        <div className="p-6 sm:p-10 md:col-span-3">
          <h2 className="font-mono text-xs font-bold tracking-widest text-brand">NAVIGASI</h2>
          <ul className="mt-4 space-y-3 font-mono text-xs">
            <li>
              <Link to="/" className="hover:text-brand">
                01 / BERANDA
              </Link>
            </li>
            <li>
              <Link to="/console" className="hover:text-brand">
                02 / KONSOL ESP32 &amp; AI SAR
              </Link>
            </li>
            <li>
              <Link to="/leaderboard" className="hover:text-brand">
                03 / LIVE LEADERBOARD QR
              </Link>
            </li>
            <li>
              <Link to="/hardware" className="hover:text-brand">
                04 / BLUEPRINT HARDWARE
              </Link>
            </li>
          </ul>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-10 md:col-span-3">
          <div>
            <h2 className="font-mono text-xs font-bold tracking-widest text-brand">AKSES CEPAT</h2>
            <p className="mt-3 text-sm text-[var(--text-on-band-muted)]">
              Siap uji coba langsung dengan modul ESP32-S3 via kabel USB-C atau mode simulasi
              offline.
            </p>
          </div>
          <Link
            to="/console"
            className="mt-6 inline-flex min-h-[44px] items-center justify-between bg-brand px-5 font-mono text-xs font-bold tracking-wider text-[#0B0B0D] transition-transform hover:translate-x-0.5"
          >
            <span>JALANKAN KONSOL</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </footer>
  );
};