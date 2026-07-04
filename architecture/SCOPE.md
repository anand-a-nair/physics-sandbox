# Project Scope

## Vision

Create an interactive, educational, and performant 3D physics simulation sandbox that enables users to explore physical phenomena in real-time without requiring advanced physics knowledge.

## In Scope

### Core Features

#### 1. Object Management
- [ ] Create 3D objects (spheres, cubes, cylinders, custom meshes)
- [ ] Configure object properties (mass, density, shape, color)
- [ ] Delete and clone objects
- [ ] Object selection and inspection
- [ ] Batch operations on multiple objects

#### 2. Force Simulations

##### Gravitational Forces
- [ ] Implement Newton's law of universal gravitation: F = G(m₁m₂)/r²
- [ ] Global gravity field (uniform or point-source)
- [ ] Configurable gravitational constant
- [ ] Visualization of gravitational field lines

##### Electric Forces
- [ ] Assign charges to objects (positive/negative)
- [ ] Coulomb's law: F = k(q₁q₂)/r²
- [ ] Electric field visualization
- [ ] Charge conservation (optional)

##### Magnetic Forces
- [ ] Assign magnetic dipole moments
- [ ] Magnetic field calculations
- [ ] Force on moving charges (Lorentz force)
- [ ] Magnetic field visualization

##### Electromagnetic Forces
- [ ] Combined electric and magnetic effects
- [ ] Time-varying fields
- [ ] Radiation effects (optional)

#### 3. Simulation Controls
- [ ] Play/Pause simulation
- [ ] Speed control (1x, 2x, 0.5x, etc.)
- [ ] Step-through mode (frame-by-frame)
- [ ] Reset simulation
- [ ] Save/Load simulations

#### 4. Visualization
- [ ] Real-time 3D rendering
- [ ] Force vector visualization
- [ ] Field line rendering
- [ ] Particle trails/history
- [ ] Collision indicators

#### 5. Performance
- [ ] Simulate 1000+ objects smoothly (target 60 FPS)
- [ ] Spatial partitioning for efficient queries
- [ ] GPU acceleration for force calculations
- [ ] Memory-efficient data structures

### User Workflows

1. **Basic Gravity Simulation**
   - Create multiple objects
   - Enable gravity
   - Observe orbital motion

2. **Electrostatics**
   - Create charged objects
   - Configure charges
   - Observe Coulomb force interactions

3. **Magnetism**
   - Create magnetic objects
   - Configure magnetic moments
   - Observe magnetic interactions

4. **Educational Scenarios**
   - Solar system simulation
   - Atomic model visualization
   - Particle collisions

## Out of Scope

### Non-Goals

- [ ] Relativistic effects (speeds near c)
- [ ] Quantum mechanics simulations
- [ ] Fluid dynamics
- [ ] Deformable objects / soft body physics
- [ ] Rigid body constraints (joints, etc.)
- [ ] Network multiplayer
- [ ] VR/AR support (Phase 2)
- [ ] Material properties (friction, elasticity beyond basic collision)
- [ ] Complex collision response (only simple bouncing)

### Known Limitations

1. **Simplified Physics**: Many real-world effects omitted for performance
2. **Collision Handling**: Simple sphere-sphere collisions only (initially)
3. **Scale**: Simplified units; not to real-world scale
4. **Precision**: Floating-point precision limits for very small/large forces
5. **No Undo/Redo**: Version 1 focuses on simulation accuracy

## Phase 1 Deliverables

```
v1.0 (MVP)
├── Basic 3D rendering
├── Object creation and deletion
├── Gravity simulation
├── Electric force simulation
├── Basic UI controls
├── Performance: 100+ objects @ 60 FPS
└── Documentation

v1.1
├── Magnetic force simulation
├── Save/Load simulations
├── Field visualizations
├── Performance: 1000+ objects @ 60 FPS

v2.0 (Future)
├── Advanced collision handling
├── Particle systems
├── More complex object shapes
├── Physics constraints
└── Advanced visualizations
```

## Success Metrics

1. **Performance**: Maintain 60 FPS with 1000+ objects
2. **Accuracy**: Physics calculations match textbook formulas (within floating-point precision)
3. **Usability**: New users can create a simulation in < 2 minutes
4. **Educational Value**: Simulations clearly demonstrate physics principles

## Constraints

- **Browser-based** (WebGL support required)
- **TypeScript** for type safety
- **No external physics engines** (custom implementation for learning and optimization)
- **MIT License** (open source)

---

See [ARCHITECTURE.md](ARCHITECTURE.md) for system architecture.
See [PHYSICS.md](PHYSICS.md) for physics equations and formulas.
