export * from './farm';
export * from './fleet';
export * from './telemetry';

export type TwinLayerId =
  | 'plotBoundaries'
  | 'soilSensors'
  | 'irrigation'
  | 'moistureHeatmap'
  | 'growthStages'
  | 'maturityOverlay'
  | 'vegetationNdvi'
  | 'stressOverlay'
  | 'droneScans'
  | 'robotPaths'
  | 'collectionPoints'
  | 'hudMarkers';

export type CameraPresetId =
  | 'isometric'
  | 'top_down'
  | 'overview'
  | 'north_plots'
  | 'south_plots'
  | 'charging_hub'
  | 'drone_pad'
  | 'collection_hub'
  | 'processing_plant';

export type SelectableEntityType =
  | 'plot'
  | 'plant'
  | 'boll'
  | 'iot_sensor'
  | 'irrigation_system'
  | 'processing_station'
  | 'compost_unit'
  | 'robot'
  | 'drone'
  | 'weather_station'
  | 'charging_station'
  | 'collection_hub';

export interface SelectedEntity {
  type: SelectableEntityType;
  id: string;
}
