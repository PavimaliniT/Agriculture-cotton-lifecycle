export * from './farm';
export * from './fleet';
export * from './telemetry';

export type TwinLayerId =
  | 'irrigation'
  | 'moistureHeatmap'
  | 'growthStages'
  | 'maturityOverlay'
  | 'vegetationNdvi'
  | 'stressOverlay'
  | 'droneScans'
  | 'robotPaths'
  | 'hudMarkers';

export type CameraPresetId =
  | 'overview'
  | 'north_plots'
  | 'south_plots'
  | 'charging_hub'
  | 'drone_pad'
  | 'collection_hub';

export type SelectableEntityType =
  | 'plot'
  | 'plant'
  | 'robot'
  | 'drone'
  | 'weather_station'
  | 'charging_station'
  | 'collection_hub';

export interface SelectedEntity {
  type: SelectableEntityType;
  id: string;
}
