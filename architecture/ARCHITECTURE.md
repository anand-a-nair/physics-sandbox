# Physics Sandbox Architecture

## High-Level Overview

The Physics Sandbox is organized into four main subsystems:

```
┌─────────────────────────────────────────────────────────────┐
│                     User Interface Layer                     │
│  (Object Creation, Force Configuration, Simulation Control) │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                   Simulation Layer                           │
│         (Physics Engine, Force Calculations)                │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                 Graphics Rendering Layer                     │
│      (3D Visualization, WebGL/GPU Acceleration)             │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│               Optimization Layer                             │
│  (Spatial Partitioning, Culling, Memory Management)         │
└─────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. **Physics Engine** (`src/core/`)
- **Object System**: Manages entities with mass, velocity, position, rotation
- **Force Registry**: A plugin-style registry of `Force` implementations (gravity, electric, magnetic, custom). New force types register here without modifying the integrator — see [Force Plugin Model](#force-plugin-model) below.
- **Integrator**: Updates object positions/velocities using numerical integration
- **Collision Detection**: Spatial partitioning (octree/grid) for efficient collision queries

### 2. **Graphics System** (`src/graphics/`)
- **Renderer**: Wraps **Three.js** (see [Decision: Rendering Library](DESIGN.md#8-rendering-library) — chosen over Babylon.js for a smaller bundle and larger ecosystem of examples for scientific visualization)
- **Scene Management**: Manages 3D scene objects, lighting, camera
- **Visualization**: Renders objects, force vectors, field visualizations

### 3. **UI System** (`src/ui/`)
- **Object Creator**: Interface for creating objects with properties
- **Force Configurator**: Configure gravity, magnetic, electric forces
- **Simulation Controls**: Play, pause, speed, reset controls
- **Inspector**: Real-time inspection of object properties and forces

### 4. **Optimization Layer**
- **Spatial Partitioning**: Octree/grid for O(log n) force calculations (v1.0, CPU)
- **GPU Computation**: Offload force calculations to GPU shaders (v1.1+, once CPU path is validated for correctness — see [SCOPE.md](SCOPE.md))
- **Object Pooling**: Reuse object instances to reduce GC pressure
- **Level of Detail**: Reduce simulation detail for off-screen objects

## Force Plugin Model

Forces are not hardcoded into the integrator. Each force type implements the `Force` interface (see [ARCHITECTURE.md interfaces](#key-interfaces)) and is added to a per-simulation `ForceRegistry`:

```typescript
class ForceRegistry {
  private forces: Force[] = [];
  register(force: Force): void { this.forces.push(force); }
  computeNetForce(object: PhysicsObject, others: PhysicsObject[]): Vector3 {
    return this.forces.reduce(
      (net, f) => net.add(f.calculate(object, others)),
      new Vector3(0, 0, 0)
    );
  }
}
```

**Why this matters**: gravity, electric, and magnetic forces all share the same "pairwise, distance-based" shape, but they must be independently toggleable (a user may want gravity without electric forces). A registry avoids `if (gravityEnabled) ... if (electricEnabled) ...` branching scattered through the integrator, and keeps the door open for future force types (drag, springs, custom fields) without touching core simulation code.

## Data Flow

```
User Input
    ↓
[UI System]
    ↓
[Physics Engine]
  - Update positions/velocities
  - Calculate forces
  - Handle collisions
    ↓
[Graphics System]
    ↓
[Renderer Output]
    ↓
Screen
```

## Simulation Loop

```
while (running) {
  1. Input Handling (UI)
  2. Physics Update (dt = delta time)
     a. Apply forces
     b. Update velocities
     c. Update positions
     d. Collision detection
  3. Render (Graphics)
  4. Frame timing
}
```

## Key Interfaces

### Object Entity
```typescript
interface PhysicsObject {
  id: string;
  position: Vector3;
  velocity: Vector3;
  mass: number;
  radius: number;           // For collision/rendering
  charge?: number;          // For electric forces
  magneticMoment?: Vector3; // For magnetic forces
  color: number;            // Render property
  emissive?: number;        // Render property (e.g. the demo scene's star)
}
```

> Acceleration is deliberately *not* stored on the object: the two-pass velocity Verlet integrator ([PHYSICS.md](PHYSICS.md#numerical-integration)) recomputes it twice per step from current positions, so a persisted `acceleration` field would only invite stale reads.

### Force System
```typescript
interface Force {
  name: string;
  enabled: boolean;
  calculate(object: PhysicsObject, others: PhysicsObject[]): Vector3;
}
```

> **Note**: force constants (G, k, μ₀) use scaled simulation units, not SI values — real-world constants produce imperceptible forces at sandbox scale. See [PHYSICS.md — Simulation Units](PHYSICS.md#simulation-units).

## Performance Considerations

1. **Spatial Partitioning**: Objects divided into spatial regions for O(log n) neighbor queries
2. **Time Stepping**: Adaptive or fixed time step (typically 16-33ms for 60 FPS)
3. **Force Culling**: Only calculate forces for nearby objects
4. **GPU Acceleration**: Use compute shaders for parallel force calculations
5. **Lazy Updates**: Update graphics only when needed

## Threading Model

- **v1.0**: Single-threaded. Physics update and rendering both run on the main thread inside `requestAnimationFrame`. This is the simplest correct implementation and sufficient up to the 100-object target (see [SCOPE.md](SCOPE.md)).
- **v1.1+**: If profiling shows the main thread is the bottleneck at 1000+ objects, move physics calculation to a **Web Worker** communicating via `SharedArrayBuffer` (matches the SoA layout in [DESIGN.md](DESIGN.md#6-data-structure-object-representation), avoiding structured-clone copy cost). The render thread (main thread) reads positions each frame; it does not block on physics.
- Browsers do not expose a true "render thread" separate from the main thread for WebGL — the graphics rendering step above happens on the main thread. GPU compute (v1.1+ force offload) runs asynchronously on the GPU itself and is awaited via a fence/readback, not a separate CPU thread.

**Rule of thumb**: don't introduce the Worker until a profiler shows physics update time exceeding ~8ms/frame (half the 16ms budget at 60 FPS) — premature threading adds message-passing complexity that isn't justified below that threshold.

---

See [SCOPE.md](SCOPE.md) for project scope and features.
See [DESIGN.md](DESIGN.md) for detailed design decisions.
See [PHYSICS.md](PHYSICS.md) for physics equations and algorithms.
See [LEARNING.md](LEARNING.md) for the learning-first workflow and learning log.
See [DEPLOYMENT.md](DEPLOYMENT.md) for running locally and deploying to cloud.
