# Physics Sandbox

An optimized 3D physics simulation sandbox where you can create objects and simulate various physical forces including gravity, magnetism, electric forces, and electromagnetic forces in real-time.

## Features

- **3D Object Creation**: Dynamically create and manage 3D objects with configurable properties
- **Force Simulations**:
  - Gravitational forces (Newton's law of universal gravitation)
  - Magnetic forces and fields
  - Electric forces and charges
  - Electromagnetic forces
- **Real-time Simulation**: Optimized physics engine running at high frame rates
- **Interactive Sandbox**: Intuitive UI for creating objects, configuring forces, and observing behavior
- **Performance Optimized**: Spatial partitioning, GPU acceleration, and efficient algorithms for large-scale simulations

## Project Structure

```
physics-sandbox/
├── README.md                 # This file
├── architecture/             # Architecture and design documentation
│   ├── ARCHITECTURE.md       # High-level system architecture
│   ├── SCOPE.md             # Project scope and features
│   ├── DESIGN.md            # Design decisions and rationale
│   └── PHYSICS.md           # Physics simulations documentation
├── src/                      # Source code
│   ├── core/                # Physics engine core
│   ├── graphics/            # 3D rendering and visualization
│   ├── ui/                  # User interface components
│   ├── utils/               # Utility functions
│   └── main.ts              # Entry point
├── tests/                    # Test suite
├── public/                   # Static assets
└── package.json             # Project dependencies
```

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm run test
```

## Tech Stack

- **3D Rendering**: Three.js or Babylon.js
- **Physics Engine**: Custom-built optimized engine
- **Language**: TypeScript
- **Build Tool**: Vite or Webpack
- **Testing**: Jest + React Testing Library

## Development

For detailed architecture and design information, see the [architecture documentation](architecture/).

## License

MIT
