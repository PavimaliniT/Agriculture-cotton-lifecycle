export type RobotRole = 'harvester' | 'weeder' | 'sprayer' | 'scout';

export type RobotState =
  | 'active'
  | 'patrolling'
  | 'navigating'
  | 'scanning_plant'
  | 'selective_picking'
  | 'returning_to_hub'
  | 'offloading'
  | 'charging'
  | 'idle';

export interface MachineHealth {
  motorTempC: number;
  actuatorHealthPct: number;
  visionCalibrationPct: number;
  uptimeHours: number;
  healthStatus: 'nominal' | 'service_soon';
}

export type ArmPickingPhase =
  | 'idle'
  | 'lowering'
  | 'gripping'
  | 'detaching'
  | 'transferring';

export interface AutonomousRobot {
  id: string;
  callsign: string;
  role: RobotRole;
  state: RobotState;
  batteryPct: number;
  assignedPlotId: string | null;
  currentTaskLabel: string;
  targetPlantId: string | null;
  waypointIndex: number;
  taskProgressPct: number;
  bollsPickedSession: number;
  speedMs: number;
  position: [number, number, number];
  headingRad: number;
  armHeight: number; // 0 (lowered) to 1 (raised)
  gripperHoldingBoll: boolean;
  armPhase: ArmPickingPhase;
  movementStatus: string;
  patrolCenter: [number, number, number];
  patrolRadius: [number, number];
  phaseOffset: number;
  payloadKg: number;
  payloadMaxKg: number;
  tasksCompletedToday: number;
  firmware: string;
  machineHealth: MachineHealth;
}

export type DroneRole = 'multispectral' | 'thermal' | 'spot_spray';

export type DroneState = 'scanning' | 'transit' | 'docked' | 'returning';

export interface DroneZoneCell {
  zoneId: string;
  row: number;
  col: number;
  ndvi: number;
  maturityPct: number;
  stressScore: number;
}

export interface DroneMissionReport {
  missionId: string;
  droneId: string;
  plotId: string;
  plotCode: string;
  completedAt: string;
  avgNdvi: number;
  avgMaturityPct: number;
  stressHotspots: number;
  zones: DroneZoneCell[];
}

export interface SatelliteIndicator {
  provider: string;
  passTimestamp: string;
  resolutionM: number;
  regionalNdvi: number;
  regionalEvi: number;
  landSurfaceTempC: number;
  regionalSoilMoistureIdx: number;
  cloudCoverPct: number;
}

export interface AutonomousDrone {
  id: string;
  callsign: string;
  role: DroneRole;
  state: DroneState;
  batteryPct: number;
  altitudeM: number;
  speedMs: number;
  assignedPlotId: string | null;
  missionProgressPct: number;
  position: [number, number, number];
  orbitCenter: [number, number, number];
  orbitRadius: number;
  phaseOffset: number;
  coverageHaToday: number;
  sensorPayload: string;
}
