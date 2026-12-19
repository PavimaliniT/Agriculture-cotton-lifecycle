import { create } from 'zustand';
import {
  BOLL_PROCESS_STAGES,
  CAMERA_PRESETS,
  FARM_NAVIGATION_AREAS,
} from '../config/sceneConfig';
import { farmService } from '../services/farmService';
import {
  DEFAULT_SIMULATION_PARAMS,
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
import {
  clampRobotPositionWithObstacles,
  stepFarmSimulation,
} from '../simulation/simulationEngine';
import {
  AutonomousDrone,
  AutonomousRobot,
  CameraPresetId,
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
  ProcessingStationId,
  ProcessWalkthroughState,
  SatelliteIndicator,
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

export interface CameraZoomRequest {
  factor: number; // < 1 zooms in, > 1 zooms out
  nonce: number;
}

export interface SystemToast {
  id: string;
  title: string;
  detail?: string;
  tone: 'success' | 'info';
}

interface EnvirobotState {
  initialized: boolean;
  elapsedSec: number;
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
  simulationParams: SimulationParams;

  activeLayers: Record<TwinLayerId, boolean>;
  cameraPreset: CameraPresetId;
  cameraFocusRequest: CameraFocusRequest | null;
  cameraZoomRequest: CameraZoomRequest | null;
  cameraAutoFollow: boolean;
  selectedEntity: SelectedEntity | null;
  selectedPlantId: string | null;
  selectedBollId: string | null;
  activeRobotId: string;
  inspectorPanelOpen: boolean;
  twinStageExpanded: boolean;
  showFpsHud: boolean;
  fpsStats: { fps: number; frameMs: number; drawCalls: number; triangles: number };
  notifications: SystemToast[];

  initializeFromService: () => Promise<void>;
  tickSimulation: (dtSec: number) => void;
  selectEntity: (entity: SelectedEntity | null, focusCamera?: boolean) => void;
  selectPlant: (plantId: string, focusCamera?: boolean) => void;
  selectBoll: (bollId: string | null) => void;
  setCameraPreset: (presetId: CameraPresetId) => void;
  navigateToFarmArea: (areaId: string) => void;
  zoomCamera: (factor: number) => void;
  focusCoordinates: (target: [number, number, number], offset?: [number, number, number]) => void;
  toggleLayer: (layerId: TwinLayerId) => void;
  setLayer: (layerId: TwinLayerId, value: boolean) => void;
  setTwinStageExpanded: (expanded: boolean) => void;
  setCameraAutoFollow: (enabled: boolean) => void;
  setInspectorPanelOpen: (open: boolean) => void;
  toggleInspectorPanel: () => void;
  toggleFpsHud: () => void;
  setFpsStats: (stats: { fps: number; frameMs: number; drawCalls: number; triangles: number }) => void;
  setActiveRobotId: (robotId: string) => void;
  setTargetPlant: (plantId: string) => void;
  moveRobotManual: (direction: 'forward' | 'backward' | 'left' | 'right') => void;
  moveRobotToPlant: (plantId: string) => void;
  moveRobotToPoint: (target: [number, number, number], label?: string) => void;
  sendRobotToChargingStation: (robotId: string) => void;
  stopRobotManual: () => void;
  adjustRobotArm: (delta: number) => void;
  startPlantScanning: (plantId?: string) => void;
  pickSelectedBoll: () => void;
  pauseRobotPicking: () => void;
  resumeRobotPicking: () => void;
  stopRobotPicking: () => void;
  resetRobotPicking: () => void;
  manualPickBoll: () => void;
  manualReleaseBoll: () => void;

  playProcess: () => void;
  pauseProcess: () => void;
  resumeProcess: () => void;
  nextProcessStep: () => void;
  prevProcessStep: () => void;
  skipProcessStep: () => void;
  restartProcess: () => void;
  exitWalkthrough: () => void;
  setProcessStage: (stageIndex: number) => void;
  setProcessSpeed: (speedMultiplier: number) => void;
  setWalkthroughFollowCamera: (follow: boolean) => void;

  pushNotification: (title: string, detail?: string, tone?: 'success' | 'info') => void;
  dismissNotification: (id: string) => void;

  setPlotIrrigation: (plotId: string, mode: IrrigationMode) => void;
  commandRobot: (robotId: string, action: 'deploy' | 'charge' | 'pause' | 'offload') => void;
  assignRobotTask: (robotId: string, plotId: string) => void;
  triggerPlotHarvest: (plotId: string) => void;
  launchDroneMission: (droneId: string, plotId: string) => void;
  commandDrone: (droneId: string, action: 'launch' | 'dock') => void;
  acknowledgeAlert: (alertId: string) => void;
  toggleHarvesting: () => void;
  toggleSorting: () => void;
  startRobotDemoHarvest: (robotId: string) => void;
  pauseRobotDemoHarvest: (robotId: string) => void;
  resumeRobotDemoHarvest: (robotId: string) => void;
  stopRobotDemoHarvest: (robotId: string) => void;
  transferRobotHopperToConveyor: (robotId?: string) => void;
  loadDemoConveyorInput: () => void;
  startFactoryProcessing: () => void;
  pauseFactoryProcessing: () => void;
  resumeFactoryProcessing: () => void;
  stopFactoryProcessing: () => void;
  resetFactoryProcessing: () => void;
  nextFactoryStage: () => void;
  prevFactoryStage: () => void;
  setFactoryStage: (stageIndex: number) => void;
  startSelectedMachine: (stationId: ProcessingStationId) => void;
  stopSelectedMachine: (stationId: ProcessingStationId) => void;
  selectProcessingStation: (stationId: ProcessingStationId, focusCamera?: boolean) => void;
  collectAndCompostHealthyResidue: () => void;
  segregateDiseasedResidue: () => void;
  updateSimulationParams: (partial: Partial<SimulationParams>) => void;
  resetSimulation: () => void;
}

const DEFAULT_LAYERS: Record<TwinLayerId, boolean> = {
  plotBoundaries: true,
  soilSensors: true,
  irrigation: true,
  maturityOverlay: false,
  robotPaths: true,
  droneScans: true,
  collectionPoints: true,
  vegetationNdvi: false,
  stressOverlay: false,
  moistureHeatmap: false,
  growthStages: true,
  hudMarkers: false,
};

export const useEnvirobotStore = create<EnvirobotState>((set, get) => ({
  initialized: false,
  elapsedSec: 0,
  plots: INITIAL_PLOTS,
  plants: INITIAL_PLANTS,
  robots: INITIAL_ROBOTS,
  drones: INITIAL_DRONES,
  weatherStations: INITIAL_WEATHER_STATIONS,
  chargingStation: INITIAL_CHARGING_STATION,
  collectionHub: INITIAL_COLLECTION_HUB,
  alerts: INITIAL_ALERTS,
  harvestSchedule: INITIAL_HARVEST_SCHEDULE,
  traceabilityLots: INITIAL_TRACEABILITY_LOTS,
  satelliteIndicator: INITIAL_SATELLITE_INDICATOR,
  droneReports: INITIAL_DRONE_REPORTS,
  iotHistory: INITIAL_IOT_HISTORY,
  iotSensors: INITIAL_IOT_SENSORS,
  operationalEvents: INITIAL_OPERATIONAL_EVENTS,
  processing: INITIAL_PROCESSING_STATE,
  processWalkthrough: INITIAL_PROCESS_WALKTHROUGH,
  simulationParams: DEFAULT_SIMULATION_PARAMS,

  activeLayers: DEFAULT_LAYERS,
  cameraPreset: 'isometric',
  cameraFocusRequest: null,
  cameraZoomRequest: null,
  cameraAutoFollow: false,
  selectedEntity: { type: 'plot', id: 'plot-a1' },
  selectedPlantId: 'plot-a1-r0-c2',
  selectedBollId: 'A1-R1C3-B01',
  activeRobotId: 'rob-01',
  inspectorPanelOpen: true,
  twinStageExpanded: false,
  showFpsHud: false,
  fpsStats: { fps: 60, frameMs: 16.6, drawCalls: 0, triangles: 0 },
  notifications: [],

  initializeFromService: async () => {
    const snapshot = await farmService.fetchFarmSnapshot();
    set({
      initialized: true,
      plots: snapshot.plots,
      plants: snapshot.plants,
      robots: snapshot.robots,
      drones: snapshot.drones,
      weatherStations: snapshot.weatherStations,
      chargingStation: snapshot.chargingStation,
      collectionHub: snapshot.collectionHub,
      alerts: snapshot.alerts,
      harvestSchedule: snapshot.harvestSchedule,
      traceabilityLots: snapshot.traceabilityLots,
      satelliteIndicator: snapshot.satelliteIndicator,
      droneReports: snapshot.droneReports,
      iotHistory: snapshot.iotHistory,
      iotSensors: snapshot.iotSensors,
      operationalEvents: snapshot.operationalEvents,
      processing: snapshot.processing,
      processWalkthrough: snapshot.processWalkthrough,
    });
  },

  tickSimulation: (dtSec) => {
    const state = get();
    if (state.simulationParams.timeScale === 0) return;

    const prevElapsedSec = state.elapsedSec;
    const nextElapsed = prevElapsedSec + dtSec * state.simulationParams.timeScale;
    const stepped = stepFarmSimulation({
      elapsedSec: nextElapsed,
      prevElapsedSec,
      dtSec,
      plots: state.plots,
      plants: state.plants,
      robots: state.robots,
      drones: state.drones,
      weatherStations: state.weatherStations,
      collectionHub: state.collectionHub,
      harvestSchedule: state.harvestSchedule,
      traceabilityLots: state.traceabilityLots,
      droneReports: state.droneReports,
      iotHistory: state.iotHistory,
      operationalEvents: state.operationalEvents,
      processing: state.processing,
      processWalkthrough: state.processWalkthrough,
      activeRobotId: state.activeRobotId,
      params: state.simulationParams,
    });

    const syncedSensors = state.iotSensors.map((sensor) => {
      if (sensor.kind === 'soil_moisture' && sensor.plotId) {
        const pl = stepped.plots.find((p) => p.id === sensor.plotId);
        if (pl) {
          return {
            ...sensor,
            primaryReading: `${pl.soil.moisturePct}% VWC`,
            secondaryReading: `Soil ${pl.soil.temperatureC}°C · pH ${pl.soil.ph}`,
            status: pl.soil.moisturePct < 36 ? ('warning' as const) : ('online' as const),
          };
        }
      }
      if (sensor.kind === 'temp_humidity') {
        const ws = stepped.weatherStations[0];
        if (ws) {
          return {
            ...sensor,
            primaryReading: `${ws.airTempC}°C · ${ws.humidityPct}% RH`,
            secondaryReading: `VPD ${ws.vpdKpa} kPa`,
          };
        }
      }
      return sensor;
    });

    set({
      elapsedSec: nextElapsed,
      plots: stepped.plots,
      plants: stepped.plants,
      robots: stepped.robots,
      drones: stepped.drones,
      weatherStations: stepped.weatherStations,
      collectionHub: stepped.collectionHub,
      harvestSchedule: stepped.harvestSchedule,
      traceabilityLots: stepped.traceabilityLots,
      droneReports: stepped.droneReports,
      iotHistory: stepped.iotHistory,
      iotSensors: syncedSensors,
      operationalEvents: stepped.operationalEvents,
      processing: stepped.processing,
      processWalkthrough: stepped.processWalkthrough,
    });
  },

  selectEntity: (entity, focusCamera = false) => {
    set({ selectedEntity: entity });
    if (entity?.type === 'plant') {
      const state = get();
      set({
        selectedPlantId: entity.id,
        robots: state.robots.map((r) =>
          r.id === state.activeRobotId ? { ...r, targetPlantId: entity.id } : r
        ),
      });
    } else if (entity?.type === 'plot') {
      const firstPlant = get().plants.find((pl) => pl.plotId === entity.id);
      if (firstPlant) set({ selectedPlantId: firstPlant.id });
    } else if (entity?.type === 'robot') {
      set({ activeRobotId: entity.id });
    } else if (entity?.type === 'processing_station') {
      const stIdx = get().processing.stations.findIndex((item) => item.id === entity.id);
      set((s) => ({
        processing: {
          ...s.processing,
          selectedStationId: entity.id as ProcessingStationId,
          activeStageIndex: stIdx >= 0 ? stIdx : s.processing.activeStageIndex,
        },
      }));
    }

    const shouldFocus = focusCamera || get().cameraAutoFollow;
    if (!entity || !shouldFocus) return;

    const state = get();
    let target: [number, number, number] | null = null;
    let offset: [number, number, number] = [11, 9, 12];

    if (entity.type === 'plot') {
      const plot = state.plots.find((p) => p.id === entity.id);
      if (plot) {
        const firstPlant = state.plants.find((pl) => pl.plotId === plot.id);
        if (firstPlant) set({ selectedPlantId: firstPlant.id });
        target = [plot.position[0], 0.5, plot.position[2]];
        offset = [12, 10, 13];
      }
    } else if (entity.type === 'plant') {
      const plant = state.plants.find((pl) => pl.id === entity.id);
      const plot = plant ? state.plots.find((p) => p.id === plant.plotId) : undefined;
      if (plant && plot) {
        set({ selectedPlantId: plant.id });
        target = [
          plot.position[0] + plant.position[0],
          0.65,
          plot.position[2] + plant.position[2],
        ];
        offset = [4.5, 3.8, 5.0];
      }
    } else if (entity.type === 'iot_sensor') {
      const sensor = state.iotSensors.find((s) => s.id === entity.id);
      if (sensor) {
        target = [sensor.position[0], 0.8, sensor.position[2]];
        offset = [6.5, 5.2, 7.2];
      }
    } else if (entity.type === 'irrigation_system') {
      target = [-20, 1.0, 9];
      offset = [11, 8, 12];
    } else if (entity.type === 'processing_station') {
      const st = state.processing.stations.find((item) => item.id === entity.id);
      if (st) {
        const idx = state.processing.stations.findIndex((item) => item.id === entity.id);
        set((s) => ({
          processing: {
            ...s.processing,
            selectedStationId: st.id,
            activeStageIndex: idx >= 0 ? idx : s.processing.activeStageIndex,
          },
        }));
        target = [st.position[0], 1.35, st.position[2]];
        offset = [7.2, 4.8, 6.2];
      }
    } else if (entity.type === 'compost_unit') {
      target = [23, 1.0, 21.5];
      offset = [9, 7, 10];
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

  selectPlant: (plantId, focusCamera = false) => {
    const plant = get().plants.find((pl) => pl.id === plantId);
    const firstEligible =
      plant?.bolls.find((b) => b.eligible)?.id ?? plant?.bolls[0]?.id ?? null;
    set({ selectedBollId: firstEligible });
    get().selectEntity({ type: 'plant', id: plantId }, focusCamera);
  },

  selectBoll: (bollId) => {
    const state = get();
    set({
      selectedBollId: bollId,
      robots: state.robots.map((r) =>
        r.id === state.activeRobotId ? { ...r, targetBollId: bollId } : r
      ),
    });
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

  navigateToFarmArea: (areaId) => {
    const area = FARM_NAVIGATION_AREAS.find((a) => a.id === areaId);
    if (!area) return;
    set({
      cameraFocusRequest: {
        position: area.position,
        target: area.target,
        nonce: Date.now() + Math.random(),
      },
    });
    get().pushNotification(`Navigated to ${area.shortLabel}`, area.description, 'info');
  },

  toggleFpsHud: () => set((s) => ({ showFpsHud: !s.showFpsHud })),
  setFpsStats: (fpsStats) => set({ fpsStats }),

  zoomCamera: (factor) =>
    set({
      cameraZoomRequest: {
        factor,
        nonce: Date.now() + Math.random(),
      },
    }),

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

  setLayer: (layerId, value) =>
    set((state) => ({
      activeLayers: {
        ...state.activeLayers,
        [layerId]: value,
      },
    })),

  setTwinStageExpanded: (expanded) => set({ twinStageExpanded: expanded }),

  setCameraAutoFollow: (enabled) => set({ cameraAutoFollow: enabled }),
  setInspectorPanelOpen: (open) => set({ inspectorPanelOpen: open }),
  toggleInspectorPanel: () => set((s) => ({ inspectorPanelOpen: !s.inspectorPanelOpen })),
  setActiveRobotId: (robotId) => set({ activeRobotId: robotId }),

  setTargetPlant: (plantId) => {
    const plant = get().plants.find((p) => p.id === plantId);
    if (!plant) return;
    set((state) => ({
      selectedPlantId: plantId,
      selectedEntity: { type: 'plant', id: plantId },
      robots: state.robots.map((r) =>
        r.id === state.activeRobotId ? { ...r, targetPlantId: plantId } : r
      ),
      processWalkthrough: {
        ...state.processWalkthrough,
        targetBollLabel: `BOLL-${plant.plotId.slice(-2).toUpperCase()}-R${plant.row + 1}C${plant.col + 1}`,
        targetBollConfidencePct: plant.cvConfidencePct,
      },
    }));
  },

  moveRobotManual: (direction) => {
    const state = get();
    const robot = state.robots.find((r) => r.id === state.activeRobotId);
    if (!robot) return;

    const moveStep = 0.75;
    const turnStep = 0.28;
    let nextX = robot.position[0];
    let nextZ = robot.position[2];
    let nextHeading = robot.headingRad;
    let statusLabel = 'Manual Drive';

    if (direction === 'left') {
      nextHeading += turnStep;
      statusLabel = 'Rotating Left';
    } else if (direction === 'right') {
      nextHeading -= turnStep;
      statusLabel = 'Rotating Right';
    } else if (direction === 'forward') {
      nextX += Math.sin(robot.headingRad) * moveStep;
      nextZ += Math.cos(robot.headingRad) * moveStep;
      statusLabel = 'Moving Forward';
    } else if (direction === 'backward') {
      nextX -= Math.sin(robot.headingRad) * moveStep;
      nextZ -= Math.cos(robot.headingRad) * moveStep;
      statusLabel = 'Moving Backward';
    }

    const checked = clampRobotPositionWithObstacles(
      nextX,
      nextZ,
      robot.position[0],
      robot.position[2],
      state.robots,
      robot.id
    );
    if (checked.blocked) {
      statusLabel = 'Obstacle / Boundary Guard';
    }

    set((s) => ({
      robots: s.robots.map((r) =>
        r.id === robot.id
          ? {
              ...r,
              position: [checked.x, 0, checked.z],
              headingRad: nextHeading,
              speedMs: direction === 'left' || direction === 'right' ? 0.4 : 1.5,
              state: 'active',
              manualOverrideActive: true,
              moveTarget: null,
              pickingSequenceActive: false,
              movementStatus: statusLabel,
            }
          : r
      ),
    }));
  },

  moveRobotToPlant: (plantId) => {
    const state = get();
    const plant = state.plants.find((pl) => pl.id === plantId);
    const plot = plant ? state.plots.find((p) => p.id === plant.plotId) : undefined;
    if (!plant || !plot) return;
    const dest: [number, number, number] = [
      plot.position[0] + plant.position[0] + 0.58,
      0,
      plot.position[2] + plant.position[2],
    ];
    set((s) => ({
      selectedPlantId: plantId,
      robots: s.robots.map((r) =>
        r.id === s.activeRobotId
          ? {
              ...r,
              targetPlantId: plantId,
              manualOverrideActive: false,
              pickingSequenceActive: false,
              moveTarget: dest,
              state: 'navigating',
              speedMs: 2.2,
              movementStatus: `Navigating to ${plant.plotId.toUpperCase()} Plant`,
            }
          : r
      ),
    }));
    get().pushNotification('Robot Dispatched', `Driving rover to ${plant.plotId.toUpperCase()} R${plant.row + 1}C${plant.col + 1}`, 'info');
  },

  moveRobotToPoint: (target, label = 'Navigating to Zone') => {
    set((s) => ({
      robots: s.robots.map((r) =>
        r.id === s.activeRobotId
          ? {
              ...r,
              manualOverrideActive: false,
              pickingSequenceActive: false,
              moveTarget: target,
              state: 'navigating',
              speedMs: 2.2,
              movementStatus: label,
            }
          : r
      ),
    }));
  },

  sendRobotToChargingStation: (robotId) => {
    set((s) => ({
      robots: s.robots.map((r) =>
        r.id === robotId
          ? {
              ...r,
              manualOverrideActive: false,
              pickingSequenceActive: false,
              moveTarget: [-21.5, 0, -11],
              state: 'returning_to_charge',
              speedMs: 2.6,
              currentTaskLabel: 'Returning to Solar Charging Station',
              movementStatus: 'Driving to Charger',
            }
          : r
      ),
    }));
    get().pushNotification('Returning to Charger', 'Rover driving smoothly to Solar Charging Bay', 'info');
  },

  stopRobotManual: () => {
    set((s) => ({
      processing: { ...s.processing, harvestingActive: false },
      processWalkthrough: { ...s.processWalkthrough, isPlaying: false, isPaused: true },
      robots: s.robots.map((r) =>
        r.id === s.activeRobotId
          ? {
              ...r,
              speedMs: 0,
              state: 'idle',
              armPhase: 'idle',
              manualOverrideActive: false,
              moveTarget: null,
              pickingSequenceActive: false,
              pickingSequencePaused: false,
              pickingStepProgress: 0,
              movementStatus: 'Emergency Stopped',
            }
          : r
      ),
    }));
    get().pushNotification('Emergency Stop', 'Robot movement & picking sequence halted', 'info');
  },

  startPlantScanning: (plantId) => {
    const state = get();
    const targetId = plantId ?? state.selectedPlantId;
    const plant = state.plants.find((pl) => pl.id === targetId);
    if (!plant) return;
    const bestBoll = plant.bolls.find((b) => b.eligible) ?? plant.bolls[0] ?? null;
    set((s) => ({
      selectedPlantId: plant.id,
      selectedBollId: bestBoll?.id ?? null,
      plants: s.plants.map((pl) =>
        pl.id === plant.id ? { ...pl, lastScannedAt: new Date().toTimeString().slice(0, 8) } : pl
      ),
      robots: s.robots.map((r) =>
        r.id === s.activeRobotId
          ? {
              ...r,
              state: 'scanning_plant',
              targetPlantId: plant.id,
              targetBollId: bestBoll?.id ?? null,
              armPhase: 'scanning',
              manualOverrideActive: false,
              movementStatus: `Scanned ${plant.bolls.length} Bolls · ${plant.openBolls} Mature`,
            }
          : r
      ),
    }));
    get().pushNotification(
      'AI Canopy Scan Complete',
      `Detected ${plant.bolls.length} bolls on ${plant.id.slice(-5).toUpperCase()}; best target: ${bestBoll?.id ?? 'None'}`,
      'success'
    );
  },

  pickSelectedBoll: () => {
    const state = get();
    const plant = state.plants.find((pl) => pl.id === state.selectedPlantId);
    if (!plant) {
      get().pushNotification('No Plant Selected', 'Select a cotton plant first', 'info');
      return;
    }
    const boll =
      plant.bolls.find((b) => b.id === state.selectedBollId) ??
      plant.bolls.find((b) => b.eligible);
    if (!boll) {
      get().pushNotification('No Boll Available', 'Selected plant has no inspectable bolls', 'info');
      return;
    }
    if (!boll.eligible) {
      get().pushNotification(`Boll Rejected (${boll.id})`, boll.reason, 'info');
      return;
    }
    set((s) => ({
      selectedBollId: boll.id,
      robots: s.robots.map((r) =>
        r.id === s.activeRobotId
          ? {
              ...r,
              targetPlantId: plant.id,
              targetBollId: boll.id,
              manualOverrideActive: false,
              pickingSequenceActive: true,
              pickingSequencePaused: false,
              pickingStepProgress: 0,
              state: 'navigating',
              movementStatus: `Initiating Selective Pick (${boll.id})`,
            }
          : r
      ),
    }));
    get().pushNotification('Selective Picking Sequence Started', `Approaching ${boll.id} for 7-step arm harvest`, 'success');
  },

  pauseRobotPicking: () =>
    set((s) => ({
      robots: s.robots.map((r) =>
        r.id === s.activeRobotId
          ? { ...r, pickingSequencePaused: true, speedMs: 0, movementStatus: 'Picking Sequence Paused' }
          : r
      ),
    })),

  resumeRobotPicking: () =>
    set((s) => ({
      robots: s.robots.map((r) =>
        r.id === s.activeRobotId
          ? { ...r, pickingSequencePaused: false, movementStatus: 'Resuming Picking Sequence' }
          : r
      ),
    })),

  stopRobotPicking: () =>
    set((s) => ({
      robots: s.robots.map((r) =>
        r.id === s.activeRobotId
          ? {
              ...r,
              pickingSequenceActive: false,
              pickingSequencePaused: false,
              pickingStepProgress: 0,
              armPhase: 'idle',
              armYawRad: 0,
              armExtensionPct: 0,
              armHeight: 0.5,
              gripperOpenPct: 0.5,
              state: 'idle',
              speedMs: 0,
              movementStatus: 'Picking Sequence Stopped',
            }
          : r
      ),
    })),

  resetRobotPicking: () => {
    set((s) => ({
      robots: s.robots.map((r) => {
        const init = INITIAL_ROBOTS.find((ir) => ir.id === r.id);
        return r.id === s.activeRobotId && init
          ? { ...init, targetPlantId: s.selectedPlantId }
          : r;
      }),
    }));
    get().pushNotification('Rover Reset', 'Restored active rover to starting pose', 'info');
  },

  adjustRobotArm: (delta) => {
    set((s) => ({
      robots: s.robots.map((r) =>
        r.id === s.activeRobotId
          ? {
              ...r,
              armHeight: Number(Math.min(1, Math.max(0, r.armHeight + delta)).toFixed(2)),
              movementStatus: delta > 0 ? 'Arm Raised' : 'Arm Lowered',
            }
          : r
      ),
    }));
  },

  manualPickBoll: () => {
    const state = get();
    const robot = state.robots.find((r) => r.id === state.activeRobotId);
    if (!robot) return;
    if (robot.gripperHoldingBoll) {
      get().pushNotification('Gripper Full', 'Release the gripped cotton boll into the container first', 'info');
      return;
    }

    // Find nearest plant with openBolls within 3.2m (preferring selected targetPlantId)
    let chosenPlant: CottonPlantRecord | null = null;
    let bestDist = Infinity;

    for (const pl of state.plants) {
      if (pl.openBolls <= 0) continue;
      const plot = state.plots.find((p) => p.id === pl.plotId);
      if (!plot) continue;
      const wx = plot.position[0] + pl.position[0];
      const wz = plot.position[2] + pl.position[2];
      const d = Math.hypot(wx - robot.position[0], wz - robot.position[2]);
      const effectiveD = pl.id === robot.targetPlantId ? d * 0.75 : d;
      if (d <= 3.5 && effectiveD < bestDist) {
        bestDist = effectiveD;
        chosenPlant = pl;
      }
    }

    if (!chosenPlant) {
      get().pushNotification(
        'No Mature Boll in Reach',
        'Move the robot within 3.5m of a mature cotton plant with open bolls',
        'info'
      );
      return;
    }

    const pickedBoll =
      chosenPlant.bolls.find((b) => b.id === state.selectedBollId && b.eligible) ??
      chosenPlant.bolls.find((b) => b.eligible);

    set((s) => ({
      selectedPlantId: chosenPlant!.id,
      selectedBollId: pickedBoll?.id ?? s.selectedBollId,
      plants: s.plants.map((pl) =>
        pl.id === chosenPlant!.id
          ? {
              ...pl,
              openBolls: Math.max(0, pl.openBolls - 1),
              pickedBolls: pl.pickedBolls + 1,
              driedBolls: pl.driedBolls + 1,
              bolls: pickedBoll
                ? pl.bolls.map((b) =>
                    b.id === pickedBoll.id
                      ? {
                          ...b,
                          category: 'empty_harvested' as const,
                          eligible: false,
                          estimatedQuality: 'Harvested' as const,
                          reason: 'Harvested by manual pick — empty carpel shell scar remaining.',
                        }
                      : b
                  )
                : pl.bolls,
            }
          : pl
      ),
      robots: s.robots.map((r) =>
        r.id === robot.id
          ? {
              ...r,
              armHeight: 0.3,
              armExtensionPct: 0.85,
              gripperOpenPct: 0.08,
              armPhase: 'gripping',
              gripperHoldingBoll: true,
              targetPlantId: chosenPlant!.id,
              targetBollId: pickedBoll?.id ?? null,
              movementStatus: `Gripped ${pickedBoll?.id ?? chosenPlant!.id.slice(-5)}`,
            }
          : r
      ),
    }));
    get().pushNotification(
      'Mature Boll Picked',
      `Gripped 1 open boll (immature bolls left untouched); click Release to store`,
      'success'
    );
  },

  manualReleaseBoll: () => {
    const state = get();
    const robot = state.robots.find((r) => r.id === state.activeRobotId);
    if (!robot || !robot.gripperHoldingBoll) {
      get().pushNotification('Gripper Empty', 'Pick a mature cotton boll before releasing into hopper', 'info');
      return;
    }

    const pickedKg = 4.2;
    const targetPlant = state.plants.find((p) => p.id === robot.targetPlantId);
    const targetPlotId = targetPlant?.plotId ?? robot.assignedPlotId;

    set((s) => ({
      robots: s.robots.map((r) =>
        r.id === robot.id
          ? {
              ...r,
              armHeight: 0.85,
              armPhase: 'idle',
              gripperHoldingBoll: false,
              payloadKg: Number(Math.min(r.payloadMaxKg, r.payloadKg + pickedKg).toFixed(1)),
              bollsPickedSession: r.bollsPickedSession + 1,
              movementStatus: 'Transferred to Hopper',
            }
          : r
      ),
      plots: s.plots.map((p) =>
        p.id === targetPlotId
          ? { ...p, harvestedKg: Number((p.harvestedKg + pickedKg).toFixed(1)) }
          : p
      ),
      processing: {
        ...s.processing,
        totalHarvestedKg: Number((s.processing.totalHarvestedKg + pickedKg).toFixed(1)),
      },
    }));
    get().pushNotification('Cotton Collected', '+4.2 kg transferred into collection hopper', 'success');
  },

  playProcess: () => {
    const state = get();
    const meta = BOLL_PROCESS_STAGES[state.processWalkthrough.stageIndex];
    set((s) => ({
      processWalkthrough: { ...s.processWalkthrough, isPlaying: true, isPaused: false, isActive: true },
    }));
    if (meta && state.processWalkthrough.followCamera !== false) {
      set({
        cameraFocusRequest: {
          position: meta.focusPosition,
          target: meta.focusTarget,
          nonce: Date.now() + Math.random(),
        },
      });
    }
  },

  pauseProcess: () =>
    set((s) => ({
      processWalkthrough: { ...s.processWalkthrough, isPaused: true },
    })),

  resumeProcess: () =>
    set((s) => ({
      processWalkthrough: { ...s.processWalkthrough, isPlaying: true, isPaused: false, isActive: true },
    })),

  nextProcessStep: () => {
    const state = get();
    const nextIdx = Math.min(BOLL_PROCESS_STAGES.length - 1, state.processWalkthrough.stageIndex + 1);
    const meta = BOLL_PROCESS_STAGES[nextIdx];
    set((s) => ({
      processWalkthrough: {
        ...s.processWalkthrough,
        stageIndex: nextIdx,
        stageProgressPct: 0,
        isActive: true,
        isPlaying: false,
        isPaused: false,
        subActionLabel: meta?.guideWhatHappens ?? `Step ${nextIdx + 1}/${BOLL_PROCESS_STAGES.length} Ready`,
      },
      cameraFocusRequest:
        meta && s.processWalkthrough.followCamera !== false
          ? { position: meta.focusPosition, target: meta.focusTarget, nonce: Date.now() + Math.random() }
          : s.cameraFocusRequest,
    }));
  },

  prevProcessStep: () => {
    const state = get();
    const prevIdx = Math.max(0, state.processWalkthrough.stageIndex - 1);
    const meta = BOLL_PROCESS_STAGES[prevIdx];
    set((s) => ({
      processWalkthrough: {
        ...s.processWalkthrough,
        stageIndex: prevIdx,
        stageProgressPct: 0,
        isActive: true,
        isPlaying: false,
        isPaused: false,
        subActionLabel: meta?.guideWhatHappens ?? `Step ${prevIdx + 1}/${BOLL_PROCESS_STAGES.length} Ready`,
      },
      cameraFocusRequest:
        meta && s.processWalkthrough.followCamera !== false
          ? { position: meta.focusPosition, target: meta.focusTarget, nonce: Date.now() + Math.random() }
          : s.cameraFocusRequest,
    }));
  },

  skipProcessStep: () => get().nextProcessStep(),

  restartProcess: () => {
    const meta = BOLL_PROCESS_STAGES[0];
    set({
      processWalkthrough: { ...INITIAL_PROCESS_WALKTHROUGH, isPlaying: false, isPaused: false, isActive: true },
      cameraFocusRequest: meta
        ? { position: meta.focusPosition, target: meta.focusTarget, nonce: Date.now() + Math.random() }
        : null,
    });
  },

  exitWalkthrough: () => {
    set((s) => ({
      processWalkthrough: { ...s.processWalkthrough, isPlaying: false, isPaused: false, isActive: false },
    }));
    get().setCameraPreset('isometric');
  },

  setProcessStage: (stageIndex) => {
    const clamped = Math.min(BOLL_PROCESS_STAGES.length - 1, Math.max(0, stageIndex));
    const meta = BOLL_PROCESS_STAGES[clamped];
    set((s) => ({
      processWalkthrough: {
        ...s.processWalkthrough,
        stageIndex: clamped,
        stageProgressPct: 0,
        isActive: true,
        isPlaying: false,
        isPaused: false,
        subActionLabel: meta?.guideWhatHappens ?? `Inspecting Step ${clamped + 1}`,
      },
      cameraFocusRequest:
        meta && s.processWalkthrough.followCamera !== false
          ? { position: meta.focusPosition, target: meta.focusTarget, nonce: Date.now() + Math.random() }
          : s.cameraFocusRequest,
    }));
  },

  setProcessSpeed: (speedMultiplier) =>
    set((s) => ({
      processWalkthrough: {
        ...s.processWalkthrough,
        speedMultiplier,
      },
    })),

  setWalkthroughFollowCamera: (follow) =>
    set((s) => ({
      processWalkthrough: { ...s.processWalkthrough, followCamera: follow },
    })),

  pushNotification: (title, detail, tone = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({
      notifications: [{ id, title, detail, tone }, ...state.notifications].slice(0, 3),
    }));
    setTimeout(() => {
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
      }));
    }, 3600);
  },

  dismissNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  setPlotIrrigation: (plotId, mode) => {
    void farmService.setPlotIrrigationMode(plotId, mode);
    set((state) => {
      const plot = state.plots.find((p) => p.id === plotId);
      const evt: OperationalEvent = {
        id: `evt-irr-${Date.now()}`,
        timestamp: new Date().toTimeString().slice(0, 8),
        category: 'iot',
        title: `Irrigation Set to ${mode.toUpperCase()} · Plot ${plot?.code ?? ''}`,
        detail: `Drip manifold updated via Digital Twin control loop.`,
        plotCode: plot?.code,
      };
      return {
        plots: state.plots.map((p) => (p.id === plotId ? { ...p, irrigationMode: mode } : p)),
        operationalEvents: [evt, ...state.operationalEvents].slice(0, 20),
      };
    });
    get().pushNotification('Irrigation Updated', `Drip manifold switched to ${mode.toUpperCase()}`, 'success');
  },

  commandRobot: (robotId, action) => {
    if (action !== 'offload') {
      void farmService.dispatchRobotAction(robotId, action);
    }
    set((state) => ({
      robots: state.robots.map((r) => {
        if (r.id !== robotId) return r;
        if (action === 'charge') {
          return {
            ...r,
            operatingMode: 'idle',
            demoPaused: false,
            manualOverrideActive: false,
            pickingSequenceActive: false,
            moveTarget: [-21.5, 0, -11],
            state: 'returning_to_charge',
            speedMs: 2.6,
            currentTaskLabel: 'Returning to Solar Bay',
            movementStatus: 'Driving to Charger',
          };
        }
        if (action === 'pause') {
          return {
            ...r,
            demoPaused: true,
            state: 'idle',
            speedMs: 0,
            manualOverrideActive: false,
            pickingSequencePaused: true,
            movementStatus: 'Paused by Operator',
            currentTaskLabel: 'Paused by Operator',
          };
        }
        if (action === 'offload') {
          return {
            ...r,
            manualOverrideActive: false,
            pickingSequenceActive: false,
            state: 'returning_to_hub',
            speedMs: 2.8,
            currentTaskLabel: 'Driving to Collection Hub → Conveyor Feeding Hopper',
            movementStatus: 'Transferring Cotton to Conveyor',
          };
        }
        // 'deploy' starts Demo Harvest for harvesters and Autonomous Patrol for weeders/sprayers
        if (r.role === 'harvester') {
          return {
            ...r,
            operatingMode: 'demo_harvest',
            demoPaused: false,
            manualOverrideActive: false,
            pickingSequencePaused: false,
            state: 'navigating',
            speedMs: 1.8,
            currentTaskLabel: `Demo Harvest Active · Plot ${r.assignedPlotId?.toUpperCase() ?? 'A1'}`,
            movementStatus: 'Demo Harvest Starting',
          };
        }
        return {
          ...r,
          operatingMode: 'demo_harvest',
          demoPaused: false,
          manualOverrideActive: false,
          state: 'patrolling',
          speedMs: r.role === 'weeder' ? 1.45 : 1.25,
          currentTaskLabel: `Autonomous Patrol Active · Plot ${r.assignedPlotId?.toUpperCase() ?? 'A1'}`,
          movementStatus: 'Autonomous Patrol Active',
        };
      }),
    }));
  },

  assignRobotTask: (robotId, plotId) => {
    void farmService.assignRobotToPlot(robotId, plotId);
    set((state) => {
      const targetPlot = state.plots.find((p) => p.id === plotId);
      if (!targetPlot) return state;
      const robot = state.robots.find((r) => r.id === robotId);
      const evt: OperationalEvent = {
        id: `evt-assign-${Date.now()}`,
        timestamp: new Date().toTimeString().slice(0, 8),
        category: 'robotics',
        title: `${robot?.callsign ?? robotId} Assigned to Plot ${targetPlot.code}`,
        detail: `Task planning dispatched autonomous navigation to ${targetPlot.name}.`,
        plotCode: targetPlot.code,
      };
      return {
        robots: state.robots.map((r) =>
          r.id === robotId
            ? {
                ...r,
                assignedPlotId: plotId,
                patrolCenter: targetPlot.position,
                waypointIndex: 0,
                taskProgressPct: 0,
                state: r.role === 'harvester' ? 'navigating' : 'patrolling',
                speedMs: r.role === 'weeder' ? 1.45 : 1.25,
                currentTaskLabel:
                  r.role === 'harvester'
                    ? `Selective Open-Boll Harvest · Plot ${targetPlot.code}`
                    : `Autonomous Field Mission · Plot ${targetPlot.code}`,
              }
            : r
        ),
        operationalEvents: [evt, ...state.operationalEvents].slice(0, 20),
      };
    });
    get().pushNotification('Robot Mission Dispatched', 'Autonomous rover navigating to target plot', 'success');
  },

  triggerPlotHarvest: (plotId) => {
    const state = get();
    const harvester =
      state.robots.find((r) => r.role === 'harvester' && r.assignedPlotId === plotId) ??
      state.robots.find((r) => r.role === 'harvester');
    if (harvester) {
      get().assignRobotTask(harvester.id, plotId);
      set((s) => ({
        harvestSchedule: s.harvestSchedule.map((h) =>
          h.plotId === plotId
            ? { ...h, status: 'in_progress', currentLifecycleStep: 'robot_navigation' }
            : h
        ),
      }));
      get().selectEntity({ type: 'robot', id: harvester.id });
    }
  },

  launchDroneMission: (droneId, plotId) => {
    void farmService.launchDroneMission(droneId, plotId);
    set((state) => {
      const targetPlot = state.plots.find((p) => p.id === plotId);
      const drone = state.drones.find((d) => d.id === droneId);
      if (!targetPlot || !drone) return state;

      const evt: OperationalEvent = {
        id: `evt-msn-${Date.now()}`,
        timestamp: new Date().toTimeString().slice(0, 8),
        category: 'drone',
        title: `${drone.callsign} Scan Launched · Plot ${targetPlot.code}`,
        detail: `Aerial ${drone.role} grid pass initiated over ${targetPlot.name}.`,
        plotCode: targetPlot.code,
      };

      return {
        drones: state.drones.map((d) =>
          d.id === droneId
            ? {
                ...d,
                state: 'scanning',
                assignedPlotId: plotId,
                altitudeM: 9.6,
                speedMs: 3.8,
                missionProgressPct: 5,
                orbitCenter: [targetPlot.position[0], 9.6, targetPlot.position[2]],
                orbitRadius: 5.5,
              }
            : d
        ),
        operationalEvents: [evt, ...state.operationalEvents].slice(0, 20),
      };
    });
    get().pushNotification('Drone Scan Launched', 'Aerial multispectral/thermal pass underway', 'info');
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
          orbitRadius: d.orbitRadius > 0 ? d.orbitRadius : 5.5,
          assignedPlotId: d.assignedPlotId ?? fallbackPlot?.id ?? null,
        };
      }),
    }));
  },

  acknowledgeAlert: (alertId) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)),
    })),

  toggleHarvesting: () => {
    const next = !get().processing.harvestingActive;
    set((state) => ({
      processing: { ...state.processing, harvestingActive: next },
      robots: state.robots.map((r) =>
        r.role === 'harvester'
          ? {
              ...r,
              operatingMode: next ? 'demo_harvest' : 'idle',
              demoPaused: !next,
              manualOverrideActive: false,
              pickingSequencePaused: !next,
              state: next ? 'navigating' : 'idle',
              speedMs: next ? 1.8 : 0,
              movementStatus: next ? 'Demo Harvest Active' : 'Harvesting Paused',
              currentTaskLabel: next
                ? `Selective Open-Boll Harvest · ${r.assignedPlotId?.toUpperCase() ?? 'Plot A1'}`
                : 'Harvesting Paused by Operator',
            }
          : r
      ),
    }));
    get().pushNotification(
      next ? 'Autonomous Harvesting Started' : 'Autonomous Harvesting Paused',
      next ? 'Harvester rovers moving through rows and picking open bolls' : 'Harvester rovers holding position',
      'info'
    );
  },

  startRobotDemoHarvest: (robotId) => {
    set((state) => ({
      robots: state.robots.map((r) =>
        r.id === robotId
          ? {
              ...r,
              operatingMode: 'demo_harvest',
              demoPaused: false,
              manualOverrideActive: false,
              pickingSequencePaused: false,
              state: 'navigating',
              speedMs: 1.8,
              currentTaskLabel: `Demo Harvest · Plot ${r.assignedPlotId?.toUpperCase() ?? 'A1'}`,
              movementStatus: 'Approaching Mature Plant',
            }
          : r
      ),
    }));
    get().pushNotification('Demo Harvest Started', 'Rover navigating crop rows to pick open bolls', 'success');
  },

  pauseRobotDemoHarvest: (robotId) => {
    set((state) => ({
      robots: state.robots.map((r) =>
        r.id === robotId
          ? {
              ...r,
              demoPaused: true,
              pickingSequencePaused: true,
              speedMs: 0,
              movementStatus: 'Demo Harvest Paused',
            }
          : r
      ),
    }));
  },

  resumeRobotDemoHarvest: (robotId) => {
    set((state) => ({
      robots: state.robots.map((r) =>
        r.id === robotId
          ? {
              ...r,
              operatingMode: 'demo_harvest',
              demoPaused: false,
              pickingSequencePaused: false,
              state: r.pickingSequenceActive ? r.state : 'navigating',
              movementStatus: 'Resuming Demo Harvest',
            }
          : r
      ),
    }));
  },

  stopRobotDemoHarvest: (robotId) => {
    set((state) => ({
      robots: state.robots.map((r) =>
        r.id === robotId
          ? {
              ...r,
              operatingMode: 'idle',
              demoPaused: false,
              manualOverrideActive: false,
              pickingSequenceActive: false,
              pickingSequencePaused: false,
              pickingStepProgress: 0,
              armPhase: 'idle',
              armYawRad: 0,
              armExtensionPct: 0,
              armHeight: 0.75,
              gripperOpenPct: 0.5,
              gripperHoldingBoll: false,
              state: 'idle',
              speedMs: 0,
              movementStatus: 'Stopped (Idle)',
              currentTaskLabel: 'Idle · Stopped by Operator',
            }
          : r
      ),
    }));
  },

  transferRobotHopperToConveyor: (robotId) => {
    const state = get();
    const sources = robotId
      ? state.robots.filter((r) => r.id === robotId && r.payloadKg > 0)
      : state.robots.filter((r) => r.role === 'harvester' && r.payloadKg > 0);
    const totalTransferKg = Number(sources.reduce((sum, r) => sum + r.payloadKg, 0).toFixed(1));
    if (totalTransferKg <= 0) {
      get().pushNotification(
        'No Harvested Cotton in Hopper',
        'Pick cotton bolls with a harvester robot first before transferring to the conveyor',
        'info'
      );
      return;
    }
    const sourceIds = new Set(sources.map((r) => r.id));
    set((s) => ({
      robots: s.robots.map((r) =>
        sourceIds.has(r.id)
          ? {
              ...r,
              payloadKg: 0,
              movementStatus: `Transferred ${r.payloadKg.toFixed(1)} kg → Conveyor`,
            }
          : r
      ),
      processing: {
        ...s.processing,
        conveyorPendingInputKg: Number((s.processing.conveyorPendingInputKg + totalTransferKg).toFixed(1)),
        hopperInputKg: Number((s.processing.hopperInputKg + totalTransferKg).toFixed(1)),
      },
      collectionHub: {
        ...s.collectionHub,
        currentLoadKg: Number((s.collectionHub.currentLoadKg + totalTransferKg).toFixed(1)),
      },
    }));
    get().pushNotification(
      'Cotton Transferred to Conveyor',
      `${totalTransferKg} kg harvested seed-cotton placed into Stage 1 Feeding Hopper`,
      'success'
    );
  },

  loadDemoConveyorInput: () => {
    const demoKg = 60;
    set((s) => ({
      processing: {
        ...s.processing,
        conveyorPendingInputKg: Number((s.processing.conveyorPendingInputKg + demoKg).toFixed(1)),
        hopperInputKg: Number((s.processing.hopperInputKg + demoKg).toFixed(1)),
        demoInputLoadedKg: Number((s.processing.demoInputLoadedKg + demoKg).toFixed(1)),
      },
    }));
    get().pushNotification(
      'Demo Cotton Input Loaded (+60 kg)',
      'Simulated test batch placed into Feeding Hopper to run the conveyor independently',
      'info'
    );
  },

  toggleSorting: () => {
    const status = get().processing.processingStatus;
    if (status === 'running') {
      get().pauseFactoryProcessing();
    } else if (status === 'paused') {
      get().resumeFactoryProcessing();
    } else {
      get().startFactoryProcessing();
    }
  },

  startFactoryProcessing: () => {
    const state = get();
    if (state.processing.conveyorPendingInputKg <= 0) {
      get().pushNotification(
        'Conveyor Waiting for Cotton Input',
        'Harvest and transfer cotton from a robot hopper first, or click Load Demo Cotton Input',
        'info'
      );
    }
    set((s) => ({
      processing: {
        ...s.processing,
        sortingActive: true,
        processingStatus: 'running',
        stations: s.processing.stations.map((st) => ({
          ...st,
          operationalState: 'running',
        })),
      },
    }));
    if (state.processing.conveyorPendingInputKg > 0) {
      get().pushNotification(
        'Conveyor & Processing Running',
        'Feeding cotton from hopper through cleaning, ginning & bale press',
        'success'
      );
    }
  },

  pauseFactoryProcessing: () => {
    set((state) => ({
      processing: {
        ...state.processing,
        sortingActive: false,
        processingStatus: 'paused',
        stations: state.processing.stations.map((st) => ({
          ...st,
          operationalState: 'paused',
        })),
      },
    }));
    get().pushNotification('Processing Line Paused', 'All 8 stations holding material state', 'info');
  },

  resumeFactoryProcessing: () => {
    set((state) => ({
      processing: {
        ...state.processing,
        sortingActive: true,
        processingStatus: 'running',
        stations: state.processing.stations.map((st) => ({
          ...st,
          operationalState: 'running',
        })),
      },
    }));
    get().pushNotification('Processing Line Resumed', 'Resumed 8-stage cotton processing line', 'success');
  },

  stopFactoryProcessing: () => {
    set((state) => ({
      processing: {
        ...state.processing,
        sortingActive: false,
        processingStatus: 'stopped',
        stageProgressPct: 0,
        stations: state.processing.stations.map((st) => ({
          ...st,
          operationalState: 'stopped',
        })),
      },
    }));
    get().pushNotification('Processing Line Stopped', 'Conveyors & machinery halted safely', 'info');
  },

  resetFactoryProcessing: () => {
    set(() => ({
      processing: structuredClone(INITIAL_PROCESSING_STATE),
      selectedEntity: { type: 'processing_station', id: 'hopper' },
    }));
    get().pushNotification('Processing Line Reset', 'All 8 factory stations restored to Stage 1 idle', 'info');
  },

  nextFactoryStage: () => {
    const state = get();
    const nextIdx = Math.min(state.processing.stations.length - 1, state.processing.activeStageIndex + 1);
    const nextStation = state.processing.stations[nextIdx];
    if (!nextStation) return;
    set((s) => ({
      processing: {
        ...s.processing,
        activeStageIndex: nextIdx,
        stageProgressPct: 18,
        selectedStationId: nextStation.id,
      },
      selectedEntity: { type: 'processing_station', id: nextStation.id },
    }));
  },

  prevFactoryStage: () => {
    const state = get();
    const prevIdx = Math.max(0, state.processing.activeStageIndex - 1);
    const prevStation = state.processing.stations[prevIdx];
    if (!prevStation) return;
    set((s) => ({
      processing: {
        ...s.processing,
        activeStageIndex: prevIdx,
        stageProgressPct: 18,
        selectedStationId: prevStation.id,
      },
      selectedEntity: { type: 'processing_station', id: prevStation.id },
    }));
  },

  setFactoryStage: (stageIndex) => {
    const state = get();
    const clamped = Math.max(0, Math.min(state.processing.stations.length - 1, stageIndex));
    const st = state.processing.stations[clamped];
    if (!st) return;
    set((s) => ({
      processing: {
        ...s.processing,
        activeStageIndex: clamped,
        stageProgressPct: 15,
        selectedStationId: st.id,
      },
      selectedEntity: { type: 'processing_station', id: st.id },
    }));
  },

  startSelectedMachine: (stationId) => {
    set((state) => {
      const idx = state.processing.stations.findIndex((st) => st.id === stationId);
      return {
        processing: {
          ...state.processing,
          selectedStationId: stationId,
          activeStageIndex: idx >= 0 ? idx : state.processing.activeStageIndex,
          stations: state.processing.stations.map((st) =>
            st.id === stationId ? { ...st, operationalState: 'running' } : st
          ),
        },
      };
    });
    get().pushNotification('Machine Started', `Station ${stationId.replace('_', ' ')} running`, 'success');
  },

  stopSelectedMachine: (stationId) => {
    set((state) => {
      const nextStations = state.processing.stations.map((st) =>
        st.id === stationId ? { ...st, operationalState: 'stopped' as const } : st
      );
      const anyRunning = nextStations.some((st) => st.operationalState === 'running');
      return {
        processing: {
          ...state.processing,
          sortingActive: anyRunning ? state.processing.sortingActive : false,
          processingStatus: anyRunning ? state.processing.processingStatus : 'stopped',
          stations: nextStations,
        },
      };
    });
    get().pushNotification('Machine Stopped', `Station ${stationId.replace('_', ' ')} stopped`, 'info');
  },

  selectProcessingStation: (stationId, focusCamera = false) => {
    get().selectEntity({ type: 'processing_station', id: stationId }, focusCamera);
  },

  collectAndCompostHealthyResidue: () => {
    const state = get();
    const candidates = state.plants.filter((p) => p.residueStatus === 'dead_healthy_marked');
    if (candidates.length === 0) {
      get().pushNotification('No Pending Healthy Residue', 'All exhausted healthy plants already cleared', 'info');
      return;
    }
    const addedKg = Number(candidates.reduce((s, p) => s + p.residueMassKg, 0).toFixed(1));
    const evt: OperationalEvent = {
      id: `evt-compost-${Date.now()}`,
      timestamp: new Date().toTimeString().slice(0, 8),
      category: 'harvest',
      title: `Shredded ${candidates.length} Dead Plants → Compost Unit`,
      detail: `${addedKg} kg healthy agricultural residue routed for organic composting.`,
    };
    set((s) => ({
      plants: s.plants.map((p) =>
        p.residueStatus === 'dead_healthy_marked'
          ? { ...p, residueStatus: 'shredded_composted' }
          : p
      ),
      processing: {
        ...s.processing,
        compostedResidueKg: Number((s.processing.compostedResidueKg + addedKg).toFixed(1)),
      },
      operationalEvents: [evt, ...s.operationalEvents].slice(0, 20),
    }));
    get().pushNotification('Healthy Residue Composted', `${addedKg} kg routed to Compost Unit`, 'success');
  },

  segregateDiseasedResidue: () => {
    const state = get();
    const candidates = state.plants.filter((p) => p.residueStatus === 'dead_diseased_marked');
    if (candidates.length === 0) {
      get().pushNotification('No Diseased Residue Pending', 'All potentially diseased material segregated', 'info');
      return;
    }
    const addedKg = Number(candidates.reduce((s, p) => s + p.residueMassKg, 0).toFixed(1));
    const evt: OperationalEvent = {
      id: `evt-bio-${Date.now()}`,
      timestamp: new Date().toTimeString().slice(0, 8),
      category: 'harvest',
      title: `Segregated ${candidates.length} Diseased Plants → Containment`,
      detail: `${addedKg} kg potentially diseased residue isolated from compost stream.`,
    };
    set((s) => ({
      plants: s.plants.map((p) =>
        p.residueStatus === 'dead_diseased_marked'
          ? { ...p, residueStatus: 'segregated_disposed' }
          : p
      ),
      processing: {
        ...s.processing,
        segregatedDiseasedKg: Number((s.processing.segregatedDiseasedKg + addedKg).toFixed(1)),
      },
      operationalEvents: [evt, ...s.operationalEvents].slice(0, 20),
    }));
    get().pushNotification('Diseased Residue Segregated', `${addedKg} kg routed to bio-containment`, 'success');
  },

  updateSimulationParams: (partial) =>
    set((state) => ({
      simulationParams: { ...state.simulationParams, ...partial },
    })),

  resetSimulation: () => {
    set({
      elapsedSec: 0,
      plots: INITIAL_PLOTS,
      plants: INITIAL_PLANTS,
      robots: INITIAL_ROBOTS,
      drones: INITIAL_DRONES,
      weatherStations: INITIAL_WEATHER_STATIONS,
      collectionHub: INITIAL_COLLECTION_HUB,
      harvestSchedule: INITIAL_HARVEST_SCHEDULE,
      traceabilityLots: INITIAL_TRACEABILITY_LOTS,
      droneReports: INITIAL_DRONE_REPORTS,
      iotHistory: INITIAL_IOT_HISTORY,
      iotSensors: INITIAL_IOT_SENSORS,
      operationalEvents: INITIAL_OPERATIONAL_EVENTS,
      processing: INITIAL_PROCESSING_STATE,
      processWalkthrough: INITIAL_PROCESS_WALKTHROUGH,
      simulationParams: DEFAULT_SIMULATION_PARAMS,
    });
    get().pushNotification('Simulation Reset', 'All plots, fleet & lifecycle records restored', 'info');
  },
}));
