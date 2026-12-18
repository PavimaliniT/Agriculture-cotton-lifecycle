import { create } from 'zustand';
import { CAMERA_PRESETS } from '../config/sceneConfig';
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
  activeRobotId: string;
  inspectorPanelOpen: boolean;
  twinStageExpanded: boolean;
  notifications: SystemToast[];

  initializeFromService: () => Promise<void>;
  tickSimulation: (dtSec: number) => void;
  selectEntity: (entity: SelectedEntity | null, focusCamera?: boolean) => void;
  selectPlant: (plantId: string, focusCamera?: boolean) => void;
  setCameraPreset: (presetId: CameraPresetId) => void;
  zoomCamera: (factor: number) => void;
  focusCoordinates: (target: [number, number, number], offset?: [number, number, number]) => void;
  toggleLayer: (layerId: TwinLayerId) => void;
  setLayer: (layerId: TwinLayerId, value: boolean) => void;
  setTwinStageExpanded: (expanded: boolean) => void;
  setCameraAutoFollow: (enabled: boolean) => void;
  setInspectorPanelOpen: (open: boolean) => void;
  toggleInspectorPanel: () => void;
  setActiveRobotId: (robotId: string) => void;
  setTargetPlant: (plantId: string) => void;
  moveRobotManual: (direction: 'forward' | 'backward' | 'left' | 'right') => void;
  stopRobotManual: () => void;
  adjustRobotArm: (delta: number) => void;
  manualPickBoll: () => void;
  manualReleaseBoll: () => void;

  playProcess: () => void;
  pauseProcess: () => void;
  resumeProcess: () => void;
  nextProcessStep: () => void;
  prevProcessStep: () => void;
  restartProcess: () => void;
  setProcessStage: (stageIndex: number) => void;
  setProcessSpeed: (speedMultiplier: number) => void;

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
  activeRobotId: 'rob-01',
  inspectorPanelOpen: true,
  twinStageExpanded: false,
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
        target = [st.position[0], 1.2, st.position[2]];
        offset = [9, 6, 9];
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
    get().selectEntity({ type: 'plant', id: plantId }, focusCamera);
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
      robot.position[2]
    );
    if (checked.blocked) {
      statusLabel = 'Boundary / Obstacle Limit';
    }

    set((s) => ({
      robots: s.robots.map((r) =>
        r.id === robot.id
          ? {
              ...r,
              position: [checked.x, 0, checked.z],
              headingRad: nextHeading,
              speedMs: direction === 'left' || direction === 'right' ? 0 : 1.2,
              state: 'active',
              movementStatus: statusLabel,
            }
          : r
      ),
    }));
  },

  stopRobotManual: () => {
    set((s) => ({
      processing: { ...s.processing, harvestingActive: false },
      processWalkthrough: { ...s.processWalkthrough, isPlaying: false, isPaused: true },
      robots: s.robots.map((r) =>
        r.id === s.activeRobotId
          ? { ...r, speedMs: 0, state: 'idle', armPhase: 'idle', movementStatus: 'Emergency Stopped' }
          : r
      ),
    }));
    get().pushNotification('Emergency Stop', 'Robot movement & automated steps halted', 'info');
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

    set((s) => ({
      selectedPlantId: chosenPlant!.id,
      plants: s.plants.map((pl) =>
        pl.id === chosenPlant!.id
          ? { ...pl, openBolls: pl.openBolls - 1, pickedBolls: pl.pickedBolls + 1 }
          : pl
      ),
      robots: s.robots.map((r) =>
        r.id === robot.id
          ? {
              ...r,
              armHeight: 0.3,
              armPhase: 'gripping',
              gripperHoldingBoll: true,
              targetPlantId: chosenPlant!.id,
              movementStatus: `Picked Boll from ${chosenPlant!.id.slice(-5)}`,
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
        hopperInputKg: Number((s.processing.hopperInputKg + pickedKg).toFixed(1)),
      },
    }));
    get().pushNotification('Cotton Collected', '+4.2 kg transferred into collection hopper', 'success');
  },

  playProcess: () =>
    set((s) => ({
      processWalkthrough: { ...s.processWalkthrough, isPlaying: true, isPaused: false },
    })),

  pauseProcess: () =>
    set((s) => ({
      processWalkthrough: { ...s.processWalkthrough, isPaused: true },
    })),

  resumeProcess: () =>
    set((s) => ({
      processWalkthrough: { ...s.processWalkthrough, isPlaying: true, isPaused: false },
    })),

  nextProcessStep: () =>
    set((s) => {
      const nextIdx = Math.min(8, s.processWalkthrough.stageIndex + 1);
      return {
        processWalkthrough: {
          ...s.processWalkthrough,
          stageIndex: nextIdx,
          stageProgressPct: 0,
          isPlaying: false,
          isPaused: false,
          subActionLabel: `Step ${nextIdx + 1}/9 Ready for Inspection`,
        },
      };
    }),

  prevProcessStep: () =>
    set((s) => {
      const prevIdx = Math.max(0, s.processWalkthrough.stageIndex - 1);
      return {
        processWalkthrough: {
          ...s.processWalkthrough,
          stageIndex: prevIdx,
          stageProgressPct: 0,
          isPlaying: false,
          isPaused: false,
          subActionLabel: `Step ${prevIdx + 1}/9 Ready for Inspection`,
        },
      };
    }),

  restartProcess: () =>
    set({
      processWalkthrough: { ...INITIAL_PROCESS_WALKTHROUGH, isPlaying: false, isPaused: false },
    }),

  setProcessStage: (stageIndex) =>
    set((s) => ({
      processWalkthrough: {
        ...s.processWalkthrough,
        stageIndex: Math.min(8, Math.max(0, stageIndex)),
        stageProgressPct: 0,
        isPlaying: false,
        isPaused: false,
        subActionLabel: `Inspecting Stage ${stageIndex + 1}/9`,
      },
    })),

  setProcessSpeed: (speedMultiplier) =>
    set((s) => ({
      processWalkthrough: {
        ...s.processWalkthrough,
        speedMultiplier,
      },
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
          return { ...r, state: 'charging', speedMs: 0, currentTaskLabel: 'Docked at Solar Bay' };
        }
        if (action === 'pause') {
          return { ...r, state: 'idle', speedMs: 0, currentTaskLabel: 'Paused by Operator' };
        }
        if (action === 'offload') {
          return {
            ...r,
            state: 'returning_to_hub',
            speedMs: 2.8,
            currentTaskLabel: 'Returning to Collection Hub for Weighing',
          };
        }
        return {
          ...r,
          state: r.role === 'harvester' ? 'navigating' : r.role === 'weeder' ? 'patrolling' : 'active',
          speedMs: r.role === 'weeder' ? 1.45 : 1.15,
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
              state: next ? 'navigating' : 'idle',
              speedMs: next ? 1.2 : 0,
              currentTaskLabel: next
                ? `Selective Open-Boll Harvest · ${r.assignedPlotId?.toUpperCase() ?? 'Plot A1'}`
                : 'Harvesting Paused by Operator',
            }
          : r
      ),
    }));
    get().pushNotification(
      next ? 'Autonomous Harvesting Started' : 'Autonomous Harvesting Paused',
      next ? 'Harvester rovers resuming selective row picking' : 'Harvester rovers holding position',
      'info'
    );
  },

  toggleSorting: () => {
    const next = !get().processing.sortingActive;
    set((state) => ({
      processing: {
        ...state.processing,
        sortingActive: next,
        stations: state.processing.stations.map((st) => ({
          ...st,
          operationalState: next ? 'running' : 'paused',
        })),
      },
    }));
    get().pushNotification(
      next ? 'Sorting & Processing Active' : 'Sorting & Processing Paused',
      next ? 'Conveyor inspection and ginning line running' : 'Conveyor line paused',
      'info'
    );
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
