export type RobotRole = 'harvester' | 'weeder' | 'sprayer' | 'scout';

export type RobotState = 'active' | 'patrolling' | 'charging' | 'idle' | 'returning';

export interface AutonomousRobot {
  id: string;
  callsign: string;
  role: RobotRole;
  state: RobotState;
  batteryPct: number;
  assignedPlotId: string | null;
  speedMs: number;
  position: [number, number, number];
  headingRad: number;
  patrolCenter: [number, number, number];
  patrolRadius: [number, number];
  phaseOffset: number;
  payloadKg: number;
  payloadMaxKg: number;
  tasksCompletedToday: number;
  firmware: string;
}

export type DroneRole = 'multispectral' | 'thermal' | 'spot_spray';

export type DroneState = 'scanning' | 'transit' | 'docked' | 'returning';

export interface AutonomousDrone {
  id: string;
  callsign: string;
  role: DroneRole;
  state: DroneState;
  batteryPct: number;
  altitudeM: number;
  speedMs: number;
  assignedPlotId: string | null;
  position: [number, number, number];
  orbitCenter: [number, number, number];
  orbitRadius: number;
  phaseOffset: number;
  coverageHaToday: number;
  sensorPayload: string;
}
