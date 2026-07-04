import type { PhysicsObject } from './PhysicsObject';
import type { ForceRegistry } from './forces/Force';
import { SIMULATION_CONSTANTS } from './constants';

function computeAccelerations(objects: PhysicsObject[], registry: ForceRegistry) {
  return objects.map((obj) => registry.computeNetForce(obj, objects).scale(1 / obj.mass));
}

// Two-pass velocity Verlet (see architecture/PHYSICS.md "Numerical Integration").
// All positions must advance before any new acceleration is computed, so this
// operates on the whole system per step, not per object.
export function velocityVerletStep(
  objects: PhysicsObject[],
  registry: ForceRegistry,
  dt: number,
): void {
  const oldAccelerations = computeAccelerations(objects, registry);

  objects.forEach((obj, i) => {
    obj.position = obj.position
      .add(obj.velocity.scale(dt))
      .add(oldAccelerations[i].scale(0.5 * dt * dt));
  });

  const newAccelerations = computeAccelerations(objects, registry);

  objects.forEach((obj, i) => {
    const avgAcceleration = oldAccelerations[i].add(newAccelerations[i]).scale(0.5);
    obj.velocity = obj.velocity
      .add(avgAcceleration.scale(dt))
      .clampLength(SIMULATION_CONSTANTS.MAX_VELOCITY);
  });
}
