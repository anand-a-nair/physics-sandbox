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

> All force constants below (G, k, μ₀) use tunable simulation units, not real SI values — see [PHYSICS.md — Simulation Units](PHYSICS.md#simulation-units) for why real-world constants are unusable at sandbox scale.

##### Gravitational Forces
- [x] Implement Newton's law of universal gravitation: F = G_SIM(m₁m₂)/r² *(v0.1 — N-body solar-system demo, two-pass velocity Verlet, conservation-law unit tests)*
- [ ] Global gravity field (uniform or point-source)
- [ ] Configurable gravitational constant, exposed as a UI slider (not hardcoded — see [PHYSICS.md](PHYSICS.md#simulation-units))
- [ ] Visualization of gravitational field lines
- **Acceptance criteria**: two default objects placed a few units apart visibly begin orbiting or colliding within 5 seconds of simulated time at 1x speed, with no manual constant tuning by the user.

##### Electric Forces
- [ ] Assign charges to objects (positive/negative)
- [ ] Coulomb's law: F = k_SIM(q₁q₂)/r²
- [ ] Electric field visualization
- [ ] Charge conservation (optional)
- **Acceptance criteria**: two same-signed charges accelerate apart, two opposite-signed charges accelerate together; force falls off visibly as objects separate.

##### Magnetic Forces
- [ ] Assign magnetic dipole moments
- [ ] Magnetic field calculations (dipole field only — see [PHYSICS.md](PHYSICS.md#3-magnetic-force))
- [ ] Force on moving charges via the Lorentz force (**v1.0 scope**: only a moving charge feels a force from a dipole's field; stationary dipole-dipole force/torque is **not** v1.0 — see the scope decision in [PHYSICS.md](PHYSICS.md#3-magnetic-force))
- [ ] Magnetic field visualization
- **Acceptance criteria**: a charged, moving object passing near a dipole visibly curves; two stationary dipoles with no charged objects nearby correctly exert **no** force on each other in v1.0 (this is expected, not a bug — flag to users via UI copy if they configure that scenario).

##### Electromagnetic Forces
- [ ] Combined electric and magnetic effects (additive: an object can have both `charge` and feel both electric and magnetic forces simultaneously via the [Force Registry](ARCHITECTURE.md#force-plugin-model) — this needs no new force type beyond what's listed above)
- [ ] Time-varying fields (v1.1+ — depends on a field/emitter object type not yet designed)
- [ ] Radiation effects (out of scope entirely — see Non-Goals)

#### 3. Simulation Controls
- [ ] Play/Pause simulation
- [ ] Speed control (1x, 2x, 0.5x, etc.)
- [ ] Step-through mode (frame-by-frame)
- [ ] Reset simulation
- [ ] Save/Load simulations — as JSON matching the `SimulationState` shape in [DESIGN.md — State Management](DESIGN.md#9-state-management) (object list + per-force enabled/constant settings + elapsed time). No binary format needed at this scale; JSON keeps saved files human-readable and diffable, which matters for an educational tool where users may want to share or hand-edit a scenario.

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
- **Learning-first**: this project exists to learn by building — every feature lands with its documentation, following the loop in [LEARNING.md](LEARNING.md). No doc delta, no merge.
- **Static-deployable**: the app must remain a fully static bundle, runnable locally (`npm run dev`) and deployable to any static host with the same artifact — see [DEPLOYMENT.md](DEPLOYMENT.md) and [DESIGN.md §11](DESIGN.md#11-distribution-model-static-site). No feature may introduce a backend dependency without revisiting that decision first.
- **MIT License** (open source)

---

## Document Status

This scope is expected to change as v1.0 development surfaces real constraints — checkboxes here track intent, not a committed contract. When a feature's scope changes materially (e.g., magnetic forces above moving from "full dipole-dipole" to "Lorentz-force-only" during the physics design pass), update the acceptance criteria in place rather than leaving stale checkboxes, so this file stays trustworthy as the single source of truth for "what v1.0 actually does."

See [ARCHITECTURE.md](ARCHITECTURE.md) for system architecture.
See [PHYSICS.md](PHYSICS.md) for physics equations and formulas.
See [DESIGN.md](DESIGN.md) for implementation decisions and rationale.
