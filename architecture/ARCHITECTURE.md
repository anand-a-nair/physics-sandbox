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
- **Force Calculator**: Computes forces based on physics laws
- **Integrator**: Updates object positions/velocities using numerical integration
- **Collision Detection**: Spatial partitioning (octree/grid) for efficient collision queries

### 2. **Graphics System** (`src/graphics/`)
- **Renderer**: Wraps 3D graphics library (Three.js/Babylon.js)
- **Scene Management**: Manages 3D scene objects, lighting, camera
- **Visualization**: Renders objects, force vectors, field visualizations

### 3. **UI System** (`src/ui/`)
- **Object Creator**: Interface for creating objects with properties
- **Force Configurator**: Configure gravity, magnetic, electric forces
- **Simulation Controls**: Play, pause, speed, reset controls
- **Inspector**: Real-time inspection of object properties and forces

### 4. **Optimization Layer**
- **Spatial Partitioning**: Octree/grid for O(log n) force calculations
- **GPU Computation**: Offload force calculations to GPU shaders
- **Object Pooling**: Reuse object instances to reduce GC pressure
- **Level of Detail**: Reduce simulation detail for off-screen objects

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
  acceleration: Vector3;
  mass: number;
  charge?: number;        // For electric forces
  magneticMoment?: Vector3; // For magnetic forces
  radius: number;         // For collision/rendering
  properties: ObjectProperties;
}
```

### Force System
```typescript
interface Force {
  name: string;
  calculate(object: PhysicsObject, others: PhysicsObject[]): Vector3;
}
```

## Performance Considerations

1. **Spatial Partitioning**: Objects divided into spatial regions for O(log n) neighbor queries
2. **Time Stepping**: Adaptive or fixed time step (typically 16-33ms for 60 FPS)
3. **Force Culling**: Only calculate forces for nearby objects
4. **GPU Acceleration**: Use compute shaders for parallel force calculations
5. **Lazy Updates**: Update graphics only when needed

## Threading Model

- **Main Thread**: UI, user input, scene management
- **Physics Thread** (optional): Parallel physics calculations
- **Render Thread**: Graphics rendering and presentation

---

See [SCOPE.md](SCOPE.md) for project scope and features.
See [DESIGN.md](DESIGN.md) for detailed design decisions.
See [PHYSICS.md](PHYSICS.md) for physics equations and algorithms.
