import { Vector3 } from '../Vector3';
import type { PhysicsObject } from '../PhysicsObject';
import type { Force } from './Force';
import { G_SIM, SIMULATION_CONSTANTS } from '../constants';

export class GravityForce implements Force {
  readonly name = 'gravity';
  enabled = true;

  constructor(public G: number = G_SIM) {}

  calculate(object: PhysicsObject, others: PhysicsObject[]): Vector3 {
    let total = Vector3.ZERO;
    for (const other of others) {
      if (other.id === object.id) continue;

      const r = other.position.sub(object.position);
      const distance = Math.max(r.length(), SIMULATION_CONSTANTS.MIN_DISTANCE);
      const magnitude = Math.min(
        (this.G * object.mass * other.mass) / (distance * distance),
        SIMULATION_CONSTANTS.MAX_FORCE,
      );

      total = total.add(r.normalize().scale(magnitude));
    }
    return total;
  }
}
