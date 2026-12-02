import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { HeroBrutalist } from '../components/home/HeroBrutalist';
import { CorePillarsBand } from '../components/home/CorePillarsBand';
import { ManifestoBanner } from '../components/home/ManifestoBanner';
import { ModuleShowcaseGrid } from '../components/home/ModuleShowcaseGrid';
import { EconomicsSection } from '../components/home/EconomicsSection';
import ScrollVelocity from '../components/reactbits/ScrollVelocity';

export const HomePage: React.FC = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

  return (
    <main>
      <HeroBrutalist />

      {/* Pita Ticker Pemisah ScrollVelocity */}
      <div className="border-b border-line bg-brand py-2.5 text-[#0B0B0D]">
        <ScrollVelocity
          texts={['ORIVEX TIMING • IP67 • 13.56 MHZ • AI SAFETY SAR • ESP-NOW OFFLINE •']}
          velocity={42}
          numCopies={6}
          fontSize={12}
          fontWeight={700}
          color="#0B0B0D"
          pauseOnHover
          draggable
          className="font-mono uppercase tracking-[0.18em]"
        />
      </div>

      <CorePillarsBand />
      <ManifestoBanner />
      <ModuleShowcaseGrid />
      <EconomicsSection />
    </main>
  );
};