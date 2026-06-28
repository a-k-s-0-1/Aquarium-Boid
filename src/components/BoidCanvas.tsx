import React, { useEffect, useRef } from 'react';
import { Boid } from '../lib/boid';
import { BoidConfig, SimulationStats } from '../types';
import { Vector2 } from '../lib/vector';

interface BoidCanvasProps {
  config: BoidConfig;
  onStatsUpdate: (stats: SimulationStats) => void;
}

export function BoidCanvas({ config, onStatsUpdate }: BoidCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boidsRef = useRef<Boid[]>([]);
  const requestRef = useRef<number>();
  const configRef = useRef(config);
  const lastStatsRef = useRef<SimulationStats>({ fishCount: 0, predatorCount: 0 });

  // Keep ref up to date without re-triggering the main effect loop
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle Resize
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    // Minimalistic monochrome palette
    const palettes = ['#94a3b8', '#cbd5e1', '#e2e8f0'];
    const predatorColor = '#f87171'; // Muted red for predator

    // Initialize initial boids
    const initBoids = () => {
      boidsRef.current = [];
      // Initial counts
      for (let i = 0; i < 150; i++) {
        const color = palettes[Math.floor(Math.random() * palettes.length)];
        boidsRef.current.push(new Boid(Math.random() * canvas.width, Math.random() * canvas.height, color, false));
      }
      for (let i = 0; i < 2; i++) {
        boidsRef.current.push(new Boid(Math.random() * canvas.width, Math.random() * canvas.height, predatorColor, true));
      }
    };
    initBoids();

    // Render loop
    const render = () => {
      // Solid background for a clean minimalist look
      ctx.fillStyle = '#090a0c'; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const currentConfig = configRef.current;
      
      const currentFishCount = boidsRef.current.filter(b => !b.isPredator).length;
      
      let nextBoids: Boid[] = [];
      let newBoids: Boid[] = [];
      
      let fishCount = 0;
      let predatorCount = 0;

      // Handle interactions, consumption, and reproduction
      for (let i = 0; i < boidsRef.current.length; i++) {
        const boid = boidsRef.current[i];
        let alive = true;

        if (!boid.isPredator) {
          // Check if consumed by any predator
          for (let j = 0; j < boidsRef.current.length; j++) {
            const other = boidsRef.current[j];
            if (other.isPredator) {
              const dSq = Vector2.distSq(boid.position, other.position);
              if (dSq < 100) { // Consumption radius
                alive = false;
                other.energy = (other.energy || 0) + 1; // Predator gains energy
                break;
              }
            }
          }
          
          // Fish reproduction
          if (alive && Math.random() < (currentConfig.fishReproductionRate * 0.01)) { // scaling down to per-frame probability
            if (boidsRef.current.length + newBoids.length < 800) { // Cap max population
              const color = palettes[Math.floor(Math.random() * palettes.length)];
              newBoids.push(new Boid(boid.position.x, boid.position.y, color, false));
            }
          }
          
          if (alive) fishCount++;

        } else {
          if (currentFishCount === 0) {
            // Cannibalism
            for (let j = 0; j < boidsRef.current.length; j++) {
              const other = boidsRef.current[j];
              if (other.isPredator && other !== boid) {
                const dSq = Vector2.distSq(boid.position, other.position);
                if (dSq < 100) {
                  // Stronger predator survives
                  if ((boid.energy || 0) < (other.energy || 0)) {
                    alive = false;
                    other.energy = (other.energy || 0) + (boid.energy || 0) + 1;
                    break;
                  } else if ((boid.energy || 0) === (other.energy || 0) && Math.random() < 0.5) {
                    alive = false;
                    other.energy = (other.energy || 0) + (boid.energy || 0) + 1;
                    break;
                  }
                }
              }
            }
          }

          // Predator reproduction based on energy
          if (alive && (boid.energy || 0) >= 10 && Math.random() < (currentConfig.predatorReproductionRate * 0.05)) {
             boid.energy = 0; // Reset energy
             if (predatorCount < 20) { // Cap max predators
                newBoids.push(new Boid(boid.position.x, boid.position.y, predatorColor, true));
             }
          }
          
          // Starvation
          if (alive && Math.random() < 0.05) { // Faster energy drain
             boid.energy = (boid.energy || 0) - 0.1;
          }
          
          if (alive && (boid.energy || 0) <= 0) {
             alive = false;
          }

          if (alive) predatorCount++;
        }

        if (alive) {
          nextBoids.push(boid);
        }
      }

      boidsRef.current = [...nextBoids, ...newBoids];

      // Update stats if changed
      if (fishCount !== lastStatsRef.current.fishCount || predatorCount !== lastStatsRef.current.predatorCount) {
        lastStatsRef.current = { fishCount, predatorCount };
        onStatsUpdate({ fishCount, predatorCount });
      }

      // Update and draw each boid
      for (let boid of boidsRef.current) {
        boid.maxSpeed = boid.isPredator ? currentConfig.maxSpeed * 1.2 : currentConfig.maxSpeed;
        boid.edges(canvas.width, canvas.height);
        boid.flock(boidsRef.current, currentConfig, currentFishCount);
        boid.update();
        boid.draw(ctx);
      }

      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      boidsRef.current = [];
    };
  }, []); // Run only on mount

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full block bg-[#090a0c]" 
    />
  );
}
