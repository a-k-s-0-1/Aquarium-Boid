export interface BoidConfig {
  alignWeight: number;
  cohesionWeight: number;
  separationWeight: number;
  perceptionRadius: number;
  maxSpeed: number;
  predatorRadius: number;
  fishReproductionRate: number;
  predatorReproductionRate: number;
}

export interface SimulationStats {
  fishCount: number;
  predatorCount: number;
}
