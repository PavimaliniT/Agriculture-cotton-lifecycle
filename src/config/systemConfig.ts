export const SYSTEM_CONFIG = {
  appName: 'Agri-Cotton Envirobot',
  version: 'v1.0-phase1',
  farmName: 'Envirobot Autonomous Cotton Estate — Sector 7G',
  coordinates: '21.1458° N, 79.0882° E',
  simulationTickMs: 1200,
  thresholds: {
    moistureLowPct: 36,
    moistureOptimalMinPct: 42,
    moistureOptimalMaxPct: 62,
    batteryReturnPct: 22,
    pestRiskAlertScore: 35,
  },
  api: {
    mode: 'simulation' as 'simulation' | 'rest',
    baseUrl: '/api/v1',
    wsUrl: 'ws://localhost:8080/telemetry',
  },
};
