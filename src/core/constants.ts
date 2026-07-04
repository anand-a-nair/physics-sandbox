// Shared across every force implementation — see architecture/DESIGN.md §10.
export const SIMULATION_CONSTANTS = {
  MIN_DISTANCE: 1e-3,
  MAX_FORCE: 1e4,
  MAX_VELOCITY: 1e3,
} as const;

// Simulation-tuned constants, not SI values — see architecture/PHYSICS.md "Simulation Units".
export const G_SIM = 1.0;
