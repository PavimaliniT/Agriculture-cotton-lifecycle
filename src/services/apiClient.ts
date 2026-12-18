import {
  AutonomousDrone,
  AutonomousRobot,
  ChargingStation,
  CollectionHub,
  CottonBatchLot,
  CottonPlantRecord,
  CottonPlot,
  DroneMissionReport,
  HarvestScheduleItem,
  IoTHistorySample,
  IoTSensorNode,
  IrrigationMode,
  OperationalEvent,
  ProcessingAndWasteState,
  ProcessWalkthroughState,
  SatelliteIndicator,
  SystemAlert,
  WeatherStation,
} from '../types';

export interface FarmSnapshotPayload {
  plots: CottonPlot[];
  plants: CottonPlantRecord[];
  robots: AutonomousRobot[];
  drones: AutonomousDrone[];
  weatherStations: WeatherStation[];
  chargingStation: ChargingStation;
  collectionHub: CollectionHub;
  alerts: SystemAlert[];
  harvestSchedule: HarvestScheduleItem[];
  traceabilityLots: CottonBatchLot[];
  satelliteIndicator: SatelliteIndicator;
  droneReports: DroneMissionReport[];
  iotHistory: IoTHistorySample[];
  iotSensors: IoTSensorNode[];
  operationalEvents: OperationalEvent[];
  processing: ProcessingAndWasteState;
  processWalkthrough: ProcessWalkthroughState;
}

/**
 * Clean API interface designed so the local simulation backend can be swapped
 * seamlessly for REST / WebSocket telemetry endpoints in future phases.
 */
export interface IFarmApiService {
  fetchFarmSnapshot(): Promise<FarmSnapshotPayload>;
  setPlotIrrigationMode(plotId: string, mode: IrrigationMode): Promise<{ ok: boolean }>;
  dispatchRobotAction(robotId: string, action: 'deploy' | 'charge' | 'pause'): Promise<{ ok: boolean }>;
  assignRobotToPlot(robotId: string, plotId: string): Promise<{ ok: boolean }>;
  launchDroneMission(droneId: string, plotId: string): Promise<{ ok: boolean }>;
  dispatchDroneAction(droneId: string, action: 'launch' | 'dock'): Promise<{ ok: boolean }>;
}
