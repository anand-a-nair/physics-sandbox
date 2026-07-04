import { describe, expect, it } from 'vitest';
import { Vector3 } from '../src/core/Vector3';
import { createBody, type PhysicsObject } from '../src/core/PhysicsObject';
import { ForceRegistry } from '../src/core/forces/Force';
import { GravityForce } from '../src/core/forces/Gravity';
import { velocityVerletStep } from '../src/core/Integrator';

const G = 1;

function totalMomentum(objects: PhysicsObject[]): Vector3 {
  return objects.reduce((p, o) => p.add(o.velocity.scale(o.mass)), Vector3.ZERO);
}

function totalEnergy(objects: PhysicsObject[]): number {
  let energy = 0;
  for (const obj of objects) {
    energy += 0.5 * obj.mass * obj.velocity.lengthSq();
  }
  for (let i = 0; i < objects.length; i++) {
    for (let j = i + 1; j < objects.length; j++) {
      const r = objects[i].position.distanceTo(objects[j].position);
      energy -= (G * objects[i].mass * objects[j].mass) / r;
    }
  }
  return energy;
}

function makeTwoBodySystem(): PhysicsObject[] {
  const centralMass = 1000;
  const orbitRadius = 10;
  const orbitSpeed = Math.sqrt((G * centralMass) / orbitRadius);

  const satellite = createBody({
    position: new Vector3(orbitRadius, 0, 0),
    velocity: new Vector3(0, 0, orbitSpeed),
    mass: 1,
    radius: 0.5,
    color: 0xffffff,
  });
  const central = createBody({
    position: Vector3.ZERO,
    // Zero total momentum so the system's center of mass stays put.
    velocity: new Vector3(0, 0, -orbitSpeed / centralMass),
    mass: centralMass,
    radius: 2,
    color: 0xffffff,
  });

  return [central, satellite];
}

describe('velocityVerletStep', () => {
  it('moves a force-free body linearly', () => {
    const registry = new ForceRegistry();
    const body = createBody({
      position: Vector3.ZERO,
      velocity: new Vector3(2, -1, 3),
      mass: 1,
      radius: 1,
      color: 0xffffff,
    });

    const dt = 1 / 100;
    for (let i = 0; i < 100; i++) velocityVerletStep([body], registry, dt);

    expect(body.position.x).toBeCloseTo(2, 9);
    expect(body.position.y).toBeCloseTo(-1, 9);
    expect(body.position.z).toBeCloseTo(3, 9);
  });

  it('conserves momentum in a two-body orbit', () => {
    const objects = makeTwoBodySystem();
    const registry = new ForceRegistry();
    registry.register(new GravityForce(G));

    const initial = totalMomentum(objects).length();

    const dt = 1 / 240;
    for (let i = 0; i < 2000; i++) velocityVerletStep(objects, registry, dt);

    expect(totalMomentum(objects).length()).toBeCloseTo(initial, 8);
  });

  it('conserves energy over a full orbit within 1%', () => {
    const objects = makeTwoBodySystem();
    const registry = new ForceRegistry();
    registry.register(new GravityForce(G));

    const initialEnergy = totalEnergy(objects);

    // Orbital period T = 2πr/v ≈ 6.28s; run a bit past one period.
    const dt = 1 / 240;
    for (let i = 0; i < 1700; i++) velocityVerletStep(objects, registry, dt);

    const drift = Math.abs((totalEnergy(objects) - initialEnergy) / initialEnergy);
    expect(drift).toBeLessThan(0.01);
  });

  it('keeps a circular orbit circular: radius stays within 2%', () => {
    const objects = makeTwoBodySystem();
    const registry = new ForceRegistry();
    registry.register(new GravityForce(G));

    const dt = 1 / 240;
    for (let i = 0; i < 1700; i++) {
      velocityVerletStep(objects, registry, dt);
      const r = objects[0].position.distanceTo(objects[1].position);
      expect(r).toBeGreaterThan(10 * 0.98);
      expect(r).toBeLessThan(10 * 1.02);
    }
  });
});
