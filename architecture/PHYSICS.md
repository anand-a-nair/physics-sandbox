# Physics Formulas and Algorithms

## Fundamental Equations

### 1. Gravitational Force

Newton's Law of Universal Gravitation:

```
F_grav = -G * (m1 * m2) / r²  * r̂

Where:
  G = 6.674 × 10⁻¹¹ N⋅m²/kg²  (gravitational constant)
  m1, m2 = masses of two objects
  r = distance between objects
  r̂ = unit vector from object 1 to object 2
```

**Implementation**:
```typescript
function gravitationalForce(obj1: PhysicsObject, obj2: PhysicsObject): Vector3 {
  const G = 6.674e-11;  // Adjustable for simulation
  const r = obj2.position.sub(obj1.position);
  const rMagnitude = r.length();
  
  if (rMagnitude < epsilon) return new Vector3(0, 0, 0);
  
  const forceMagnitude = (G * obj1.mass * obj2.mass) / (rMagnitude ** 2);
  return r.normalize().scale(forceMagnitude);
}
```

---

### 2. Electric Force (Coulomb's Law)

```
F_elec = k * (q1 * q2) / r²  * r̂

Where:
  k = 8.99 × 10⁹ N⋅m²/C²  (Coulomb's constant)
  q1, q2 = charges of two objects (in Coulombs)
  r = distance between objects
  r̂ = unit vector from object 1 to object 2
```

**Key Points**:
- Like charges repel (same sign → positive force)
- Opposite charges attract (different signs → negative force)
- Force magnitude scales as 1/r²

**Implementation**:
```typescript
function electricForce(obj1: PhysicsObject, obj2: PhysicsObject): Vector3 {
  const k = 8.99e9;  // Coulomb's constant
  const q1 = obj1.charge ?? 0;
  const q2 = obj2.charge ?? 0;
  
  const r = obj2.position.sub(obj1.position);
  const rMagnitude = r.length();
  
  if (rMagnitude < epsilon) return new Vector3(0, 0, 0);
  
  const forceMagnitude = (k * q1 * q2) / (rMagnitude ** 2);
  return r.normalize().scale(forceMagnitude);
}
```

---

### 3. Magnetic Force (Lorentz Force)

For a charged particle moving in a magnetic field:

```
F_mag = q * (v × B)

Where:
  q = charge of object
  v = velocity vector
  B = magnetic field vector
  × = cross product
```

**For Dipole-Dipole Interaction**:

```
F = ∇(m1 · B2)

Where:
  m1 = magnetic dipole moment of object 1
  B2 = magnetic field created by object 2
```

**Magnetic Field of a Dipole**:

```
B(r) = (μ₀/4π) * (1/r³) * [3(m · r̂)r̂ - m]

Where:
  μ₀ = 4π × 10⁻⁷ T⋅m/A  (permeability of free space)
  m = magnetic dipole moment
  r = position vector from dipole
  r̂ = unit vector
```

**Implementation**:
```typescript
function magneticFieldAtPoint(dipole: PhysicsObject, point: Vector3): Vector3 {
  const mu0 = 4 * Math.PI * 1e-7;
  const r = point.sub(dipole.position);
  const rMag = r.length();
  
  if (rMag < epsilon) return new Vector3(0, 0, 0);
  
  const m = dipole.magneticMoment ?? new Vector3(0, 0, 0);
  const rHat = r.normalize();
  
  const coefficient = (mu0 / (4 * Math.PI)) * (1 / (rMag ** 3));
  const term1 = rHat.scale(3 * m.dot(rHat));
  const term2 = m;
  
  return term1.sub(term2).scale(coefficient);
}

function magneticForce(obj1: PhysicsObject, obj2: PhysicsObject): Vector3 {
  // Option 1: Lorentz force on moving charge
  const q = obj1.charge ?? 0;
  const v = obj1.velocity;
  const B = magneticFieldAtPoint(obj2, obj1.position);
  
  return v.cross(B).scale(q);
  
  // Option 2: Dipole-dipole interaction (more complex)
  // Left as exercise for advanced simulations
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

**Implementation**:
```typescript
function updateVelocityVerlet(
  object: PhysicsObject,
  forces: Vector3[],
  dt: number
): void {
  const totalForce = forces.reduce((sum, f) => sum.add(f), new Vector3(0, 0, 0));
  const acceleration = totalForce.scale(1 / object.mass);
  
  // Store old acceleration for next frame
  const oldAccel = object.acceleration;
  
  // Update position
  object.position = object.position
    .add(object.velocity.scale(dt))
    .add(acceleration.scale(0.5 * dt * dt));
  
  // Update velocity
  const avgAccel = oldAccel.add(acceleration).scale(0.5);
  object.velocity = object.velocity.add(avgAccel.scale(dt));
  
  // Store new acceleration
  object.acceleration = acceleration;
}
```

---

## Force Calculation Pipeline

```
For each object i:
  1. Collect all forces on object i:
     F_total = F_grav + F_elec + F_mag + F_external
  
  2. Integrate to update position and velocity:
     a = F_total / m
     v_new = v_old + a * dt
     x_new = x_old + v_new * dt
  
  3. Collision detection and response
  
  4. Sync graphics
```

**Pseudocode**:
```typescript
function simulationStep(state: SimulationState, dt: number): SimulationState {
  const newObjects = state.objects.map(obj => {
    // Spatial query: find nearby objects
    const neighbors = spatialIndex.query(obj.position, maxDistance);
    
    // Calculate forces
    const forces: Vector3[] = [];
    
    for (const neighbor of neighbors) {
      if (neighbor.id === obj.id) continue;
      
      forces.push(gravitationalForce(obj, neighbor));
      forces.push(electricForce(obj, neighbor));
      forces.push(magneticForce(obj, neighbor));
    }
    
    // Integrate
    updateVelocityVerlet(obj, forces, dt);
    
    return obj;
  });
  
  // Collision detection and response
  detectAndResolveCollisions(newObjects);
  
  return { ...state, objects: newObjects };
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

### 3. Epsilon Clamping

Prevent division by zero:

```
const epsilon = 1e-6;
const r = distance + epsilon;  // Prevent r = 0
```

### 4. Force Magnitude Clamping

Cap forces to prevent instability:

```
const maxForce = 1e6;
const forceMagnitude = Math.min(calculated, maxForce);
```

---

See [ARCHITECTURE.md](ARCHITECTURE.md) for system design.
See [DESIGN.md](DESIGN.md) for implementation decisions.
