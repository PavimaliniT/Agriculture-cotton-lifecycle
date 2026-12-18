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

export interface HarvestScheduleItem {
  id: string;
  plotId: string;
  plotCode: string;
  cultivar: string;
  windowLabel: string;
  readinessPct: number;
  estimatedYieldKg: number;
  assignedRobotIds: string[];
  moistureAtHarvestPct: number;
  priority: 'high' | 'medium' | 'scheduled';
  status: 'in_progress' | 'queued' | 'completed';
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
  stapleLengthMm: number;
  micronaire: number;
  strengthGtex: number;
  trashContentPct: number;
  qualityGrade: 'Premium Grade A+' | 'Grade A' | 'Grade B+';
  harvestDate: string;
  status: 'Collected' | 'Quality Verified' | 'Ready for Ginning' | 'Dispatched';
  custodyChain: TraceabilityStageEvent[];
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
