import { IrrigationMode } from './farm';

export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface SystemAlert {
  id: string;
  timestamp: string;
  severity: AlertSeverity;
  source: string;
  title: string;
  detail: string;
  targetEntityId?: string;
  acknowledged: boolean;
}

export type HarvestLifecycleStepId =
  | 'field_observation'
  | 'crop_analysis'
  | 'maturity_assessment'
  | 'task_planning'
  | 'robot_navigation'
  | 'selective_picking'
  | 'collection'
  | 'weighing'
  | 'batch_identification'
  | 'quality_grading'
  | 'storage_monitoring';

export interface HarvestScheduleItem {
  id: string;
  plotId: string;
  plotCode: string;
  cultivar: string;
  windowLabel: string;
  readinessPct: number;
  estimatedYieldKg: number;
  harvestedKg: number;
  immatureBollsRemaining: number;
  assignedRobotIds: string[];
  moistureAtHarvestPct: number;
  priority: 'high' | 'medium' | 'scheduled';
  status: 'in_progress' | 'queued' | 'completed';
  currentLifecycleStep: HarvestLifecycleStepId;
}

export interface TraceabilityStageEvent {
  stage: string;
  timestamp: string;
  location: string;
  operator: string;
  verified: boolean;
}

export interface CottonBatchLot {
  lotId: string;
  baleCode: string;
  sourcePlotId: string;
  sourcePlotCode: string;
  harvestedByRobot: string;
  collectionHubId: string;
  weightKg: number;
  lintKg: number;
  seedKg: number;
  rejectedKg: number;
  cleaningStatus: 'Pending' | 'Cleaned' | 'Completed';
  ginningStatus: 'Queued' | 'Ginning' | 'Completed';
  warehouseBay: string;
  stapleLengthMm: number;
  micronaire: number;
  strengthGtex: number;
  trashContentPct: number;
  qualityGrade: 'Premium Grade A+' | 'Grade A' | 'Grade B+';
  harvestDate: string;
  status: 'Collected' | 'Quality Verified' | 'Ready for Ginning' | 'Dispatched';
  custodyChain: TraceabilityStageEvent[];
}

export type ProcessingStationId =
  | 'hopper'
  | 'pre_cleaner'
  | 'fine_cleaner'
  | 'conditioning'
  | 'gin'
  | 'lint_cleaner'
  | 'baler'
  | 'storage';

export type ProcessingLineStatus = 'idle' | 'running' | 'paused' | 'stopped';

export interface ProcessingStationState {
  id: ProcessingStationId;
  stationNumber: number;
  name: string;
  machineTitle: string;
  shortName: string;
  description: string;
  explanation: string;
  cutawaySummary: string;
  position: [number, number, number];
  operationalState: 'running' | 'paused' | 'stopped' | 'idle';
  throughputKgHr: number;
  inputKg: number;
  outputKg: number;
  impuritiesRemovedKg: number;
  cottonSeedsKg?: number;
  moisturePct: number;
  quantityAtStationKg: number;
  activeBatchId: string;
}

export interface SortingBreakdown {
  cleanMatureKg: number;
  discolouredDamagedKg: number;
  foreignMaterialKg: number;
  unharvestedImmatureKg: number;
  dryPlantDebrisKg: number;
}

export interface ProcessingAndWasteState {
  harvestingActive: boolean;
  sortingActive: boolean;
  processingStatus: ProcessingLineStatus;
  activeStageIndex: number; // 0..7 across the 8 factory stations
  stageProgressPct: number; // 0..100 within current active factory station
  selectedStationId: ProcessingStationId;
  finishedBaleWeightKg: number;
  conveyorPendingInputKg: number;
  conveyorProcessedKg: number;
  demoInputLoadedKg: number;
  totalHarvestedKg: number;
  hopperInputKg: number;
  acceptedCottonKg: number;
  rejectedCottonKg: number;
  foreignMaterialSeparatedKg: number;
  lintProducedKg: number;
  seedsRecoveredKg: number;
  ginMoteLossKg: number;
  balesFormedCount: number;
  storedWarehouseKg: number;
  compostedResidueKg: number;
  segregatedDiseasedKg: number;
  sortingBreakdown: SortingBreakdown;
  stations: ProcessingStationState[];
}

export type ProcessWalkthroughStageId =
  | 'farm_overview'
  | 'crop_monitoring'
  | 'plant_inspection'
  | 'ai_boll_selection'
  | 'robot_movement'
  | 'precision_picking'
  | 'field_revisit'
  | 'cotton_collection'
  | 'cotton_cleaning'
  | 'moisture_conditioning'
  | 'ginning'
  | 'lint_cleaning'
  | 'bale_formation'
  | 'storage_traceability'
  | 'farm_analytics';

export interface ProcessWalkthroughState {
  stageIndex: number; // 0..14 across 15 end-to-end steps
  isPlaying: boolean;
  isPaused: boolean;
  isActive?: boolean;
  followCamera?: boolean;
  speedMultiplier: number; // 0.5 = Slow, 1 = Standard
  stageProgressPct: number; // 0..100 within current stage
  subActionLabel: string;
  targetBollLabel: string;
  targetBollConfidencePct: number;
  activeBatchId: string;
}

export interface SimulationParams {
  timeScale: number; // 0 = paused, 1 = realtime, 5 = fast, 15 = rapid
  irrigationBoostPct: number; // -30 to +40
  ambientTempOffsetC: number; // -5 to +8
  fleetAutonomyLevel: 'conservative' | 'balanced' | 'aggressive';
  weatherPreset: 'clear_optimal' | 'heatwave_stress' | 'monsoon_humid';
}

export interface AnalyticsForecastPoint {
  week: string;
  projectedYieldKg: number;
  waterSavedLiters: number;
  ndviAvg: number;
}

export interface IoTHistorySample {
  tickLabel: string;
  avgMoisturePct: number;
  avgTempC: number;
  avgHumidityPct: number;
}

export interface IrrigationRecommendation {
  plotId: string;
  plotCode: string;
  action: 'activate_drip' | 'reduce_flow' | 'hold_for_harvest' | 'optimal';
  recommendedMode: IrrigationMode;
  reason: string;
  waterDeltaLiters: number;
}

export interface OperationalEvent {
  id: string;
  timestamp: string;
  category: 'cv_ai' | 'robotics' | 'drone' | 'iot' | 'harvest' | 'traceability';
  title: string;
  detail: string;
  plotCode?: string;
}

export type IoTSensorKind =
  | 'soil_moisture'
  | 'temp_humidity'
  | 'irrigation_valve';

export interface IoTSensorNode {
  id: string;
  code: string;
  name: string;
  kind: IoTSensorKind;
  plotId: string | null;
  locationLabel: string;
  position: [number, number, number];
  primaryReading: string;
  secondaryReading: string;
  status: 'online' | 'active_flow' | 'standby' | 'warning';
}
