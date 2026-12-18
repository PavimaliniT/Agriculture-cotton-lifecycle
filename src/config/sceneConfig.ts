import {
  CameraPresetId,
  CottonGrowthStage,
  HarvestLifecycleStepId,
  PlantAnomalyType,
  TwinLayerId,
} from '../types';

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPresetConfig> = {
  overview: {
    id: 'overview',
    label: 'Farm Overview',
    position: [36, 26, 38],
    target: [0, 0, 0],
  },
  north_plots: {
    id: 'north_plots',
    label: 'North Plots',
    position: [18, 15, 4],
    target: [-4, 0, -10],
  },
  south_plots: {
    id: 'south_plots',
    label: 'South Plots',
    position: [20, 14, 28],
    target: [0, 0, 10],
  },
  charging_hub: {
    id: 'charging_hub',
    label: 'Robot Dock',
    position: [-14, 10, -12],
    target: [-22, 1, -14],
  },
  drone_pad: {
    id: 'drone_pad',
    label: 'Drone Port',
    position: [28, 12, -10],
    target: [21, 1, -15],
  },
  collection_hub: {
    id: 'collection_hub',
    label: 'Collection Hub',
    position: [26, 11, 24],
    target: [21, 1, 14],
  },
};

export interface GrowthStageVisual {
  label: string;
  shortLabel: string;
  color: string;
  badgeClass: string;
  heightScale: number;
  dayRange: string;
  description: string;
}

export const GROWTH_STAGE_META: Record<CottonGrowthStage, GrowthStageVisual> = {
  seedling: {
    label: 'Seedling Emergence',
    shortLabel: 'Seedling',
    color: '#84cc16',
    badgeClass: 'text-lime-300 bg-lime-500/15 border-lime-500/30',
    heightScale: 0.32,
    dayRange: 'DAS 1–25',
    description: 'Cotyledon expansion & early taproot establishment',
  },
  vegetative: {
    label: 'Vegetative Canopy',
    shortLabel: 'Vegetative',
    color: '#22c55e',
    badgeClass: 'text-green-300 bg-green-500/15 border-green-500/30',
    heightScale: 0.56,
    dayRange: 'DAS 26–50',
    description: 'Main stem elongation & true leaf canopy development',
  },
  squaring: {
    label: 'Squaring / Budding',
    shortLabel: 'Squaring',
    color: '#10b981',
    badgeClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
    heightScale: 0.78,
    dayRange: 'DAS 51–75',
    description: 'Pinhead square initiation & high nutrient demand',
  },
  flowering: {
    label: 'Flowering & Boll Set',
    shortLabel: 'Flowering',
    color: '#06b6d4',
    badgeClass: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30',
    heightScale: 0.94,
    dayRange: 'DAS 76–110',
    description: 'White/pink bloom pollination & young green boll growth',
  },
  boll_open: {
    label: 'Open Boll / Harvest Ready',
    shortLabel: 'Open Boll',
    color: '#f8fafc',
    badgeClass: 'text-slate-100 bg-slate-200/15 border-slate-300/40',
    heightScale: 1.0,
    dayRange: 'DAS 111–145',
    description: 'Lint fiber maturation, boll dehiscence & autonomous picking window',
  },
};

export interface TwinLayerMeta {
  id: TwinLayerId;
  label: string;
  description: string;
}

export const TWIN_LAYERS: TwinLayerMeta[] = [
  { id: 'hudMarkers', label: '3D HUD Markers', description: 'Floating plot & asset telemetry pins' },
  { id: 'irrigation', label: 'Drip Irrigation', description: 'Active lateral drip lines & flow pulse' },
  { id: 'moistureHeatmap', label: 'Soil Moisture', description: 'Soil hydration tint across plots' },
  { id: 'maturityOverlay', label: 'Crop Maturity Map', description: 'Drone/CV boll maturity overlay' },
  { id: 'vegetationNdvi', label: 'NDVI Vegetation', description: 'Canopy vigor & chlorophyll index' },
  { id: 'stressOverlay', label: 'Stress & Anomaly', description: 'Pest, disease & water stress zones' },
  { id: 'growthStages', label: 'Stage Rings', description: 'Phenological stage perimeter indicators' },
  { id: 'droneScans', label: 'Drone Scan Cones', description: 'Aerial multispectral sensor sweeps' },
  { id: 'robotPaths', label: 'Rover Corridors', description: 'Autonomous ground navigation lanes' },
];

export const HARVEST_LIFECYCLE_STEPS: {
  id: HarvestLifecycleStepId;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'field_observation', label: 'Field Observation', shortLabel: 'Observe' },
  { id: 'crop_analysis', label: 'Crop Analysis (CV)', shortLabel: 'CV Analyze' },
  { id: 'maturity_assessment', label: 'Maturity Assessment', shortLabel: 'Maturity' },
  { id: 'task_planning', label: 'Task Planning', shortLabel: 'Plan' },
  { id: 'robot_navigation', label: 'Robot Navigation', shortLabel: 'Navigate' },
  { id: 'selective_picking', label: 'Selective Picking', shortLabel: 'Pick' },
  { id: 'collection', label: 'Collection', shortLabel: 'Collect' },
  { id: 'weighing', label: 'Weighing', shortLabel: 'Weigh' },
  { id: 'batch_identification', label: 'Batch Identification', shortLabel: 'Batch ID' },
  { id: 'quality_grading', label: 'Quality Grading', shortLabel: 'Grade' },
  { id: 'storage_monitoring', label: 'Storage Monitoring', shortLabel: 'Store' },
];

export const PLANT_ANOMALY_META: Record<
  PlantAnomalyType,
  { label: string; severity: 'none' | 'watch' | 'alert'; color: string }
> = {
  none: { label: 'Healthy Canopy', severity: 'none', color: '#10b981' },
  moisture_stress: { label: 'Moisture Stress', severity: 'watch', color: '#f59e0b' },
  alternaria_leaf_spot: { label: 'Alternaria Leaf Spot', severity: 'alert', color: '#f43f5e' },
  bollworm_risk: { label: 'Bollworm Risk Flag', severity: 'alert', color: '#fb7185' },
  nitrogen_deficit: { label: 'Nitrogen Deficit', severity: 'watch', color: '#eab308' },
};

export const SCENE_WORLD_BOUNDS = {
  terrainWidth: 74,
  terrainDepth: 56,
  dronePadPosition: [21, 0, -15] as [number, number, number],
  reservoirPosition: [-22, 0, 14] as [number, number, number],
};
