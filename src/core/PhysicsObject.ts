import { Vector3 } from './Vector3';

export interface PhysicsObject {
  id: string;
  position: Vector3;
  velocity: Vector3;
  mass: number;
  radius: number;
  charge?: number;
  magneticMoment?: Vector3;
  color: number;
  emissive?: number;
}

let nextId = 0;

export function createBody(init: Omit<PhysicsObject, 'id'> & { id?: string }): PhysicsObject {
  return { ...init, id: init.id ?? `body-${nextId++}` };
}
