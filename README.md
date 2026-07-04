# Physics Sandbox

An optimized 3D physics simulation sandbox where you can create objects and simulate physical forces — gravity, electric, magnetic, and electromagnetic — in real time.

This is a **learning-first project**: it exists to learn physics simulation by building it. Every feature lands together with its documentation, following the loop in [architecture/LEARNING.md](architecture/LEARNING.md). The `architecture/` folder is the curriculum; the code is the executable proof.

## Current Status — v0.1

First runnable slice: **N-body gravitational orbits**. A small solar system (one star, six planets on tilted circular orbits) integrated with a two-pass velocity Verlet integrator at a fixed 120 Hz timestep, rendered with Three.js.

**Controls**: drag to orbit the camera · scroll to zoom · `Space` to pause/resume · `R` to reset.

## Quick Start

```bash
npm install
npm run dev      # dev server → http://localhost:5173
npm test         # physics unit tests (conservation laws, vector math)
npm run build    # type-check + production bundle → dist/
npm run preview  # serve the production bundle locally
```

## Project Structure

```
physics-sandbox/
├── architecture/          # Docs-first design & physics notes (start here)
│   ├── ARCHITECTURE.md    # System design and component breakdown
│   ├── SCOPE.md           # What's in/out, acceptance criteria, phases
│   ├── DESIGN.md          # Implementation decisions and rationale
│   ├── PHYSICS.md         # Formulas, derivations, algorithms
│   ├── LEARNING.md        # Learning-first workflow + learning log
│   └── DEPLOYMENT.md      # Run locally, deploy to cloud
├── src/
│   ├── core/              # Physics engine (no rendering dependencies)
│   │   ├── Vector3.ts     # Immutable 3D vector math
│   │   ├── PhysicsObject.ts
│   │   ├── constants.ts   # Simulation units & shared clamps
│   │   ├── forces/        # Force interface, registry, gravity
│   │   ├── Integrator.ts  # Two-pass velocity Verlet
│   │   └── Simulation.ts  # Fixed-timestep loop
│   ├── graphics/          # Three.js renderer
│   ├── scenarios/         # Prebuilt demo scenes
│   ├── ui/                # HUD overlay
│   └── main.ts            # Entry point
├── tests/                 # Vitest unit tests (conservation laws, vector math)
├── index.html
└── .github/workflows/deploy.yml   # CI: test + build + deploy to GitHub Pages
```

## Tech Stack

- **3D Rendering**: Three.js (see [rationale](architecture/DESIGN.md#8-rendering-library))
- **Physics Engine**: Custom-built (see [rationale](architecture/DESIGN.md#1-custom-physics-engine-vs-external-library))
- **Language**: TypeScript (strict)
- **Build Tool**: Vite
- **Testing**: Vitest

## Deployment

The app is a fully static site — the same `dist/` bundle runs locally and on any static host. Pushing to `main` auto-deploys to GitHub Pages via the included workflow (one-time setup: repo **Settings → Pages → Source: GitHub Actions**). Full instructions, including Netlify/Vercel/Cloudflare: [architecture/DEPLOYMENT.md](architecture/DEPLOYMENT.md).

## Documentation

| Doc | What it covers |
|-----|----------------|
| [ARCHITECTURE.md](architecture/ARCHITECTURE.md) | Layered system design, data flow, key interfaces |
| [SCOPE.md](architecture/SCOPE.md) | Feature checklist with acceptance criteria, release phases |
| [DESIGN.md](architecture/DESIGN.md) | Decisions: custom engine, Verlet, spatial partitioning, static site |
| [PHYSICS.md](architecture/PHYSICS.md) | Simulation units, force formulas, integration, collisions |
| [LEARNING.md](architecture/LEARNING.md) | The feature loop and the dated learning log |
| [DEPLOYMENT.md](architecture/DEPLOYMENT.md) | Local dev commands and cloud deploy targets |

## License

MIT
