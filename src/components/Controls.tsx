import React from 'react';
import { BoidConfig, SimulationStats } from '../types';
import { X } from 'lucide-react';

interface ControlsProps {
  config: BoidConfig;
  setConfig: (config: BoidConfig) => void;
  stats: SimulationStats;
  onClose?: () => void;
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  format?: (val: number) => string;
}

function Slider({ label, value, min, max, step, onChange, format }: SliderProps) {
  const displayValue = format ? format(value) : value.toFixed(step < 1 ? 1 : 0);
  return (
    <div className="relative">
      <div className="flex justify-between items-end mb-3">
        <label className="font-mono text-[0.65rem] uppercase tracking-[0.1em] opacity-60">{label}</label>
        <span className="font-mono text-[0.85rem] font-medium text-[#38bdf8]">{displayValue}</span>
      </div>
      <input 
        type="range" 
        min={min} 
        max={max} 
        step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="design-slider"
      />
    </div>
  );
}

export function Controls({ config, setConfig, stats, onClose }: ControlsProps) {
  return (
    <aside className="h-full border-r border-[#e2e8f0]/10 flex flex-col p-8 bg-gradient-to-b from-[#161a22] to-[#0f1115] z-10">
      <header className="mb-10 flex items-start justify-between">
        <div>
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-[#38bdf8] mb-2 block">Simulation v2.5</span>
          <h1 className="font-display text-[1.75rem] leading-[0.9] tracking-[-0.04em] uppercase">Aquarium Params</h1>
        </div>
        {onClose && (
          <button 
            onClick={onClose} 
            className="text-[#e2e8f0]/40 hover:text-[#e2e8f0] transition-colors mt-1 p-1 hover:bg-[#e2e8f0]/5 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </header>

      <div className="flex justify-between items-center bg-[#1c212b] p-4 rounded-lg border border-[#e2e8f0]/10 mb-8">
        <div className="flex flex-col">
          <span className="font-mono text-[0.6rem] uppercase opacity-50 mb-1">Fish Pop</span>
          <span className="font-mono text-[1.25rem] text-[#38bdf8]">{stats.fishCount}</span>
        </div>
        <div className="w-px h-8 bg-[#e2e8f0]/10"></div>
        <div className="flex flex-col items-end">
          <span className="font-mono text-[0.6rem] uppercase opacity-50 mb-1">Predators</span>
          <span className="font-mono text-[1.25rem] text-[#f87171]">{stats.predatorCount}</span>
        </div>
      </div>
      
      <div className="flex flex-col gap-7 flex-1 overflow-y-auto pr-2 pb-4">
        <Slider 
          label="Alignment" 
          value={config.alignWeight} 
          min={0} max={3} step={0.1} 
          onChange={(v) => setConfig({...config, alignWeight: v})} 
        />
        <Slider 
          label="Cohesion" 
          value={config.cohesionWeight} 
          min={0} max={3} step={0.1} 
          onChange={(v) => setConfig({...config, cohesionWeight: v})} 
        />
        <Slider 
          label="Separation" 
          value={config.separationWeight} 
          min={0} max={3} step={0.1} 
          onChange={(v) => setConfig({...config, separationWeight: v})} 
        />
        <Slider 
          label="Visual Range" 
          value={config.perceptionRadius} 
          min={10} max={200} step={1} 
          onChange={(v) => setConfig({...config, perceptionRadius: v})} 
        />
        <Slider 
          label="Fish Reproduce Rate" 
          value={config.fishReproductionRate} 
          min={0.01} max={0.2} step={0.01} 
          onChange={(v) => setConfig({...config, fishReproductionRate: v})} 
          format={(v) => `${(v * 100).toFixed(1)}%`}
        />
        <Slider 
          label="Predator Reproduce Rate" 
          value={config.predatorReproductionRate} 
          min={0.01} max={0.5} step={0.01} 
          onChange={(v) => setConfig({...config, predatorReproductionRate: v})} 
          format={(v) => `${(v * 100).toFixed(1)}%`}
        />
        <Slider 
          label="Max Speed" 
          value={config.maxSpeed} 
          min={1} max={8} step={0.5} 
          onChange={(v) => setConfig({...config, maxSpeed: v})} 
        />
        <Slider 
          label="Predator Radius" 
          value={config.predatorRadius} 
          min={50} max={300} step={10} 
          onChange={(v) => setConfig({...config, predatorRadius: v})} 
        />
      </div>

      <footer className="mt-auto pt-8 border-t border-[#e2e8f0]/10">
        <div className="flex items-center gap-2 font-mono text-[0.6rem] uppercase opacity-40">
          <div className="w-1 h-1 bg-[#38bdf8] rounded-full"></div>
          Engine Active: 60FPS
        </div>
      </footer>
    </aside>
  );
}
