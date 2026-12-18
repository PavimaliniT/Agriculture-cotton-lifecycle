# Agri-Cotton Envirobot — Interactive 3D Digital Twin

Autonomous Cotton Agriculture & Lifecycle Intelligence Platform featuring a real-time Three.js / React Three Fiber 3D Digital Twin, simulated computer-vision boll detection, inter-row selective cotton-picking robotics, UAV/satellite mapping, IoT microclimate monitoring, plot-to-bale traceability, and a full-screen guided Expo Presentation Mode.

> **Simulation Transparency:** All IoT sensor streams, computer-vision boll classifications, yield forecasts, and satellite indicators are deterministic software simulations built for demonstration and prototyping—not live physical hardware or externally validated ML inference.

## Key Modules
- **Overview Dashboard (`/`)** — Executive KPIs, priority plot matrix, alerts, and live physical-to-digital synchronization log.
- **3D Farm Digital Twin (`/digital-twin`)** — Full-stage interactive 3D cotton estate with layer overlays (`Irrigation`, `Soil Moisture`, `Crop Maturity`, `NDVI Vegetation`, `Stress & Anomaly`, `Drone Scan Cones`, `Rover Corridors`).
- **AI Crop Intelligence (`/crops`)** — Plant-level CV bounding-box simulation distinguishing mature open bolls from retained immature bolls, disease/stress flags, and revisit schedules.
- **Autonomous Robots (`/robots`)** — Inter-row rover navigation, selective boll picking, machine health telemetry, solar charging bay, and task dispatcher.
- **Drone & Satellite Intelligence (`/drones`)** — Interactive UAV scan missions with 4×6 micro-zone mapping plus clearly separated 10m regional Sentinel-2 satellite context.
- **IoT & Environment (`/iot`)** — Weather masts, trend sparklines, automated drip recommendations, subsurface NPK/moisture probes, and hub storage climate monitoring.
- **Harvest Management (`/harvest`)** — 11-stage end-to-end harvest lifecycle tracker (`Field Observation` → `Storage Monitoring`), immature boll retention, and JSON operational report export.
- **Collection & Traceability (`/traceability`)** — Plot-to-bale digital passport, optical fiber grading specs, chain of custody, and quality report export.
- **Analytics & Simulation (`/analytics`)** — Multi-plot charts, explainable AI recommendations with confidence scores, and interactive what-if strategy controls.
- **Expo Presentation Mode (`/expo`)** — Full-screen, 6-chapter auto-guided 3D lifecycle showcase with technology spotlight cards and auto-orbit.

## Running Locally
```bash
npm install
npm run dev
```

## Verification
```bash
npm run typecheck
npm run build
```
