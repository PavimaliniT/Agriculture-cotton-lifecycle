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
  isometric: {
    id: 'isometric',
    label: 'Isometric',
    position: [38, 28, 38],
    target: [0, 0, 0],
  },
  top_down: {
    id: 'top_down',
    label: 'Top-Down',
    position: [0, 56, 0.01],
    target: [0, 0, 0],
  },
  overview: {
    id: 'overview',
    label: 'Overview',
    position: [34, 22, 36],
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
  processing_plant: {
    id: 'processing_plant',
    label: 'Processing Line',
    position: [44, 15, 16],
    target: [31.5, 1.5, 1],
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
    color: '#65a30d',
    badgeClass: 'text-lime-800 bg-lime-100 border-lime-300',
    heightScale: 0.32,
    dayRange: 'DAS 1–25',
    description: 'Cotyledon expansion & early taproot establishment',
  },
  vegetative: {
    label: 'Vegetative Canopy',
    shortLabel: 'Vegetative',
    color: '#16a34a',
    badgeClass: 'text-green-800 bg-green-100 border-green-300',
    heightScale: 0.56,
    dayRange: 'DAS 26–50',
    description: 'Main stem elongation & true leaf canopy development',
  },
  squaring: {
    label: 'Squaring / Budding',
    shortLabel: 'Squaring',
    color: '#059669',
    badgeClass: 'text-emerald-800 bg-emerald-100 border-emerald-300',
    heightScale: 0.78,
    dayRange: 'DAS 51–75',
    description: 'Pinhead square initiation & high nutrient demand',
  },
  flowering: {
    label: 'Flowering & Boll Set',
    shortLabel: 'Flowering',
    color: '#0284c7',
    badgeClass: 'text-sky-800 bg-sky-100 border-sky-300',
    heightScale: 0.94,
    dayRange: 'DAS 76–110',
    description: 'White/pink bloom pollination & young green boll growth',
  },
  boll_open: {
    label: 'Open Boll / Harvest Ready',
    shortLabel: 'Open Boll',
    color: '#0f766e',
    badgeClass: 'text-teal-900 bg-teal-100 border-teal-400',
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
  { id: 'plotBoundaries', label: 'Plot Boundaries', description: 'Farm plot perimeter borders' },
  { id: 'soilSensors', label: 'IoT & Soil Sensors', description: 'Moisture, temp/humidity & valve pins' },
  { id: 'irrigation', label: 'Irrigation Infrastructure', description: 'Supply trunks, drip lines & reservoir' },
  { id: 'maturityOverlay', label: 'Crop Maturity Indicators', description: 'Boll maturity zones across plots' },
  { id: 'robotPaths', label: 'Robot Operating Zones', description: 'Rover corridors & patrol rings' },
  { id: 'droneScans', label: 'Drone Flight Paths', description: 'Aerial scan cones & UAV trajectories' },
  { id: 'collectionPoints', label: 'Collection Points', description: 'Collection hub & bale dock markers' },
  { id: 'vegetationNdvi', label: 'NDVI Vegetation', description: 'Canopy vigor & chlorophyll index' },
  { id: 'stressOverlay', label: 'Stress & Anomaly', description: 'Pest, disease & water stress zones' },
  { id: 'moistureHeatmap', label: 'Soil Moisture Tint', description: 'Soil hydration tint across beds' },
  { id: 'hudMarkers', label: '3D Labels', description: 'Floating plot & asset identification pins' },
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

export interface ProcessStageMeta {
  id:
    | 'detection'
    | 'positioning'
    | 'picking'
    | 'collection'
    | 'cleaning'
    | 'sorting'
    | 'ginning'
    | 'bale_formation'
    | 'storage';
  stepNumber: number;
  name: string;
  shortName: string;
  explanation: string;
  guideWhatHappens: string;
  guideWhyItMatters: string;
  guideLookIn3D: string;
  stationId?: 'hopper' | 'cleaner' | 'sorter' | 'gin' | 'separator' | 'baler' | 'warehouse';
}

export const BOLL_PROCESS_STAGES: ProcessStageMeta[] = [
  {
    id: 'detection',
    stepNumber: 1,
    name: 'Cotton Detection',
    shortName: 'Detect',
    explanation:
      'AI vision highlights an individual mature open boll on the selected plant while marking green immature bolls to remain untouched.',
    guideWhatHappens: 'Camera scans canopy and draws a detection target around open white lint vs. green unopened bolls.',
    guideWhyItMatters: 'Prevents premature harvesting so immature bolls keep growing for a higher-grade second pass.',
    guideLookIn3D: 'Plot A1 · Blue wireframe ring around the target white boll on the plant.',
  },
  {
    id: 'positioning',
    stepNumber: 2,
    name: 'Robot Positioning',
    shortName: 'Position',
    explanation:
      'The harvester rover approaches the selected target plant along the inter-row lane and aligns beside the canopy.',
    guideWhatHappens: 'HARV-ALPHA-01 drives smoothly along the soil furrow and parks beside the target plant.',
    guideWhyItMatters: 'Keeps rover wheels in the inter-row lane so neighboring cotton stems are never crushed.',
    guideLookIn3D: 'Plot A1 · Watch HARV-ALPHA-01 roll forward and stop beside the selected plant.',
  },
  {
    id: 'picking',
    stepNumber: 3,
    name: 'Cotton Picking',
    shortName: 'Pick',
    explanation:
      'The robotic arm lowers toward the mature boll, grips the lint cleanly, and detaches it without disturbing immature bolls.',
    guideWhatHappens: 'Arm lowers (0–35%) → gripper closes on white boll (35–70%) → boll detaches (70–100%).',
    guideWhyItMatters: 'Gentle selective detachment yields cleaner fiber with fewer broken stems or leaves.',
    guideLookIn3D: 'HARV-ALPHA-01 · Blue arm lowers to the plant and white boll appears in the gripper.',
  },
  {
    id: 'collection',
    stepNumber: 4,
    name: 'Cotton Collection',
    shortName: 'Collect',
    explanation:
      'The gripped cotton boll transfers into the onboard collection hopper, incrementing picked count and hopper weight.',
    guideWhatHappens: 'Arm lifts up to the hopper rim, opens the gripper, and drops +4.2 kg into the bin.',
    guideWhyItMatters: 'Tracks exact harvested weight by plot and robot for batch traceability.',
    guideLookIn3D: 'HARV-ALPHA-01 · Arm rises and white cotton fill inside the rear hopper increases.',
    stationId: 'hopper',
  },
  {
    id: 'cleaning',
    stepNumber: 5,
    name: 'Initial Cleaning',
    shortName: 'Clean',
    explanation:
      'Raw seed-cotton enters the rotary cleaner drum where dry leaves, stems, and foreign debris are separated.',
    guideWhatHappens: 'Perforated rotary drum shakes out dry leaves, sticks, and soil dust into the debris bin.',
    guideWhyItMatters: 'Removing trash before sorting prevents contamination and reduces wear on the gin saws.',
    guideLookIn3D: 'Processing Line · Station 02 (Cleaner rotating drum + brown debris bin).',
    stationId: 'cleaner',
  },
  {
    id: 'sorting',
    stepNumber: 6,
    name: 'Quality Sorting',
    shortName: 'Sort',
    explanation:
      'Camera-based inspection classifies cotton on the conveyor into accepted clean cotton, damaged cotton, and rejected debris.',
    guideWhatHappens: 'Overhead optical scanner diverts discoloured/damaged lint while passing clean white cotton.',
    guideWhyItMatters: 'Ensures only clean, uniform-grade cotton enters ginning for premium textile quality.',
    guideLookIn3D: 'Processing Line · Station 03 (Blue optical gantry + amber reject bin).',
    stationId: 'sorter',
  },
  {
    id: 'ginning',
    stepNumber: 7,
    name: 'Ginning',
    shortName: 'Gin',
    explanation:
      'Seed-cotton enters the saw-gin unit and pneumatic separator to detach pure white lint fibers from cottonseeds.',
    guideWhatHappens: 'Saw-gin ribs pull lint away from seeds; cyclones send lint onward and seeds to the amber silo.',
    guideWhyItMatters: 'Recovers ~57% valuable cottonseed alongside ~39% spinnable lint fiber.',
    guideLookIn3D: 'Processing Line · Stations 04–05 (Green Gin Unit + Cyclone & Amber Seed Silo).',
    stationId: 'gin',
  },
  {
    id: 'bale_formation',
    stepNumber: 8,
    name: 'Bale Formation',
    shortName: 'Bale',
    explanation:
      'Cleaned cotton lint is compressed inside the hydraulic baler into a dense, strapped bale assigned a batch ID.',
    guideWhatHappens: 'Hydraulic press compacts ~52 kg lint blocks, straps them, and stamps a traceable batch code.',
    guideWhyItMatters: 'Standardized bale density makes transport, grading, and storage efficient.',
    guideLookIn3D: 'Processing Line · Station 06 (Animated hydraulic baler press & white bale).',
    stationId: 'baler',
  },
  {
    id: 'storage',
    stepNumber: 9,
    name: 'Storage',
    shortName: 'Store',
    explanation:
      'The completed bale transfers to the climate-monitored warehouse bay with verified quality grade and traceability status.',
    guideWhatHappens: 'Completed bale enters Storage Warehouse Bay W-02 at ~21°C and ~46% RH.',
    guideWhyItMatters: 'Controlled moisture (~7.6% MC) protects fiber strength and prevents microbial spoilage.',
    guideLookIn3D: 'Processing Line · Station 07 (Storage Warehouse with green roof).',
    stationId: 'warehouse',
  },
];

export const SCENE_WORLD_BOUNDS = {
  terrainWidth: 88,
  terrainDepth: 64,
  dronePadPosition: [21, 0, -15] as [number, number, number],
  reservoirPosition: [-22, 0, 14] as [number, number, number],
  compostUnitPosition: [23, 0, 21.5] as [number, number, number],
};
