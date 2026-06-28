import { Vector2 } from './vector';
import { BoidConfig } from '../types';

export class Boid {
  position: Vector2;
  velocity: Vector2;
  acceleration: Vector2;
  maxForce: number = 0.05;
  maxSpeed: number = 3;
  color: string;
  isPredator: boolean;
  energy?: number;

  constructor(x: number, y: number, color: string, isPredator: boolean = false) {
    this.position = new Vector2(x, y);
    this.velocity = new Vector2((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);
    this.velocity.normalize().mult(Math.random() * this.maxSpeed);
    this.acceleration = new Vector2(0, 0);
    this.color = color;
    this.isPredator = isPredator;
    if (isPredator) this.energy = 10; // start with some energy
  }

  edges(width: number, height: number) {
    if (this.position.x > width + 20) this.position.x = -20;
    else if (this.position.x < -20) this.position.x = width + 20;
    if (this.position.y > height + 20) this.position.y = -20;
    else if (this.position.y < -20) this.position.y = height + 20;
  }

  flock(boids: Boid[], config: BoidConfig, fishCount: number) {
    let alignment = new Vector2(0, 0);
    let cohesion = new Vector2(0, 0);
    let separation = new Vector2(0, 0);
    let total = 0;
    
    let evade = new Vector2(0, 0);
    let evadeTotal = 0;

    const radiusSq = config.perceptionRadius * config.perceptionRadius;
    const predatorRadiusSq = config.predatorRadius * config.predatorRadius;

    let closestPreyDist = Infinity;
    let closestPrey: Vector2 | null = null;

    for (let other of boids) {
      if (other !== this) {
        let dSq = Vector2.distSq(this.position, other.position);
        
        // Handle predator evasion
        if (!this.isPredator && other.isPredator) {
          if (dSq > 0 && dSq < predatorRadiusSq) {
            let diff = Vector2.sub(this.position, other.position);
            diff.div(dSq); // Weight by distance
            evade.add(diff);
            evadeTotal++;
          }
          continue; // Don't flock with predators
        }

        // Predators don't flock with anyone, but they might chase
        if (this.isPredator) {
           if (!other.isPredator) {
             if (dSq > 0 && dSq < predatorRadiusSq) {
                if (dSq < closestPreyDist) {
                  closestPreyDist = dSq;
                  closestPrey = other.position;
                }
             }
             continue;
           } else if (fishCount === 0 && dSq > 0 && dSq < predatorRadiusSq) {
             // Cannibalism mode: hunt other predators
             // For simplicity, just chase the closest one
             if (dSq < closestPreyDist) {
               closestPreyDist = dSq;
               closestPrey = other.position;
             }
             continue;
           }
        }

        // Normal flocking for matching types
        if (this.isPredator === other.isPredator && dSq > 0 && dSq < radiusSq) {
          alignment.add(other.velocity);
          cohesion.add(other.position);
          
          let diff = Vector2.sub(this.position, other.position);
          diff.div(dSq); // Weight by distance
          separation.add(diff);
          
          total++;
        }
      }
    }

    if (evadeTotal > 0 && !this.isPredator) {
      evade.div(evadeTotal);
      evade.normalize();
      evade.mult(this.maxSpeed * 1.5); // Burst of speed
      evade.sub(this.velocity);
      evade.limit(this.maxForce * 4); // Escaping is a strong force
      this.acceleration.add(evade.mult(3.0)); // High weight for evasion
    }

    if (total > 0) {
      // Alignment
      if (!this.isPredator) {
        alignment.div(total);
        alignment.normalize();
        alignment.mult(this.maxSpeed);
        alignment.sub(this.velocity);
        alignment.limit(this.maxForce);
      }

      // Cohesion
      cohesion.div(total);
      cohesion.sub(this.position);
      cohesion.normalize();
      cohesion.mult(this.maxSpeed);
      cohesion.sub(this.velocity);
      cohesion.limit(this.maxForce);

      // Separation
      separation.div(total);
      separation.normalize();
      separation.mult(this.maxSpeed);
      separation.sub(this.velocity);
      separation.limit(this.maxForce);
    }

    // Small organic wandering force
    let wander = new Vector2((Math.random() - 0.5), (Math.random() - 0.5));
    wander.normalize().mult(this.maxForce * 0.15);
    this.acceleration.add(wander);

    if (!this.isPredator) {
      alignment.mult(config.alignWeight);
      cohesion.mult(config.cohesionWeight);
      separation.mult(config.separationWeight);

      this.acceleration.add(alignment);
      this.acceleration.add(cohesion);
      this.acceleration.add(separation);
    } else {
      // Predator logic: Chase nearest prey or just wander around
      if (closestPrey) {
        let chase = Vector2.sub(closestPrey, this.position);
        chase.normalize();
        chase.mult(this.maxSpeed);
        chase.sub(this.velocity);
        chase.limit(this.maxForce * 2.5);
        this.acceleration.add(chase.mult(2.0));
      }
      
      // Predators still separate from each other
      if (total > 0) {
        separation.mult(1.5); 
        this.acceleration.add(separation);
      }
    }
  }

  update() {
    this.position.add(this.velocity);
    this.velocity.add(this.acceleration);
    this.velocity.limit(this.maxSpeed);
    this.acceleration.mult(0); // Reset for next frame
  }

  draw(ctx: CanvasRenderingContext2D) {
    const theta = this.velocity.heading();
    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(theta);

    ctx.fillStyle = this.color;

    ctx.beginPath();
    
    if (this.isPredator) {
      ctx.scale(1.5, 1.5); // Make it larger
    }

    // Fish body (ellipse-like)
    ctx.ellipse(0, 0, 7, 3, 0, 0, Math.PI * 2);
    
    // Fish tail fin
    ctx.moveTo(-6, 0);
    ctx.lineTo(-12, -4);
    ctx.lineTo(-10, 0);
    ctx.lineTo(-12, 4);
    
    ctx.closePath();

    ctx.fill();
    ctx.restore();
  }
}
