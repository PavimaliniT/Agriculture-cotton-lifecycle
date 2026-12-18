export * from './farm';
export * from './fleet';
export * from './telemetry';

export type TwinLayerId =
  | 'irrigation'
  | 'moistureHeatmap'
  | 'growthStages'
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
  | 'robot'
  | 'drone'
  | 'weather_station'
  | 'charging_station'
  | 'collection_hub';

export interface SelectedEntity {
  type: SelectableEntityType;
  id: string;
}
