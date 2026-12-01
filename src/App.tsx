import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { ConsolePage } from './pages/ConsolePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { HardwarePage } from './pages/HardwarePage';

export const App: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/console" element={<ConsolePage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/hardware" element={<HardwarePage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
};

export default App;