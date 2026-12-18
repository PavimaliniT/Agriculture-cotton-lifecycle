export interface NavModuleConfig {
  id: string;
  label: string;
  shortLabel: string;
  path: string;
  description: string;
  iconName:
    | 'LayoutDashboard'
    | 'Box'
    | 'Sprout'
    | 'Bot'
    | 'Radar'
    | 'ThermometerSun'
    | 'PackageCheck'
    | 'Factory'
    | 'QrCode'
    | 'SlidersHorizontal'
    | 'Presentation';
  badge?: string;
}

export const NAV_MODULES: NavModuleConfig[] = [
  {
    id: 'overview',
    label: 'Overview Dashboard',
    shortLabel: 'Overview',
    path: '/',
    description: 'Executive command summary across farm digital twin, fleet & yield',
    iconName: 'LayoutDashboard',
  },
  {
    id: 'digital-twin',
    label: '3D Farm Digital Twin',
    shortLabel: '3D Twin',
    path: '/digital-twin',
    description: 'Full-stage interactive 3D cotton ecosystem & layer telemetry',
    iconName: 'Box',
    badge: 'LIVE',
  },
  {
    id: 'crops',
    label: 'Crop Intelligence',
    shortLabel: 'Crops',
    path: '/crops',
    description: 'Cotton phenology, NDVI vigor, boll density & agronomic actions',
    iconName: 'Sprout',
  },
  {
    id: 'robots',
    label: 'Autonomous Robots',
    shortLabel: 'Robots',
    path: '/robots',
    description: 'Ground rover fleet telemetry, charging docks & task dispatch',
    iconName: 'Bot',
  },
  {
    id: 'drones',
    label: 'Drone Monitoring',
    shortLabel: 'Drones',
    path: '/drones',
    description: 'Aerial multispectral/thermal UAV corridors & anomaly scans',
    iconName: 'Radar',
  },
  {
    id: 'iot',
    label: 'IoT & Environment',
    shortLabel: 'IoT & Env',
    path: '/iot',
    description: 'Microclimate weather stations, soil NPK & moisture zones',
    iconName: 'ThermometerSun',
  },
  {
    id: 'harvest',
    label: 'Harvest Management',
    shortLabel: 'Harvest',
    path: '/harvest',
    description: 'Boll opening readiness, autonomous picking schedule & yield',
    iconName: 'PackageCheck',
  },
  {
    id: 'processing',
    label: 'Sorting, Ginning & Waste',
    shortLabel: 'Processing',
    path: '/processing',
    description: 'AI sorting conveyor, 7-station ginning line & dead-plant residue routing',
    iconName: 'Factory',
    badge: '2A',
  },
  {
    id: 'traceability',
    label: 'Collection & Traceability',
    shortLabel: 'Traceability',
    path: '/traceability',
    description: 'Plot-to-bale digital passport, fiber grade & chain of custody',
    iconName: 'QrCode',
  },
  {
    id: 'analytics',
    label: 'Analytics & Simulation',
    shortLabel: 'Simulation',
    path: '/analytics',
    description: 'Lifecycle scenario modeling, water savings & yield forecasting',
    iconName: 'SlidersHorizontal',
  },
  {
    id: 'expo',
    label: 'Expo Presentation Mode',
    shortLabel: 'Expo Mode',
    path: '/expo',
    description: 'Full-screen guided lifecycle showcase for live expo demonstrations',
    iconName: 'Presentation',
    badge: 'EXPO',
  },
];
