# Agri-Cotton Envirobot — Phase 1 Foundation

Interactive 3D Digital Twin & Autonomous Cotton Lifecycle Intelligence Command Centre.

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
- **3D Digital Twin**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **State & Simulation**: Zustand store + deterministic cotton farm simulation engine (`src/simulation/`)
- **Service Abstraction**: Typed `IFarmApiService` interface (`src/services/`) ready for REST/WebSocket telemetry

## Architecture
- `src/config/` — Navigation registry, 3D scene constants, camera presets, phenology visuals, thresholds
- `src/types/` — Domain contracts for plots, soil zones, rovers, drones, IoT weather masts, harvest & traceability
- `src/simulation/` — Centralized cotton dataset, 12 Hz simulation tick engine, and what-if yield/water analytics model
- `src/services/` — API integration interfaces and simulation-backed service adapter
- `src/store/` — Global Zustand store syncing 3D viewport camera focus, layer toggles, and live telemetry
- `src/components/three/` — Interactive 3D cotton estate (6 plots across all 5 cotton growth stages, drip lines, rovers, drones, weather stations, solar charging bay, reservoir, collection hub)
- `src/modules/` — All 9 command modules: Overview, 3D Digital Twin, Crop Intelligence, Autonomous Robots, Drone Monitoring, IoT & Environment, Harvest Management, Collection & Traceability, Analytics & Simulation

## Running Locally
```bash
npm install
npm run dev
```

## Build Verification
```bash
npm run typecheck
npm run build
```
