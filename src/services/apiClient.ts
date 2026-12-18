import {
  AutonomousDrone,
  AutonomousRobot,
  ChargingStation,
  CollectionHub,
  CottonBatchLot,
  CottonPlot,
  HarvestScheduleItem,
  IrrigationMode,
  SystemAlert,
  WeatherStation,
} from '../types';

export interface FarmSnapshotPayload {
  plots: CottonPlot[];
  robots: AutonomousRobot[];
  drones: AutonomousDrone[];
  weatherStations: WeatherStation[];
  chargingStation: ChargingStation;
  collectionHub: CollectionHub;
  alerts: SystemAlert[];
  harvestSchedule: HarvestScheduleItem[];
  traceabilityLots: CottonBatchLot[];
}

/**
 * Clean API interface designed so the local simulation backend can be swapped
 * seamlessly for REST / WebSocket telemetry endpoints in Phase 2+.
 */
export interface IFarmApiService {
  fetchFarmSnapshot(): Promise<FarmSnapshotPayload>;
  setPlotIrrigationMode(plotId: string, mode: IrrigationMode): Promise<{ ok: boolean }>;
  dispatchRobotAction(robotId: string, action: 'deploy' | 'charge' | 'pause'): Promise<{ ok: boolean }>;
  dispatchDroneAction(droneId: string, action: 'launch' | 'dock'): Promise<{ ok: boolean }>;
}
