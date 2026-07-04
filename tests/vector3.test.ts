import { describe, expect, it } from 'vitest';
import { Vector3 } from '../src/core/Vector3';

describe('Vector3', () => {
  it('adds, subtracts, and scales componentwise', () => {
    const a = new Vector3(1, 2, 3);
    const b = new Vector3(4, -5, 6);

    expect(a.add(b)).toEqual(new Vector3(5, -3, 9));
    expect(a.sub(b)).toEqual(new Vector3(-3, 7, -3));
    expect(a.scale(2)).toEqual(new Vector3(2, 4, 6));
  });

  it('computes dot and cross products', () => {
    const x = new Vector3(1, 0, 0);
    const y = new Vector3(0, 1, 0);

    expect(x.dot(y)).toBe(0);
    expect(x.cross(y)).toEqual(new Vector3(0, 0, 1));
    expect(new Vector3(1, 2, 3).dot(new Vector3(4, 5, 6))).toBe(32);
  });

  it('normalizes to unit length and returns zero for the zero vector', () => {
    expect(new Vector3(3, 0, 4).normalize().length()).toBeCloseTo(1, 12);
    expect(Vector3.ZERO.normalize()).toEqual(Vector3.ZERO);
  });

  it('clamps length without changing direction', () => {
    const v = new Vector3(30, 0, 40).clampLength(5);
    expect(v.length()).toBeCloseTo(5, 12);
    expect(v.normalize().x).toBeCloseTo(0.6, 12);

    const short = new Vector3(1, 1, 1);
    expect(short.clampLength(10)).toBe(short);
  });
});
