import React, { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';

const ConsolePage = lazy(() =>
  import('./pages/ConsolePage').then((m) => ({ default: m.ConsolePage }))
);
const LeaderboardPage = lazy(() =>
  import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage }))
);
const HardwarePage = lazy(() =>
  import('./pages/HardwarePage').then((m) => ({ default: m.HardwarePage }))
);

export const App: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <div className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1440px] px-6 py-16 font-mono text-xs text-muted sm:px-10">
              MEMUAT MODUL ORIVEX...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/console" element={<ConsolePage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/hardware" element={<HardwarePage />} />
          </Routes>
        </Suspense>
      </div>
      <Footer />
    </div>
  );
};

export default App;