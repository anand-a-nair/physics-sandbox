import type { PhysicsObject } from './PhysicsObject';
import { ForceRegistry } from './forces/Force';
import { velocityVerletStep } from './Integrator';

export class Simulation {
  readonly registry = new ForceRegistry();
  objects: PhysicsObject[] = [];
  paused = false;
  elapsed = 0;

  private accumulator = 0;

  constructor(readonly fixedDt = 1 / 120) {}

  // Fixed-timestep accumulator: rendering runs at whatever rate the display
  // gives us, physics always steps at fixedDt for determinism (DESIGN.md §5).
  advance(frameDt: number): void {
    if (this.paused) return;

    // Cap carried-over time so one slow frame can't trigger a catch-up spiral.
    this.accumulator = Math.min(this.accumulator + frameDt, 0.25);

    while (this.accumulator >= this.fixedDt) {
      velocityVerletStep(this.objects, this.registry, this.fixedDt);
      this.accumulator -= this.fixedDt;
      this.elapsed += this.fixedDt;
    }
  }

  reset(objects: PhysicsObject[]): void {
    this.objects = objects;
    this.elapsed = 0;
    this.accumulator = 0;
  }
}
