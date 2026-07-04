import { Vector3 } from '../Vector3';
import type { PhysicsObject } from '../PhysicsObject';

export interface Force {
  name: string;
  enabled: boolean;
  calculate(object: PhysicsObject, others: PhysicsObject[]): Vector3;
}

export class ForceRegistry {
  private forces: Force[] = [];

  register<T extends Force>(force: T): T {
    this.forces.push(force);
    return force;
  }

  computeNetForce(object: PhysicsObject, others: PhysicsObject[]): Vector3 {
    let net = Vector3.ZERO;
    for (const force of this.forces) {
      if (force.enabled) net = net.add(force.calculate(object, others));
    }
    return net;
  }
}
