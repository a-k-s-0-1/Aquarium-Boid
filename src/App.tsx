/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BoidCanvas } from './components/BoidCanvas';
import { Controls } from './components/Controls';
import { BoidConfig, SimulationStats } from './types';
import { Settings2 } from 'lucide-react';

export default function App() {
  const [isOpen, setIsOpen] = useState(true);
  const [stats, setStats] = useState<SimulationStats>({ fishCount: 0, predatorCount: 0 });
  const [config, setConfig] = useState<BoidConfig>({
    alignWeight: 1.0,
    cohesionWeight: 1.0,
    separationWeight: 1.5,
    perceptionRadius: 60,
    maxSpeed: 3.5,
    predatorRadius: 100,
    fishReproductionRate: 0.05, // Chance per frame per fish
    predatorReproductionRate: 0.1, // Depends on eating
  });

  return (
    <div className="flex h-screen w-full bg-[#090a0c] overflow-hidden">
      <div 
        className={`h-full shrink-0 transition-[width] duration-300 ease-in-out ${isOpen ? 'w-[320px]' : 'w-0'}`}
      >
        <div className="w-[320px] h-full">
          <Controls config={config} setConfig={setConfig} stats={stats} onClose={() => setIsOpen(false)} />
        </div>
      </div>
      <main className="relative flex-1 h-full min-w-0">
        {!isOpen && (
          <button 
            onClick={() => setIsOpen(true)}
            className="absolute top-6 left-6 z-20 flex items-center gap-2 px-3 py-2 bg-[#161a22]/80 backdrop-blur-md border border-[#e2e8f0]/10 rounded shadow-lg text-[#e2e8f0]/60 hover:text-[#e2e8f0] hover:bg-[#1c212b] transition-all group"
          >
            <Settings2 className="w-4 h-4 group-hover:text-[#38bdf8] transition-colors" />
            <span className="font-mono text-[0.6rem] uppercase tracking-widest font-medium">Params</span>
          </button>
        )}
        <BoidCanvas config={config} onStatsUpdate={setStats} />
        <div className="absolute bottom-4 right-4 font-mono text-[0.65rem] opacity-30 pointer-events-none text-[#e2e8f0]">
          [X: 45.122 // Y: 12.009 // Z: NULL]
        </div>
      </main>
    </div>
  );
}
