import { describe, expect, it } from 'vitest';
import { Vector3 } from '../src/core/Vector3';
import { createBody } from '../src/core/PhysicsObject';
import { GravityForce } from '../src/core/forces/Gravity';
import { SIMULATION_CONSTANTS } from '../src/core/constants';

function body(x: number, y: number, z: number, mass: number) {
  return createBody({
    position: new Vector3(x, y, z),
    velocity: Vector3.ZERO,
    mass,
    radius: 1,
    color: 0xffffff,
  });
}

describe('GravityForce', () => {
  const gravity = new GravityForce(1);

  it("obeys Newton's third law: F_ab = -F_ba", () => {
    const a = body(0, 0, 0, 5);
    const b = body(3, 4, 12, 7);

    const onA = gravity.calculate(a, [a, b]);
    const onB = gravity.calculate(b, [a, b]);

    expect(onA.x).toBeCloseTo(-onB.x, 12);
    expect(onA.y).toBeCloseTo(-onB.y, 12);
    expect(onA.z).toBeCloseTo(-onB.z, 12);
  });

  it('is attractive: force on a points toward b', () => {
    const a = body(0, 0, 0, 1);
    const b = body(10, 0, 0, 1);

    const onA = gravity.calculate(a, [a, b]);
    expect(onA.x).toBeGreaterThan(0);
    expect(onA.y).toBe(0);
    expect(onA.z).toBe(0);
  });

  it('falls off as inverse square: doubling distance quarters the force', () => {
    const a = body(0, 0, 0, 2);
    const near = body(5, 0, 0, 3);
    const far = body(10, 0, 0, 3);

    const forceNear = gravity.calculate(a, [a, near]).length();
    const forceFar = gravity.calculate(a, [a, far]).length();

    expect(forceNear / forceFar).toBeCloseTo(4, 10);
  });

  it('stays finite when two bodies share a position (MIN_DISTANCE floor)', () => {
    const a = body(1, 1, 1, 10);
    const b = body(1, 1, 1, 10);

    const onA = gravity.calculate(a, [a, b]);
    expect(Number.isFinite(onA.x)).toBe(true);
    expect(Number.isFinite(onA.y)).toBe(true);
    expect(Number.isFinite(onA.z)).toBe(true);
  });

  it('caps each pairwise force at MAX_FORCE', () => {
    const a = body(0, 0, 0, 1e9);
    const b = body(0.01, 0, 0, 1e9);

    const onA = gravity.calculate(a, [a, b]);
    expect(onA.length()).toBeLessThanOrEqual(SIMULATION_CONSTANTS.MAX_FORCE + 1e-9);
  });
});
