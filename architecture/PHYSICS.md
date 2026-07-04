# Physics Formulas and Algorithms

## Simulation Units

Before any force formula, one problem has to be addressed: **real SI constants don't work in a hand-scale sandbox.**

Newton's `G = 6.674 × 10⁻¹¹ N⋅m²/kg²` is tuned for masses like planets and distances like orbits. Two 1 kg spheres 1 meter apart placed in the sandbox would attract each other with a force of `6.674 × 10⁻¹¹ N` — utterly imperceptible, and it would take longer than a user's session to see any visible motion. The same problem hits Coulomb's constant (`k = 8.99 × 10⁹`) in the opposite direction: realistic charges in Coulombs produce forces so large objects would be flung off-screen in a single frame.

**Decision**: the sandbox uses its own **scaled simulation units**, not SI, for every force constant:

```typescript
const SIMULATION_CONSTANTS = {
  MIN_DISTANCE: 1e-3,
  MAX_FORCE: 1e4,
  MAX_VELOCITY: 1e3,
} as const;

// Force constants are simulation-tuned, not physical SI values.
// Defaults below are chosen so that two default-sized objects (mass = 1,
// charge = 1) a few units apart produce visibly interesting motion within
// a few seconds at 1x speed — the actual numbers will be tuned empirically
// once the renderer's default scene scale is fixed.
const G_SIM = 1.0;       // tunable gravitational constant (not 6.674e-11)
const K_SIM = 1.0;       // tunable Coulomb constant (not 8.99e9)
const MU0_SIM = 1.0;     // tunable magnetic constant (not 4π×10⁻⁷)
```

**Rationale**: this is a deliberate divergence from "physically accurate constants," in favor of "physically accurate *relationships*" (still inverse-square, still attractive/repulsive per the right sign rules) at a scale that's actually usable and visible. The UI's force configurator (see [SCOPE.md](SCOPE.md)) exposes these constants as sliders rather than hardcoding them, since the "right" value is a UX tuning question, not a physics one.

This replaces the real `G`/`k`/`μ₀` values used in earlier drafts of this document — every formula below uses `G_SIM`, `K_SIM`, `MU0_SIM` accordingly.

---

## Fundamental Equations

### 1. Gravitational Force

Newton's Law of Universal Gravitation (structure preserved; constant is simulation-scaled — see [Simulation Units](#simulation-units) above):

```
F_grav = -G_SIM * (m1 * m2) / r²  * r̂

Where:
  G_SIM = tunable simulation constant (see Simulation Units)
  m1, m2 = masses of two objects
  r = distance between objects
  r̂ = unit vector from object 1 to object 2
```

**Implementation**:
```typescript
function gravitationalForce(obj1: PhysicsObject, obj2: PhysicsObject): Vector3 {
  const r = obj2.position.sub(obj1.position);
  const rMagnitude = Math.max(r.length(), SIMULATION_CONSTANTS.MIN_DISTANCE);
  
  const forceMagnitude = Math.min(
    (G_SIM * obj1.mass * obj2.mass) / (rMagnitude ** 2),
    SIMULATION_CONSTANTS.MAX_FORCE
  );
  return r.normalize().scale(forceMagnitude);
}
```

---

### 2. Electric Force (Coulomb's Law)

```
F_elec = K_SIM * (q1 * q2) / r²  * r̂

Where:
  K_SIM = tunable simulation constant (see Simulation Units)
  q1, q2 = charges of two objects (simulation units, not physical Coulombs)
  r = distance between objects
  r̂ = unit vector from object 1 to object 2
```

**Key Points**:
- Like charges repel (same sign → positive force)
- Opposite charges attract (different signs → negative force)
- Force magnitude scales as 1/r²
- Unlike gravity, `q1 * q2` can be negative, so the sign of the force itself (not just its magnitude) depends on the charges — the implementation below has to preserve that sign explicitly, whereas gravity's magnitude (`m1 * m2`) is always positive and always attractive.

**Implementation**:
```typescript
function electricForce(obj1: PhysicsObject, obj2: PhysicsObject): Vector3 {
  const q1 = obj1.charge ?? 0;
  const q2 = obj2.charge ?? 0;
  
  const r = obj2.position.sub(obj1.position);
  const rMagnitude = Math.max(r.length(), SIMULATION_CONSTANTS.MIN_DISTANCE);
  
  const rawForce = (K_SIM * q1 * q2) / (rMagnitude ** 2);
  const forceMagnitude = Math.sign(rawForce) * Math.min(Math.abs(rawForce), SIMULATION_CONSTANTS.MAX_FORCE);
  
  // Positive q1*q2 (like charges) pushes obj1 away from obj2, i.e. opposite
  // to r̂ (which points from obj1 toward obj2) — hence the negation. Gravity
  // needs no equivalent negation because m1*m2 is always positive and
  // gravity is always attractive (force always points along +r̂, toward obj2).
  return r.normalize().scale(-forceMagnitude);
}
```

---

### 3. Magnetic Force

Magnetism actually requires composing two separate physical relationships, and it's worth being explicit about which one v1.0 implements:

1. **Field generation**: a magnetic dipole (object with `magneticMoment`) creates a `B` field in the space around it.
2. **Force on a target**: something has to feel a force from that field. Physically this could be (a) a moving charge (Lorentz force) or (b) another dipole (dipole-dipole torque/force, which involves a spatial gradient of `B`, not just `B` itself).

**v1.0 scope decision**: implement only the moving-charge case (1 + 2a) — `B` field of a dipole, combined with the Lorentz force on any other object that has a nonzero `charge` and is moving through that field. This is fully consistent (no approximation) and reuses the `charge` property already needed for electric force, rather than requiring every object to carry both a `charge` and a `magneticMoment` to interact magnetically.

**Out of scope for v1.0**: true dipole-dipole force (2b), which requires differentiating the dipole field formula below with respect to position — meaningfully more complex, and only matters for scenarios with no charged, moving objects at all (e.g., two stationary bar magnets). Tracked as a v1.1+ candidate in [SCOPE.md](SCOPE.md) if user testing shows it's wanted.

**Magnetic Field of a Dipole**:

```
B(r) = (MU0_SIM/4π) * (1/r³) * [3(m · r̂)r̂ - m]

Where:
  MU0_SIM = tunable simulation constant (see Simulation Units)
  m = magnetic dipole moment
  r = position vector from dipole
  r̂ = unit vector
```

**Lorentz Force** on a charge `q` moving with velocity `v` through field `B`:

```
F_mag = q * (v × B)
```

**Implementation**:
```typescript
function magneticFieldAtPoint(dipole: PhysicsObject, point: Vector3): Vector3 {
  const r = point.sub(dipole.position);
  const rMag = Math.max(r.length(), SIMULATION_CONSTANTS.MIN_DISTANCE);
  
  const m = dipole.magneticMoment ?? new Vector3(0, 0, 0);
  const rHat = r.normalize();
  
  const coefficient = (MU0_SIM / (4 * Math.PI)) * (1 / (rMag ** 3));
  const term1 = rHat.scale(3 * m.dot(rHat));
  const term2 = m;
  
  return term1.sub(term2).scale(coefficient);
}

// Force on obj1 (must have `charge` and `velocity`) due to obj2's dipole field.
// Not symmetric: call once per (charged object, dipole) pair, not per
// unordered pair like gravitationalForce/electricForce.
function magneticForce(obj1: PhysicsObject, obj2: PhysicsObject): Vector3 {
  const q = obj1.charge ?? 0;
  const B = magneticFieldAtPoint(obj2, obj1.position);
  const rawForce = obj1.velocity.cross(B).scale(q);
  
  const magnitude = Math.min(rawForce.length(), SIMULATION_CONSTANTS.MAX_FORCE);
  return rawForce.length() > 0 ? rawForce.normalize().scale(magnitude) : rawForce;
}
```

---

## Numerical Integration

### Velocity Verlet Integration

Update position and velocity while minimizing error accumulation:

```
Algorithm:
  x(t + dt) = x(t) + v(t) * dt + 0.5 * a(t) * dt²
  v(t + dt) = v(t) + 0.5 * [a(t) + a(t + dt)] * dt

Advantages:
  - 2nd-order accuracy
  - Energy-conserving (symplectic)
  - Stable for larger time steps than basic Euler
```

**Important**: because every force in this project (gravity, electric, magnetic) depends on *position*, real velocity Verlet requires computing acceleration **twice per step** — once at the old position (to advance position), once at the new position (to advance velocity). Computing acceleration once and reusing it for both updates is a common shortcut, but it is not velocity Verlet — it's symplectic Euler, which is a fine integrator in its own right but doesn't have Verlet's accuracy or energy-conservation properties. The two-pass structure also means this can't be done fully per-object: every object's position must be updated (pass 1) before *any* object's new acceleration is computed (pass 2), otherwise later objects in the loop would see a mix of old and new neighbor positions within the same step.

**Implementation** (whole-system, two-pass per step):
```typescript
function computeAcceleration(obj: PhysicsObject, allObjects: PhysicsObject[]): Vector3 {
  const neighbors = spatialIndex.query(obj.position, maxForceDistance);
  let totalForce = new Vector3(0, 0, 0);
  
  for (const neighbor of neighbors) {
    if (neighbor.id === obj.id) continue;
    totalForce = totalForce
      .add(gravitationalForce(obj, neighbor))
      .add(electricForce(obj, neighbor))
      .add(magneticForce(obj, neighbor));
  }
  
  return totalForce.scale(1 / obj.mass);
}

function velocityVerletStep(objects: PhysicsObject[], dt: number): void {
  // Pass 1: acceleration at current positions, then advance ALL positions
  const oldAccelerations = objects.map(obj => computeAcceleration(obj, objects));
  
  objects.forEach((obj, i) => {
    obj.position = obj.position
      .add(obj.velocity.scale(dt))
      .add(oldAccelerations[i].scale(0.5 * dt * dt));
  });
  
  // Pass 2: acceleration at the NEW positions, then advance velocities
  // using the average of old and new acceleration
  const newAccelerations = objects.map(obj => computeAcceleration(obj, objects));
  
  objects.forEach((obj, i) => {
    const avgAccel = oldAccelerations[i].add(newAccelerations[i]).scale(0.5);
    obj.velocity = obj.velocity.add(avgAccel.scale(dt));
    obj.velocity = obj.velocity.clampLength(SIMULATION_CONSTANTS.MAX_VELOCITY);
  });
}
```

**Cost note**: this doubles the O(n log n) force-pass cost per frame relative to a single-evaluation integrator, since `computeAcceleration` runs twice. That cost is accepted for the energy-conservation benefit (see [DESIGN.md — Numeric Integration Method](DESIGN.md#3-numeric-integration-method)); if profiling ever shows this is the bottleneck at the v1.1 object-count target, revisit before reaching for GPU offload, since halving here is cheaper than parallelizing.

---

## Force Calculation Pipeline

```
Per frame:
  1. Pass 1: compute acceleration for every object at current positions
  2. Advance every object's position using its own old velocity + old acceleration
  3. Pass 2: recompute acceleration for every object at the NEW positions
  4. Advance every object's velocity using the average of old and new acceleration
  5. Collision detection and response
  6. Sync graphics
```

**Pseudocode**:
```typescript
function simulationStep(state: SimulationState, dt: number): SimulationState {
  const objects = state.objects;
  
  velocityVerletStep(objects, dt);  // passes 1-4 above
  
  detectAndResolveCollisions(objects);  // pass 5
  
  return { ...state, objects };  // pass 6 happens in the render loop
}
```

---

## Collision Response

### Elastic Collision (Sphere-Sphere)

For two spheres with equal or different masses:

```
v1' = v1 + (2*m2/(m1+m2)) * dot(v2-v1, p2-p1) / |p2-p1|² * (p2-p1)
v2' = v2 + (2*m1/(m1+m2)) * dot(v1-v2, p1-p2) / |p1-p2|² * (p1-p2)
```

**Implementation**:
```typescript
function resolveCollision(obj1: PhysicsObject, obj2: PhysicsObject): void {
  const dx = obj2.position.sub(obj1.position);
  const dvx = obj2.velocity.sub(obj1.velocity);
  
  const dxMagSq = dx.dot(dx);
  if (dxMagSq === 0) return;  // Same position, skip
  
  const dvdx = dvx.dot(dx);
  if (dvdx >= 0) return;  // Objects separating
  
  const m1 = obj1.mass;
  const m2 = obj2.mass;
  const coefficient = (2 * m2) / (m1 + m2) * (dvdx / dxMagSq);
  
  obj1.velocity = obj1.velocity.add(dx.scale(coefficient));
  
  const coefficient2 = (2 * m1) / (m1 + m2) * (-dvdx / dxMagSq);
  obj2.velocity = obj2.velocity.add(dx.scale(coefficient2));
}
```

---

## Optimization Techniques

### 1. Force Culling

Only calculate forces between nearby objects:

```
if (distance(obj1, obj2) > maxForceDistance) {
  return new Vector3(0, 0, 0);  // Skip calculation
}
```

### 2. Spatial Indexing

Use octree or grid for O(log n) neighbor queries instead of O(n²).

### 3. Minimum-Distance Clamping

Prevent division by zero as `r → 0`, using the shared constant from [DESIGN.md — Error Handling & Edge Cases](DESIGN.md#10-error-handling--edge-cases) (not a locally-invented epsilon per function — every force implementation in this document uses the same floor so "how close is too close" is consistent):

```typescript
const rMagnitude = Math.max(r.length(), SIMULATION_CONSTANTS.MIN_DISTANCE);
```

### 4. Force Magnitude Clamping

Cap forces to prevent instability, again using the shared constant:

```typescript
const forceMagnitude = Math.min(calculated, SIMULATION_CONSTANTS.MAX_FORCE);
```

---

See [ARCHITECTURE.md](ARCHITECTURE.md) for system design.
See [DESIGN.md](DESIGN.md) for implementation decisions.
