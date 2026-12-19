export type CottonGrowthStage =
  | 'seedling'
  | 'vegetative'
  | 'squaring'
  | 'flowering'
  | 'boll_open';

export type IrrigationMode = 'auto' | 'active' | 'standby' | 'scheduled';

export type PlotHealthStatus = 'optimal' | 'watch' | 'stress';

export type PlantAnomalyType =
  | 'none'
  | 'moisture_stress'
  | 'alternaria_leaf_spot'
  | 'bollworm_risk'
  | 'nitrogen_deficit';

export type PlantResidueStatus =
  | 'none'
  | 'dead_healthy_marked'
  | 'dead_diseased_marked'
  | 'shredded_composted'
  | 'segregated_disposed';

export type CottonBollCategory =
  | 'mature_open'
  | 'immature_unopened'
  | 'partially_opened'
  | 'damaged_rotten'
  | 'empty_harvested';

export interface CottonBollRecord {
  id: string;
  plantId: string;
  localPosition: [number, number, number];
  category: CottonBollCategory;
  maturityPct: number;
  confidencePct: number;
  estimatedQuality: 'Premium Grade A+' | 'Grade A' | 'Hold / Monitor' | 'Reject' | 'Harvested';
  eligible: boolean;
  reason: string;
  revisitScheduled: boolean;
}

export interface CottonPlantRecord {
  id: string;
  plotId: string;
  row: number;
  col: number;
  position: [number, number, number]; // world-local relative to plot center
  rotationY: number;
  scaleJitter: number;
  stage: CottonGrowthStage;
  openBolls: number;
  unopenedBolls: number;
  damagedBolls: number;
  driedBolls: number;
  pickedBolls: number;
  bolls: CottonBollRecord[];
  isDeadPlant: boolean;
  residueStatus: PlantResidueStatus;
  residueMassKg: number;
  maturityPct: number;
  cvConfidencePct: number;
  anomaly: PlantAnomalyType;
  lastScannedAt: string | null;
}

export interface SoilProfile {
  moisturePct: number;
  temperatureC: number;
  ph: number;
  ecMsCm: number;
  nitrogenPpm: number;
  phosphorusPpm: number;
  potassiumPpm: number;
  soilType: 'Black Vertisol' | 'Alluvial Loam' | 'Sandy Clay Loam';
}

export interface CottonPlot {
  id: string;
  code: string;
  name: string;
  sector: 'North Sector' | 'Central Sector' | 'South Sector';
  areaHectares: number;
  cultivar: string;
  growthStage: CottonGrowthStage;
  daysAfterSowing: number;
  ndvi: number;
  canopyCoverPct: number;
  bollDensityPerSqM: number;
  predictedYieldKgHa: number;
  harvestReadinessPct: number;
  harvestConfidencePct: number;
  harvestPriorityRank: number;
  revisitDays: number | null;
  revisitReason: string;
  pestRiskScore: number; // 0-100
  detectedDiseaseLabel: string;
  status: PlotHealthStatus;
  irrigationMode: IrrigationMode;
  targetMoisturePct: number;
  harvestedKg: number;
  soil: SoilProfile;
  position: [number, number, number];
  size: [number, number]; // [width, depth] in scene meters
  colorAccent: string;
}

export interface WeatherStation {
  id: string;
  name: string;
  position: [number, number, number];
  airTempC: number;
  humidityPct: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  solarIrradianceWm2: number;
  rainfallMm24h: number;
  vpdKpa: number;
  online: boolean;
}

export interface ChargingStation {
  id: string;
  name: string;
  position: [number, number, number];
  baysTotal: number;
  baysOccupied: number;
  solarOutputKw: number;
  gridReservePct: number;
  status: 'online' | 'charging' | 'standby';
}

export interface StorageEnvironment {
  chamberTempC: number;
  chamberHumidityPct: number;
  baleEquilibriumMoisturePct: number;
  ventilationMode: 'auto_dehumidify' | 'ambient_vent' | 'sealed';
  storageAlert: string | null;
}

export interface CollectionHub {
  id: string;
  name: string;
  position: [number, number, number];
  capacityKg: number;
  currentLoadKg: number;
  activeLots: number;
  moistureAvgPct: number;
  status: 'receiving' | 'ready' | 'dispatching';
  storageEnv: StorageEnvironment;
}
