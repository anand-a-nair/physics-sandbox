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

**Decision**: Use Velocity Verlet or RK4 integration

**Comparison**:

| Method | Accuracy | Speed | Stability | Use Case |
|--------|----------|-------|-----------|----------|
| Euler | Low | Fast | Poor | Prototyping |
| Velocity Verlet | Medium | Fast | Good | General simulation |
| RK4 | High | Slower | Good | Precision-critical |
| RK45 (adaptive) | High | Adaptive | Best | Long simulations |

**Rationale**: Velocity Verlet provides good accuracy-to-speed ratio for real-time simulation

## 4. GPU Acceleration

**Decision**: Use WebGL Compute Shaders (or Fragment Shaders as fallback) for force calculations

**Rationale**:
- Force calculations are embarrassingly parallel (each object's forces independent)
- GPU can process 1000+ objects in parallel
- WebGL 2.0 + WebGPU provide compute shader support
- Reduces main thread load for UI responsiveness

**Fallback**: CPU calculation with Worker threads if GPU unavailable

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

## 8. Rendering Approach

**Decision**: Use Three.js for 3D rendering (or Babylon.js as alternative)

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

**Decision**: Clamp and validate rather than throw errors

**Examples**:
- Prevent division by zero in force calculations (add epsilon)
- Cap maximum force to prevent instability
- Clamp object velocities to prevent NaN propagation

**Rationale**: Physics simulations should degrade gracefully, not crash

---

See [ARCHITECTURE.md](ARCHITECTURE.md) for system overview.
See [PHYSICS.md](PHYSICS.md) for physics formulas and derivations.
