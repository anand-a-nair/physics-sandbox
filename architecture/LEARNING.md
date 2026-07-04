# Learning-First Development

## Purpose

This project exists to **learn physics simulation by building it**. That changes how features land: documentation is not an artifact produced after the code — it is the first step of every feature. The architecture docs in this folder are the study material; the code is the executable proof that the material is understood.

## The Feature Loop

Every feature, no matter how small, follows the same five steps:

1. **Scope it** — add or adjust the feature's entry and acceptance criteria in [SCOPE.md](SCOPE.md). If the feature changes what v1.0 means, say so there explicitly.
2. **Document the physics and design first** — formulas and derivations go into [PHYSICS.md](PHYSICS.md), implementation decisions and trade-offs into [DESIGN.md](DESIGN.md), *before* the implementation is written. Writing the formula down first is where most errors get caught cheaply (see the Learning Log below — the velocity Verlet correction was caught exactly this way, in the doc, before any code existed).
3. **Implement the smallest runnable slice** — land one observable behavior end-to-end rather than partial progress across many areas. "Runnable" means you can open the app and *see* the feature working.
4. **Verify** — unit tests for the math (Newton's third law symmetry, conservation laws, known analytic results like circular-orbit radius) plus a visual run of the app. Physics has the rare luxury of exact invariants to test against; use them.
5. **Log the learning** — add a row to the Learning Log below. If you learned nothing worth writing down, the feature was probably too small to be a separate step — fold it into a bigger one.

**Rule**: no feature is merged without steps 2 and 5. A feature branch with code but no doc delta is not done.

## Why docs-first

- **Errors are cheapest in prose.** A wrong formula in PHYSICS.md costs one edit; the same error discovered in running code costs a debugging session first.
- **The docs are the curriculum.** Reading this folder top-to-bottom should teach someone (including future-you) how a force-based physics engine works, in the order the concepts were actually needed.
- **It forces scope honesty.** Writing acceptance criteria before code makes "done" a checkable statement instead of a feeling.

## Learning Log

| Date | Feature | What we learned |
|------|---------|-----------------|
| 2026-07-05 | Architecture refinement pass | Real SI constants (G = 6.674e-11) are unusable at sandbox scale — forces become imperceptible or explosive; simulation needs its own scaled units. Velocity Verlet requires **two** force evaluations per step (at old and new positions) — the common single-evaluation shortcut silently degrades to symplectic Euler. |
| 2026-07-05 | N-body gravity demo (first runnable slice) | Two-pass Verlet must advance *all* positions before recomputing *any* acceleration, or later objects see mixed old/new neighbor states. Zeroing total momentum at scene setup (giving the sun a small counter-velocity) keeps the system from drifting off-camera. A fixed-timestep accumulator with a cap (0.25s) prevents a slow frame from triggering a catch-up spiral. Conservation laws (momentum, energy) make excellent unit tests because they're exact invariants, not implementation details. |

## Where new material goes

| You learned about... | Document it in... |
|----------------------|-------------------|
| A physical law, formula, or derivation | [PHYSICS.md](PHYSICS.md) |
| An implementation trade-off or library choice | [DESIGN.md](DESIGN.md) |
| A new subsystem or how components connect | [ARCHITECTURE.md](ARCHITECTURE.md) |
| What's in/out of a release | [SCOPE.md](SCOPE.md) |
| How to run or deploy | [DEPLOYMENT.md](DEPLOYMENT.md) |
| The insight itself, dated | Learning Log (this file) |
