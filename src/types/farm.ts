export type CottonGrowthStage =
  | 'seedling'
  | 'vegetative'
  | 'squaring'
  | 'flowering'
  | 'boll_open';

export type IrrigationMode = 'auto' | 'active' | 'standby' | 'scheduled';

export type PlotHealthStatus = 'optimal' | 'watch' | 'stress';

export interface Vector3Tuple {
  x: number;
  y: number;
  z: number;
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
  pestRiskScore: number; // 0-100
  status: PlotHealthStatus;
  irrigationMode: IrrigationMode;
  targetMoisturePct: number;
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

export interface CollectionHub {
  id: string;
  name: string;
  position: [number, number, number];
  capacityKg: number;
  currentLoadKg: number;
  activeLots: number;
  moistureAvgPct: number;
  status: 'receiving' | 'ready' | 'dispatching';
}
