import {
  INITIAL_ALERTS,
  INITIAL_CHARGING_STATION,
  INITIAL_COLLECTION_HUB,
  INITIAL_DRONE_REPORTS,
  INITIAL_DRONES,
  INITIAL_HARVEST_SCHEDULE,
  INITIAL_IOT_HISTORY,
  INITIAL_IOT_SENSORS,
  INITIAL_OPERATIONAL_EVENTS,
  INITIAL_PLANTS,
  INITIAL_PLOTS,
  INITIAL_PROCESSING_STATE,
  INITIAL_PROCESS_WALKTHROUGH,
  INITIAL_ROBOTS,
  INITIAL_SATELLITE_INDICATOR,
  INITIAL_TRACEABILITY_LOTS,
  INITIAL_WEATHER_STATIONS,
} from '../simulation/farmDataset';
import { IrrigationMode } from '../types';
import { FarmSnapshotPayload, IFarmApiService } from './apiClient';

class SimulationFarmService implements IFarmApiService {
  async fetchFarmSnapshot(): Promise<FarmSnapshotPayload> {
    return {
      plots: structuredClone(INITIAL_PLOTS),
      plants: structuredClone(INITIAL_PLANTS),
      robots: structuredClone(INITIAL_ROBOTS),
      drones: structuredClone(INITIAL_DRONES),
      weatherStations: structuredClone(INITIAL_WEATHER_STATIONS),
      chargingStation: structuredClone(INITIAL_CHARGING_STATION),
      collectionHub: structuredClone(INITIAL_COLLECTION_HUB),
      alerts: structuredClone(INITIAL_ALERTS),
      harvestSchedule: structuredClone(INITIAL_HARVEST_SCHEDULE),
      traceabilityLots: structuredClone(INITIAL_TRACEABILITY_LOTS),
      satelliteIndicator: structuredClone(INITIAL_SATELLITE_INDICATOR),
      droneReports: structuredClone(INITIAL_DRONE_REPORTS),
      iotHistory: structuredClone(INITIAL_IOT_HISTORY),
      iotSensors: structuredClone(INITIAL_IOT_SENSORS),
      operationalEvents: structuredClone(INITIAL_OPERATIONAL_EVENTS),
      processing: structuredClone(INITIAL_PROCESSING_STATE),
      processWalkthrough: structuredClone(INITIAL_PROCESS_WALKTHROUGH),
    };
  }

  async setPlotIrrigationMode(_plotId: string, _mode: IrrigationMode): Promise<{ ok: boolean }> {
    return { ok: true };
  }

  async dispatchRobotAction(
    _robotId: string,
    _action: 'deploy' | 'charge' | 'pause'
  ): Promise<{ ok: boolean }> {
    return { ok: true };
  }

  async assignRobotToPlot(_robotId: string, _plotId: string): Promise<{ ok: boolean }> {
    return { ok: true };
  }

  async launchDroneMission(_droneId: string, _plotId: string): Promise<{ ok: boolean }> {
    return { ok: true };
  }

  async dispatchDroneAction(
    _droneId: string,
    _action: 'launch' | 'dock'
  ): Promise<{ ok: boolean }> {
    return { ok: true };
  }
}

export const farmService: IFarmApiService = new SimulationFarmService();
