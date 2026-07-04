# Design Decisions

## Overview

This document outlines key design decisions and their rationale.

## 1. Custom Physics Engine vs. External Library

**Decision**: Build a custom physics engine rather than use existing libraries (e.g., Cannon.js, Three.js Physics)

**Rationale**:
- Educational value: understanding physics from first principles
- Optimization: tailor algorithms specifically for force-based simulations
- Flexibility: implement specialized force types without external constraints
- Performance: fine-grained control over computation order and GPU utilization

**Trade-off**: Higher development cost, but better long-term maintainability and extensibility.

## 2. Spatial Partitioning Strategy

**Decision**: Use Octree or 3D Grid for spatial partitioning

**Rationale**:
- Force calculations scale as O(n²) without optimization
- Spatial partitioning reduces average-case to O(log n) per object
- For a 1000-object simulation, this is ~100x faster

**Implementation Details**:
- **Octree**: Better for non-uniform object distributions
- **Grid**: Simpler implementation, better cache locality
- **Hybrid approach**: Use grid at coarse level, octree at fine level

**Example: Neighbor Query**
```
Without spatial partitioning: 1000 objects × 1000 checks = 1M force calculations/frame
With octree: 1000 objects × log(1000) ≈ 1000 objects × 10 = 10K calculations/frame
Speed improvement: ~100x
```

## 3. Numeric Integration Method

**Decision**: Velocity Verlet for v1.0. RK4 is not planned unless a specific scenario (e.g., tight binary-orbit demos) shows visible energy drift that Verlet can't handle at a reasonable time step.

**Comparison**:

| Method | Accuracy | Speed | Stability | Use Case |
|--------|----------|-------|-----------|----------|
| Euler | Low | Fast | Poor | Prototyping |
| Velocity Verlet | Medium | Fast | Good | General simulation |
| RK4 | High | Slower | Good | Precision-critical |
| RK45 (adaptive) | High | Adaptive | Best | Long simulations |

**Rationale**: Velocity Verlet is symplectic — it conserves energy over long runs rather than accumulating drift — at roughly the cost of Euler. That property matters more here than raw per-step accuracy: a sandbox where planets slowly gain energy and fly apart over a few minutes of simulated time would undermine user trust in the simulation. RK4 is more accurate per step but not symplectic, and its 4x force-evaluation cost per step is hard to justify before profiling shows Verlet's error is actually a problem.

**Implementation note**: true velocity Verlet requires computing acceleration *twice* per step — once at the old position, once at the new position after the position update — because acceleration depends on position for every force type in this project (gravity, electric, magnetic all fall off with distance). A single-evaluation shortcut (compute acceleration once, reuse it for both the position and velocity update) is *not* velocity Verlet — it degrades to symplectic Euler and loses the energy-conservation property. See the corrected implementation in [PHYSICS.md — Numerical Integration](PHYSICS.md#numerical-integration).

## 4. GPU Acceleration

**Decision**: Deferred to v1.1+. v1.0 ships CPU-only (spatially-partitioned) force calculation.

**Rationale for deferring**:
- GPU compute shaders (WebGPU) are not yet universally available across browsers; WebGL 2.0 fragment-shader tricks for compute are workable but add real implementation and debugging cost
- Correctness is easier to verify on the CPU path first — a GPU path adds a second implementation of every force formula that must stay in sync with the CPU version, which is wasted effort if the physics itself is still changing
- The 100-object v1.0 target (see [SCOPE.md](SCOPE.md)) does not require it: octree-partitioned CPU calculation comfortably hits 60 FPS at that scale

**When to revisit**: once the 1000-object v1.1 target is attempted and profiling shows CPU force calculation exceeding the frame budget even with spatial partitioning. At that point, prefer **WebGPU compute shaders** where available, falling back to a **Web Worker** running the same CPU algorithm (see [ARCHITECTURE.md — Threading Model](ARCHITECTURE.md#threading-model)) where it isn't.

## 5. Time Stepping

**Decision**: Fixed time step (not adaptive)

**Rationale**:
- Fixed dt (e.g., 16ms for 60 FPS) ensures deterministic, reproducible simulations
- Easier debugging and validation
- Simpler integration mathematics

**Limitation**: May skip physics at very high speeds; accept this for educational context

## 6. Data Structure: Object Representation

**Decision**: Struct-of-Arrays (SoA) layout for better CPU cache and GPU transfer

**Why SoA over Array-of-Structs (AoS)**:
```typescript
// AoS (inefficient for parallel processing)
objects: [
  { pos: [x, y, z], vel: [vx, vy, vz], mass: m, ... },
  { pos: [...], vel: [...], mass: ..., ... },
  ...
]

// SoA (efficient for parallel processing)
positions: Float32Array([[x, y, z], ...])    // GPU-friendly
velocities: Float32Array([[vx, vy, vz], ...])
masses: Float32Array([m, ...])
...
```

**Benefit**: Easier to vectorize, better GPU memory patterns

## 7. Collision Handling

**Decision**: Simple sphere-sphere elastic collisions; no constraints

**Rationale**:
- Sphere-sphere is O(1) collision check (distance comparison)
- Elastic collision formula is simple: momentum conservation
- Constraints (e.g., joints) add significant complexity; out of scope for v1

**Formula**: 
```
v1' = v1 + (2*m2/(m1+m2)) * dot(v2-v1, p2-p1) / |p2-p1|² * (p1-p2)
v2' = v2 + (2*m1/(m1+m2)) * dot(v1-v2, p1-p2) / |p1-p2|² * (p2-p1)
```

## 8. Rendering Library

**Decision**: Three.js.

**Why Three.js over Babylon.js**: both are solid, actively-maintained choices and either would work. Three.js is chosen for a smaller core bundle (matters for a browser-based sandbox with no install step), a larger body of community examples for scientific/vector-field visualization specifically (relevant for rendering force vectors and field lines — see [PHYSICS.md](PHYSICS.md)), and lower-level access to buffers/geometries when the renderer needs to be driven directly from the SoA physics arrays (see [Data Structure](#6-data-structure-object-representation)) without an intermediate copy.

**Why not raw WebGL**:
- Faster prototyping and iteration
- Built-in camera, lighting, materials
- Three.js is stable, widely-used, well-documented

**Rendering Pipeline**:
```
Physics Update (CPU) → Sync Geometry → WebGL Render → Screen
```

**Optimization**: Instance rendering for objects of same type

## 9. State Management

**Decision**: Centralized state with immutable updates (Redux-like pattern)

**Rationale**:
- Predictable state flow
- Easy debugging with time travel
- Save/load simulations trivially

**State Structure**:
```typescript
interface SimulationState {
  objects: PhysicsObject[];
  forces: ForceConfig[];
  simulationTime: number;
  isPaused: boolean;
  timeScale: number;
  ...
}
```

## 10. Error Handling & Edge Cases

**Decision**: Clamp and validate rather than throw errors, using named constants shared across every force implementation (not ad-hoc magic numbers per function):

```typescript
const SIMULATION_CONSTANTS = {
  MIN_DISTANCE: 1e-3,      // floor on r before it's used in a denominator
  MAX_FORCE: 1e4,          // per-pairwise-force magnitude cap
  MAX_VELOCITY: 1e3,       // hard velocity cap to stop runaway objects
} as const;
```

**Examples**:
- Prevent division by zero in force calculations by flooring `r` at `MIN_DISTANCE` before squaring/cubing it in a denominator
- Cap each pairwise force at `MAX_FORCE` before summing — this bounds worst-case energy injected in a single step when two objects nearly overlap
- Clamp object velocities to `MAX_VELOCITY` to stop NaN/Infinity propagation once it starts

**Rationale**: Physics simulations should degrade gracefully, not crash. Using one shared constants object (rather than a different epsilon in each of gravity/electric/magnetic) keeps the "how close is too close" behavior consistent across force types — see the concrete values used in [PHYSICS.md — Optimization Techniques](PHYSICS.md#optimization-techniques).

## 11. Distribution Model: Static Site

**Decision**: the app is a fully static bundle (Vite build → `dist/`), with no backend service.

**Rationale**:
- Local run and cloud deploy use the *same artifact* — `npm run dev` locally, serve `dist/` anywhere else. Nothing to operate, so learning time goes into physics, not infrastructure (see [LEARNING.md](LEARNING.md)).
- Any static host works with zero code changes (GitHub Pages, Netlify, Vercel, Cloudflare Pages — see [DEPLOYMENT.md](DEPLOYMENT.md)).
- The Save/Load feature in [SCOPE.md](SCOPE.md) is client-side JSON, so no feature currently planned needs server state.
- Vite's `base: './'` (relative asset paths) keeps one build working both at a domain root and under a subpath like GitHub Pages' `/physics-sandbox/`.

**Revisit if**: a feature genuinely requires server state (shared simulation gallery, collaboration). Until then, static wins by default.

---

See [ARCHITECTURE.md](ARCHITECTURE.md) for system overview.
See [PHYSICS.md](PHYSICS.md) for physics formulas and derivations.
See [LEARNING.md](LEARNING.md) for the learning-first workflow.
See [DEPLOYMENT.md](DEPLOYMENT.md) for running locally and deploying.
