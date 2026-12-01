import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const NAV_LINKS = [
  { label: 'SISTEM', to: '/#sistem' },
  { label: 'HARDWARE', to: '/hardware' },
  { label: 'LEADERBOARD', to: '/leaderboard' },
  { label: 'BISNIS', to: '/#bisnis' },
];

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (to: string) => {
    if (to.startsWith('/#')) return location.pathname === '/' && location.hash === to.slice(1);
    return location.pathname === to;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-stretch justify-between">
        {/* Brand Kiri */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 border-r border-line px-5 sm:px-7"
          aria-label="Beranda ORIVEX"
        >
          <span className="font-display text-2xl tracking-tight text-ink">
            ORIVEX<sup className="ml-0.5 font-mono text-[10px] text-brand-text">®</sup>
          </span>
          <span className="hidden border-l border-line pl-3 font-mono text-[10px] uppercase leading-tight text-muted lg:block">
            TIMING &amp; AI<br />SAFETY SYSTEM
          </span>
        </Link>

        {/* Link Navigasi Tengah (Desktop) */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 px-6 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`font-mono text-xs font-medium tracking-wider transition-colors ${
                isActive(item.to)
                  ? 'text-brand-text underline underline-offset-4'
                  : 'text-ink hover:text-brand-text'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Kanan: Theme Switcher + Blok CTA Oranye */}
        <div className="flex items-stretch">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
            className="flex min-w-[44px] items-center justify-center gap-2 border-l border-line px-4 font-mono text-xs font-medium text-ink transition-colors hover:bg-elevated"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">DARK</span>
              </>
            ) : (
              <>
                <Sun className="h-4 w-4 text-brand" aria-hidden="true" />
                <span className="hidden sm:inline">LIGHT</span>
              </>
            )}
          </button>

          <Link
            to="/console"
            className="hidden items-center gap-3 bg-brand px-6 font-mono text-xs font-bold tracking-wider text-[#0B0B0D] transition-transform hover:brightness-110 sm:flex"
          >
            <span>BUKA KONSOL</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          {/* Hamburger Mobile */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="flex min-w-[48px] items-center justify-center border-l border-line px-3 text-ink md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="border-t border-line bg-surface md:hidden">
          <nav aria-label="Navigasi mobile" className="flex flex-col divide-y divide-line">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] items-center justify-between px-6 font-mono text-xs font-semibold tracking-wider text-ink hover:bg-elevated"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden="true" />
              </Link>
            ))}
            <Link
              to="/console"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[52px] items-center justify-between bg-brand px-6 font-mono text-xs font-bold tracking-wider text-[#0B0B0D]"
            >
              <span>BUKA KONSOL ESP32</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};