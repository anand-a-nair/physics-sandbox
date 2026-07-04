import { Vector3 } from '../core/Vector3';
import { createBody, type PhysicsObject } from '../core/PhysicsObject';
import { G_SIM } from '../core/constants';

interface PlanetSpec {
  orbitRadius: number;
  mass: number;
  radius: number;
  color: number;
  inclination: number;
  phase: number;
}

const PLANETS: PlanetSpec[] = [
  { orbitRadius: 9, mass: 1.0, radius: 0.45, color: 0x8ab4f8, inclination: 0.0, phase: 0.0 },
  { orbitRadius: 13, mass: 2.0, radius: 0.62, color: 0xf28b82, inclination: 0.1, phase: 1.7 },
  { orbitRadius: 17, mass: 0.8, radius: 0.4, color: 0x81c995, inclination: -0.07, phase: 3.1 },
  { orbitRadius: 22, mass: 3.0, radius: 0.75, color: 0xfdd663, inclination: 0.18, phase: 4.4 },
  { orbitRadius: 28, mass: 1.5, radius: 0.52, color: 0xc58af9, inclination: -0.12, phase: 5.6 },
  { orbitRadius: 35, mass: 2.4, radius: 0.68, color: 0x78d9ec, inclination: 0.05, phase: 0.9 },
];

function tiltAroundX(v: Vector3, angle: number): Vector3 {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return new Vector3(v.x, v.y * cos - v.z * sin, v.y * sin + v.z * cos);
}

// A star plus six planets on circular orbits (v = sqrt(G·M/r)), each orbit
// slightly tilted for a 3D feel. Deterministic on purpose: every reset
// reproduces the same scene, which makes behavior changes easy to spot.
export function createSolarSystemScenario(G = G_SIM): PhysicsObject[] {
  const sunMass = 600;

  const sun = createBody({
    position: Vector3.ZERO,
    velocity: Vector3.ZERO,
    mass: sunMass,
    radius: 2.5,
    color: 0xffc040,
    emissive: 0xff9500,
  });

  const planets = PLANETS.map((spec) => {
    const speed = Math.sqrt((G * sunMass) / spec.orbitRadius);
    const position = new Vector3(
      spec.orbitRadius * Math.cos(spec.phase),
      0,
      spec.orbitRadius * Math.sin(spec.phase),
    );
    const velocity = new Vector3(-Math.sin(spec.phase), 0, Math.cos(spec.phase)).scale(speed);

    return createBody({
      position: tiltAroundX(position, spec.inclination),
      velocity: tiltAroundX(velocity, spec.inclination),
      mass: spec.mass,
      radius: spec.radius,
      color: spec.color,
    });
  });

  // Offset the sun so total momentum is zero — otherwise the whole system
  // slowly drifts off-camera.
  const totalMomentum = planets.reduce(
    (p, body) => p.add(body.velocity.scale(body.mass)),
    Vector3.ZERO,
  );
  sun.velocity = totalMomentum.scale(-1 / sunMass);

  return [sun, ...planets];
}
