"use client";

import { useState } from 'react';
import WorldMap from './components/WorldMap';
import Timeline from './components/Timeline';
import PieCharts from './components/PieCharts';

export default function Home() {
  const [currentYear, setCurrentYear] = useState<number>(1945);

  return (
    <main>
      <WorldMap />
      <Timeline currentYear={currentYear} setCurrentYear={setCurrentYear} />
      <PieCharts currentYear={currentYear} />
    </main>
  );
}
