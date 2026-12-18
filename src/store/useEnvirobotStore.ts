import { create } from 'zustand';
import { CAMERA_PRESETS } from '../config/sceneConfig';
import { farmService } from '../services/farmService';
import {
  DEFAULT_SIMULATION_PARAMS,
  INITIAL_ALERTS,
  INITIAL_CHARGING_STATION,
  INITIAL_COLLECTION_HUB,
  INITIAL_DRONES,
  INITIAL_HARVEST_SCHEDULE,
  INITIAL_PLOTS,
  INITIAL_ROBOTS,
  INITIAL_TRACEABILITY_LOTS,
  INITIAL_WEATHER_STATIONS,
} from '../simulation/farmDataset';
import { stepFarmSimulation } from '../simulation/simulationEngine';
import {
  AutonomousDrone,
  AutonomousRobot,
  CameraPresetId,
  ChargingStation,
  CollectionHub,
  CottonBatchLot,
  CottonPlot,
  HarvestScheduleItem,
  IrrigationMode,
  SelectedEntity,
  SimulationParams,
  SystemAlert,
  TwinLayerId,
  WeatherStation,
} from '../types';

export interface CameraFocusRequest {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

interface EnvirobotState {
  initialized: boolean;
  elapsedSec: number;
  plots: CottonPlot[];
  robots: AutonomousRobot[];
  drones: AutonomousDrone[];
  weatherStations: WeatherStation[];
  chargingStation: ChargingStation;
  collectionHub: CollectionHub;
  alerts: SystemAlert[];
  harvestSchedule: HarvestScheduleItem[];
  traceabilityLots: CottonBatchLot[];
  simulationParams: SimulationParams;

  activeLayers: Record<TwinLayerId, boolean>;
  cameraPreset: CameraPresetId;
  cameraFocusRequest: CameraFocusRequest | null;
  selectedEntity: SelectedEntity | null;
  twinStageExpanded: boolean;

  initializeFromService: () => Promise<void>;
  tickSimulation: (dtSec: number) => void;
  selectEntity: (entity: SelectedEntity | null, focusCamera?: boolean) => void;
  setCameraPreset: (presetId: CameraPresetId) => void;
  focusCoordinates: (target: [number, number, number], offset?: [number, number, number]) => void;
  toggleLayer: (layerId: TwinLayerId) => void;
  setTwinStageExpanded: (expanded: boolean) => void;

  setPlotIrrigation: (plotId: string, mode: IrrigationMode) => void;
  commandRobot: (robotId: string, action: 'deploy' | 'charge' | 'pause') => void;
  commandDrone: (droneId: string, action: 'launch' | 'dock') => void;
  acknowledgeAlert: (alertId: string) => void;
  updateSimulationParams: (partial: Partial<SimulationParams>) => void;
  resetSimulation: () => void;
}

const DEFAULT_LAYERS: Record<TwinLayerId, boolean> = {
  hudMarkers: true,
  irrigation: true,
  moistureHeatmap: false,
  growthStages: true,
  droneScans: true,
  robotPaths: true,
};

export const useEnvirobotStore = create<EnvirobotState>((set, get) => ({
  initialized: false,
  elapsedSec: 0,
  plots: INITIAL_PLOTS,
  robots: INITIAL_ROBOTS,
  drones: INITIAL_DRONES,
  weatherStations: INITIAL_WEATHER_STATIONS,
  chargingStation: INITIAL_CHARGING_STATION,
  collectionHub: INITIAL_COLLECTION_HUB,
  alerts: INITIAL_ALERTS,
  harvestSchedule: INITIAL_HARVEST_SCHEDULE,
  traceabilityLots: INITIAL_TRACEABILITY_LOTS,
  simulationParams: DEFAULT_SIMULATION_PARAMS,

  activeLayers: DEFAULT_LAYERS,
  cameraPreset: 'overview',
  cameraFocusRequest: null,
  selectedEntity: { type: 'plot', id: 'plot-a1' },
  twinStageExpanded: false,

  initializeFromService: async () => {
    const snapshot = await farmService.fetchFarmSnapshot();
    set({
      initialized: true,
      plots: snapshot.plots,
      robots: snapshot.robots,
      drones: snapshot.drones,
      weatherStations: snapshot.weatherStations,
      chargingStation: snapshot.chargingStation,
      collectionHub: snapshot.collectionHub,
      alerts: snapshot.alerts,
      harvestSchedule: snapshot.harvestSchedule,
      traceabilityLots: snapshot.traceabilityLots,
    });
  },

  tickSimulation: (dtSec) => {
    const state = get();
    if (state.simulationParams.timeScale === 0) return;

    const nextElapsed = state.elapsedSec + dtSec * state.simulationParams.timeScale;
    const stepped = stepFarmSimulation({
      elapsedSec: nextElapsed,
      dtSec,
      plots: state.plots,
      robots: state.robots,
      drones: state.drones,
      weatherStations: state.weatherStations,
      params: state.simulationParams,
    });

    set({
      elapsedSec: nextElapsed,
      plots: stepped.plots,
      robots: stepped.robots,
      drones: stepped.drones,
      weatherStations: stepped.weatherStations,
    });
  },

  selectEntity: (entity, focusCamera = true) => {
    set({ selectedEntity: entity });
    if (!entity || !focusCamera) return;

    const state = get();
    let target: [number, number, number] | null = null;
    let offset: [number, number, number] = [11, 9, 12];

    if (entity.type === 'plot') {
      const plot = state.plots.find((p) => p.id === entity.id);
      if (plot) {
        target = [plot.position[0], 0.5, plot.position[2]];
        offset = [12, 10, 13];
      }
    } else if (entity.type === 'robot') {
      const robot = state.robots.find((r) => r.id === entity.id);
      if (robot) {
        target = [robot.position[0], 0.8, robot.position[2]];
        offset = [8, 6, 9];
      }
    } else if (entity.type === 'drone') {
      const drone = state.drones.find((d) => d.id === entity.id);
      if (drone) {
        target = [drone.position[0], Math.max(2, drone.position[1] - 2), drone.position[2]];
        offset = [10, 7, 11];
      }
    } else if (entity.type === 'weather_station') {
      const ws = state.weatherStations.find((w) => w.id === entity.id);
      if (ws) {
        target = [ws.position[0], 1.5, ws.position[2]];
        offset = [8, 6, 9];
      }
    } else if (entity.type === 'charging_station') {
      target = [state.chargingStation.position[0], 1.2, state.chargingStation.position[2]];
      offset = [10, 7, 10];
    } else if (entity.type === 'collection_hub') {
      target = [state.collectionHub.position[0], 1.5, state.collectionHub.position[2]];
      offset = [10, 8, 12];
    }

    if (target) {
      get().focusCoordinates(target, offset);
    }
  },

  setCameraPreset: (presetId) => {
    const preset = CAMERA_PRESETS[presetId];
    set({
      cameraPreset: presetId,
      cameraFocusRequest: {
        position: preset.position,
        target: preset.target,
        nonce: Date.now() + Math.random(),
      },
    });
  },

  focusCoordinates: (target, offset = [11, 9, 12]) => {
    set({
      cameraFocusRequest: {
        position: [target[0] + offset[0], target[1] + offset[1], target[2] + offset[2]],
        target,
        nonce: Date.now() + Math.random(),
      },
    });
  },

  toggleLayer: (layerId) =>
    set((state) => ({
      activeLayers: {
        ...state.activeLayers,
        [layerId]: !state.activeLayers[layerId],
      },
    })),

  setTwinStageExpanded: (expanded) => set({ twinStageExpanded: expanded }),

  setPlotIrrigation: (plotId, mode) => {
    void farmService.setPlotIrrigationMode(plotId, mode);
    set((state) => ({
      plots: state.plots.map((p) => (p.id === plotId ? { ...p, irrigationMode: mode } : p)),
    }));
  },

  commandRobot: (robotId, action) => {
    void farmService.dispatchRobotAction(robotId, action);
    set((state) => ({
      robots: state.robots.map((r) => {
        if (r.id !== robotId) return r;
        if (action === 'charge') return { ...r, state: 'charging', speedMs: 0 };
        if (action === 'pause') return { ...r, state: 'idle', speedMs: 0 };
        return {
          ...r,
          state: r.role === 'weeder' ? 'patrolling' : 'active',
          speedMs: r.role === 'weeder' ? 1.45 : 1.15,
        };
      }),
    }));
  },

  commandDrone: (droneId, action) => {
    void farmService.dispatchDroneAction(droneId, action);
    set((state) => ({
      drones: state.drones.map((d) => {
        if (d.id !== droneId) return d;
        if (action === 'dock') return { ...d, state: 'docked', speedMs: 0, altitudeM: 1.4 };
        const fallbackPlot = state.plots[0];
        const orbitCenter: [number, number, number] = fallbackPlot
          ? [fallbackPlot.position[0], 9.8, fallbackPlot.position[2]]
          : [0, 9.8, 0];
        return {
          ...d,
          state: 'scanning',
          speedMs: 3.6,
          altitudeM: 9.8,
          orbitCenter,
          orbitRadius: d.orbitRadius > 0 ? d.orbitRadius : 6.8,
          assignedPlotId: d.assignedPlotId ?? fallbackPlot?.id ?? null,
        };
      }),
    }));
  },

  acknowledgeAlert: (alertId) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)),
    })),

  updateSimulationParams: (partial) =>
    set((state) => ({
      simulationParams: { ...state.simulationParams, ...partial },
    })),

  resetSimulation: () =>
    set({
      elapsedSec: 0,
      plots: INITIAL_PLOTS,
      robots: INITIAL_ROBOTS,
      drones: INITIAL_DRONES,
      weatherStations: INITIAL_WEATHER_STATIONS,
      simulationParams: DEFAULT_SIMULATION_PARAMS,
    }),
}));
