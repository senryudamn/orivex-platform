import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { HeroBrutalist } from '../components/home/HeroBrutalist';
import { CorePillarsBand } from '../components/home/CorePillarsBand';
import { ManifestoBanner } from '../components/home/ManifestoBanner';
import { ModuleShowcaseGrid } from '../components/home/ModuleShowcaseGrid';
import { EconomicsSection } from '../components/home/EconomicsSection';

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
      <CorePillarsBand />
      <ManifestoBanner />
      <ModuleShowcaseGrid />
      <EconomicsSection />
    </main>
  );
};