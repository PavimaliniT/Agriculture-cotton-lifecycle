import {
  CameraPresetId,
  CottonGrowthStage,
  HarvestLifecycleStepId,
  PlantAnomalyType,
  ProcessWalkthroughStageId,
  ProcessingStationId,
  TwinLayerId,
} from '../types';

export interface FarmNavigationArea {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  position: [number, number, number];
  target: [number, number, number];
  markerPosition: [number, number, number];
}

export const FARM_NAVIGATION_AREAS: FarmNavigationArea[] = [
  {
    id: 'farm_entrance',
    label: 'Farm Entrance',
    shortLabel: 'Entrance',
    description: 'Main perimeter gate & access road overlooking the autonomous farm',
    position: [-2, 6.5, 29],
    target: [0, 0.8, 8],
    markerPosition: [0, 0.2, 24.5],
  },
  {
    id: 'main_cotton_field',
    label: 'Main Cotton Field',
    shortLabel: 'Cotton Field',
    description: 'Six cultivated cotton plots across North & South sectors',
    position: [26, 18, 25],
    target: [-2, 0.5, 0],
    markerPosition: [-2, 0.2, 0],
  },
  {
    id: 'growth_stage_zone',
    label: 'Cotton Growth-Stage Zone',
    shortLabel: 'Growth Stages',
    description: 'Compare Seedling (B2), Squaring (B1), Flowering (A2) & Open Boll (A1/B3)',
    position: [-4, 12, 18],
    target: [-4, 0.6, 2],
    markerPosition: [-4, 0.2, 8],
  },
  {
    id: 'plant_inspection_area',
    label: 'Individual Plant Inspection Area',
    shortLabel: 'Plant Inspect',
    description: 'Plot A1 · Close-range inspection of individual cotton bolls on plants',
    position: [-7.5, 3.2, -5.2],
    target: [-10.8, 0.85, -8.8],
    markerPosition: [-10.8, 0.2, -8.8],
  },
  {
    id: 'robot_harvesting_zone',
    label: 'Robot Harvesting Zone',
    shortLabel: 'Harvest Zone',
    description: 'HARV-ALPHA-01 inter-row selective picking corridor in Plot A1',
    position: [-6.5, 5.5, -1.5],
    target: [-11.5, 0.6, -7.5],
    markerPosition: [-11.5, 0.2, -7.5],
  },
  {
    id: 'iot_sensor_station',
    label: 'IoT Sensor Station',
    shortLabel: 'IoT & Weather',
    description: 'Soil moisture probes, canopy VPD sensors & Weather Monitoring Station',
    position: [-7, 7, -14],
    target: [-13, 1.5, -16],
    markerPosition: [-13, 0.2, -16],
  },
  {
    id: 'irrigation_area',
    label: 'Irrigation Area',
    shortLabel: 'Irrigation',
    description: 'Solar-pumped water reservoir & pressurized drip manifold trunk',
    position: [-14, 8, 22],
    target: [-21, 1.2, 13.5],
    markerPosition: [-21, 0.2, 13.5],
  },
  {
    id: 'drone_monitoring_zone',
    label: 'Drone Monitoring Zone',
    shortLabel: 'Drone Zone',
    description: 'UAV landing pad & multispectral/thermal aerial survey corridor',
    position: [28, 10, -8],
    target: [21, 1.2, -15],
    markerPosition: [21, 0.2, -15],
  },
  {
    id: 'robot_charging_station',
    label: 'Robot Charging Station',
    shortLabel: 'Charging Dock',
    description: 'Solar- canopy autonomous rover charging & diagnostics bays',
    position: [-13.5, 7.5, -7],
    target: [-21.5, 1.1, -11],
    markerPosition: [-21.5, 0.2, -11],
  },
  {
    id: 'cotton_collection_point',
    label: 'Cotton Collection Point',
    shortLabel: 'Collection Hub',
    description: 'Autonomous rover weighing dock & raw seed-cotton intake hub',
    position: [26, 8.5, 22],
    target: [20.5, 1.2, 13.5],
    markerPosition: [20.5, 0.2, 13.5],
  },
  {
    id: 'cotton_processing_factory',
    label: 'Cotton Cleaning & Processing Factory',
    shortLabel: 'Factory Line',
    description: 'Stations 1–7: Hopper, Pre/Fine Cleaning, Conditioning, Cutaway Gin, Lint Cleaner & Baler',
    position: [43, 10.5, 5],
    target: [31.5, 1.4, -2],
    markerPosition: [31.5, 0.2, -2],
  },
  {
    id: 'bale_storage_warehouse',
    label: 'Finished Bale Storage Warehouse',
    shortLabel: 'Bale Warehouse',
    description: 'Station 8: Climate-monitored finished cotton bale racks & batch custody vault',
    position: [39.5, 6.8, 18.5],
    target: [31.5, 1.4, 14.5],
    markerPosition: [31.5, 0.2, 14.5],
  },
];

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
    position: [45, 13.5, 12],
    target: [31.5, 1.4, 0.5],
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
  id: ProcessWalkthroughStageId;
  stepNumber: number;
  name: string;
  shortName: string;
  explanation: string;
  guideWhatHappens: string;
  guideWhyItMatters: string;
  guideLookIn3D: string;
  focusPosition: [number, number, number];
  focusTarget: [number, number, number];
  stationId?: ProcessingStationId;
}

export const BOLL_PROCESS_STAGES: ProcessStageMeta[] = [
  {
    id: 'farm_overview',
    stepNumber: 1,
    name: 'Farm Overview',
    shortName: '1. Overview',
    explanation:
      'Welcome to Agri-Cotton Envirobot — an integrated 6-plot smart farm with autonomous rovers, aerial drones, IoT probes, and an 8-stage processing factory.',
    guideWhatHappens: 'Survey North & South cultivated plots, farm access roads, solar charging hub, and the East processing complex.',
    guideWhyItMatters: 'Connects every field sensor, machine, and processing batch into a single synchronized digital twin.',
    guideLookIn3D: 'Entire daytime cotton farm layout from overview perspective.',
    focusPosition: [36, 26, 36],
    focusTarget: [2, 0.5, 0],
  },
  {
    id: 'crop_monitoring',
    stepNumber: 2,
    name: 'Crop Monitoring',
    shortName: '2. Monitor',
    explanation:
      'Soil moisture sensors, microclimate weather stations, and multispectral drones continuously measure crop health and readiness across each plot.',
    guideWhatHappens: 'IoT probes stream soil moisture/temp while AERO-SPEC-01 & THERM-EYE-02 scan canopy vigor & stress zones.',
    guideWhyItMatters: 'Determines exact irrigation need and prioritizes which cotton plots are ready for harvesting.',
    guideLookIn3D: 'IoT probe pins, weather station, and scanning drones over Plots A2 & A3.',
    focusPosition: [10, 14, -2],
    focusTarget: [-4, 1, -11],
  },
  {
    id: 'plant_inspection',
    stepNumber: 3,
    name: 'Plant Inspection',
    shortName: '3. Inspect',
    explanation:
      'Zoom into an individual cotton plant in Plot A1 to inspect its canopy branches and individual cotton bolls up close.',
    guideWhatHappens: 'Computer vision isolates individual bolls on the selected stem and assigns unique boll IDs.',
    guideWhyItMatters: 'A single cotton plant carries mature, partially open, immature green, and damaged bolls simultaneously.',
    guideLookIn3D: 'Plot A1 · Individual mature cotton plant with multi-stage bolls.',
    focusPosition: [-7.5, 3.0, -5.0],
    focusTarget: [-10.8, 0.85, -8.8],
  },
  {
    id: 'ai_boll_selection',
    stepNumber: 4,
    name: 'AI Boll Selection',
    shortName: '4. AI Select',
    explanation:
      'AI classifies every boll on the plant: Mature Open Bolls are approved, Damaged Bolls are rejected, and Closed Green Bolls are protected.',
    guideWhatHappens: 'Highest-confidence mature open boll receives a bright target outline while immature green bolls remain untouched.',
    guideWhyItMatters: 'Selective picking prevents contaminating clean fiber with unripe or rotten bolls.',
    guideLookIn3D: 'Plot A1 · Cyan/emerald wireframe outline around the selected mature open boll.',
    focusPosition: [-8.2, 2.5, -5.8],
    focusTarget: [-10.8, 0.9, -8.8],
  },
  {
    id: 'robot_movement',
    stepNumber: 5,
    name: 'Robot Movement',
    shortName: '5. Approach',
    explanation:
      'HARV-ALPHA-01 drives smoothly along the inter-row lane with rotating wheels and aligns its chassis beside the target cotton plant.',
    guideWhatHappens: 'Harvester navigates to the safe side aisle without colliding with adjacent stems or irrigation pipes.',
    guideWhyItMatters: 'Precise alignment keeps plants undamaged so undeveloped bolls continue maturing.',
    guideLookIn3D: 'Plot A1 · HARV-ALPHA-01 driving toward the highlighted plant and stopping alongside it.',
    focusPosition: [-6.8, 4.2, -3.5],
    focusTarget: [-10.8, 0.7, -8.8],
  },
  {
    id: 'precision_picking',
    stepNumber: 6,
    name: 'Precision Picking',
    shortName: '6. Pick',
    explanation:
      'The robotic arm rotates toward the selected boll, extends, opens its gripper, closes around the lint, detaches the boll, and carries it up to the hopper.',
    guideWhatHappens: 'Extend arm → open/close gripper → detach fluffy cotton boll → retract & lift cotton into rear bin.',
    guideWhyItMatters: 'Slow, deliberate mechanical stages keep trash out of harvested cotton.',
    guideLookIn3D: 'HARV-ALPHA-01 · Articulated blue arm + white cotton boll travelling inside the gripper.',
    focusPosition: [-7.2, 2.8, -5.5],
    focusTarget: [-10.6, 0.8, -8.8],
  },
  {
    id: 'field_revisit',
    stepNumber: 7,
    name: 'Field Revisit Scheduling',
    shortName: '7. Revisit',
    explanation:
      'Closed green immature bolls stay intact on the plant; the digital twin schedules a follow-up rover pass in 4 days once they open naturally.',
    guideWhatHappens: 'Picked boll shows an empty carpel scar while green immature bolls remain logged on the plant record.',
    guideWhyItMatters: 'Protects yield and fiber strength across staggered boll maturation cycles.',
    guideLookIn3D: 'Plot A1 plant still showing green unopened bolls and an empty harvested carpel scar.',
    focusPosition: [-8.0, 2.6, -5.8],
    focusTarget: [-10.8, 0.8, -8.8],
  },
  {
    id: 'cotton_collection',
    stepNumber: 8,
    name: 'Cotton Collection',
    shortName: '8. Collect',
    explanation:
      'Harvested seed cotton transfers to the Collection Hub and feeds Stage 1 (Cotton Feeding Hopper) containing natural seeds, dry leaves, and stems.',
    guideWhatHappens: 'Hopper agitator augers drop loose fluffy raw seed-cotton clusters onto Belt 01.',
    guideWhyItMatters: 'Establishes weighed batch custody from Plot A1 into the processing factory.',
    guideLookIn3D: 'Factory Station 1 · Industrial Feeding Hopper dropping raw cotton clusters onto the belt.',
    focusPosition: [39.5, 5.8, -10.5],
    focusTarget: [31.5, 1.5, -13.5],
    stationId: 'hopper',
  },
  {
    id: 'cotton_cleaning',
    stepNumber: 9,
    name: 'Cotton Cleaning',
    shortName: '9. Clean',
    explanation:
      'Station 2 (Pre-Cleaner) and Station 3 (Fine Cleaner) tumble seed cotton across spiked cylinders and grid bars, ejecting leaves and stems into waste bins.',
    guideWhatHappens: 'Coarse sticks & dry leaves fall into Waste Bin A; fine flecks drop into Waste Bin B.',
    guideWhyItMatters: 'Leaves bright, cleaner seed-cotton ready for conditioning without damaging gin saws.',
    guideLookIn3D: 'Factory Stations 2–3 · Rotating cleaner cylinders & falling leaf/stem debris.',
    focusPosition: [39.5, 5.5, -4.5],
    focusTarget: [31.5, 1.3, -7.5],
    stationId: 'pre_cleaner',
  },
  {
    id: 'moisture_conditioning',
    stepNumber: 10,
    name: 'Moisture Conditioning',
    shortName: '10. Condition',
    explanation:
      'Station 4 circulates conditioned air across the cotton inside an enclosed glass chamber, stabilizing moisture near 8.2% MC.',
    guideWhatHappens: 'Blue airflow rings circulate from top ducts while simulated moisture stabilizes for optimal ginning.',
    guideWhyItMatters: 'Prevents overly brittle fibers from breaking during high-speed saw ginning.',
    guideLookIn3D: 'Factory Station 4 · Transparent chamber with animated airflow ducts & moisture display.',
    focusPosition: [39.2, 5.2, 1.2],
    focusTarget: [31.5, 1.4, -1.5],
    stationId: 'conditioning',
  },
  {
    id: 'ginning',
    stepNumber: 11,
    name: 'Ginning & Seed Separation',
    shortName: '11. Gin',
    explanation:
      'Inside Station 5’s cutaway housing, toothed rotating saws pull pure white cotton lint through narrow ribs while brown cottonseeds exit down a separate chute.',
    guideWhatHappens: 'Seed cotton splits into two visible paths: pure white lint ahead & brown cottonseeds to the amber silo.',
    guideWhyItMatters: 'Recovers ~57% valuable cottonseed alongside spinnable cotton lint fiber.',
    guideLookIn3D: 'Factory Station 5 · Cutaway spinning saw discs + distinct lint & cottonseed streams.',
    focusPosition: [39.5, 5.2, 5.5],
    focusTarget: [31.8, 1.4, 2.5],
    stationId: 'gin',
  },
  {
    id: 'lint_cleaning',
    stepNumber: 12,
    name: 'Lint Cleaning',
    shortName: '12. Lint Clean',
    explanation:
      'Station 6 combs residual seed-coat fragments and short motes out of the ginned white lint into Waste Bin C.',
    guideWhatHappens: 'Condenser drum polishes separated lint to high textile cleanliness before pressing.',
    guideWhyItMatters: 'Minimizes trash percentage to achieve Premium Grade A+ lint classification.',
    guideLookIn3D: 'Factory Station 6 · White condenser roller & fine mote waste chute.',
    focusPosition: [39.2, 5.2, 9.2],
    focusTarget: [31.5, 1.3, 6.5],
    stationId: 'lint_cleaner',
  },
  {
    id: 'bale_formation',
    stepNumber: 13,
    name: 'Bale Formation',
    shortName: '13. Bale',
    explanation:
      'Station 7 accumulates cleaned white lint in the press box and compresses it under the hydraulic ram into a strapped rectangular bale (~54 kg).',
    guideWhatHappens: 'Vertical blue hydraulic ram compresses fluffy white lint into a compact strapped bale with batch tag.',
    guideWhyItMatters: 'Creates uniform, traceable bales ready for standardized textile logistics.',
    guideLookIn3D: 'Factory Station 7 · Animated hydraulic press ram compressing rectangular cotton bale.',
    focusPosition: [39.2, 5.4, 13.0],
    focusTarget: [31.5, 1.4, 10.5],
    stationId: 'baler',
  },
  {
    id: 'storage_traceability',
    stepNumber: 14,
    name: 'Storage & Traceability',
    shortName: '14. Storage',
    explanation:
      'Finished bales roll onto Station 8 warehouse racks with complete batch custody linked back to Plot A1, HARV-ALPHA-01, weight, and 7.6% MC storage climate.',
    guideWhatHappens: 'Strapped rectangular bales rest on two-tier warehouse racks with green batch custody tags.',
    guideWhyItMatters: 'Preserves fiber quality and guarantees end-to-end farm-to-bale traceability.',
    guideLookIn3D: 'Factory Station 8 · Warehouse rack with batch-labeled cotton bales.',
    focusPosition: [40.2, 6.2, 18.5],
    focusTarget: [31.5, 1.4, 14.5],
    stationId: 'storage',
  },
  {
    id: 'farm_analytics',
    stepNumber: 15,
    name: 'Farm Analytics & Summary',
    shortName: '15. Analytics',
    explanation:
      'Review complete harvesting productivity, lint/seed yield recovery, water savings, robot utilization, and synchronized farm-to-bale records.',
    guideWhatHappens: 'All dashboards (Overview, Analytics, Traceability, Processing) reflect live shared simulation state.',
    guideWhyItMatters: 'Helps agronomists and operators compare strategies via What-If simulations.',
    guideLookIn3D: 'Full farm ecosystem operating in synchronized equilibrium.',
    focusPosition: [38, 24, 34],
    focusTarget: [6, 0.8, 2],
  },
];

export const SCENE_WORLD_BOUNDS = {
  terrainWidth: 88,
  terrainDepth: 64,
  dronePadPosition: [21, 0, -15] as [number, number, number],
  reservoirPosition: [-22, 0, 14] as [number, number, number],
  compostUnitPosition: [23, 0, 21.5] as [number, number, number],
};
