import React, { useState } from 'react';
import {
  Camera,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  GROWTH_STAGE_META,
  PLANT_ANOMALY_META,
  TWIN_LAYERS,
} from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { CameraPresetId } from '../../types';
import { FarmMinimap } from './FarmMinimap';

interface TwinOverlayControlsProps {
  isFullTwinRoute: boolean;
}

export const TwinOverlayControls: React.FC<TwinOverlayControlsProps> = ({ isFullTwinRoute }) => {
  const [layersOpen, setLayersOpen] = useState(false);

  const cameraPreset = useEnvirobotStore((s) => s.cameraPreset);
  const setCameraPreset = useEnvirobotStore((s) => s.setCameraPreset);
  const zoomCamera = useEnvirobotStore((s) => s.zoomCamera);
  const activeLayers = useEnvirobotStore((s) => s.activeLayers);
  const toggleLayer = useEnvirobotStore((s) => s.toggleLayer);
  const twinStageExpanded = useEnvirobotStore((s) => s.twinStageExpanded);
  const setTwinStageExpanded = useEnvirobotStore((s) => s.setTwinStageExpanded);

  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const plots = useEnvirobotStore((s) => s.plots);
  const plants = useEnvirobotStore((s) => s.plants);
  const iotSensors = useEnvirobotStore((s) => s.iotSensors);
  const robots = useEnvirobotStore((s) => s.robots);
  const drones = useEnvirobotStore((s) => s.drones);
  const weatherStations = useEnvirobotStore((s) => s.weatherStations);
  const chargingStation = useEnvirobotStore((s) => s.chargingStation);
  const collectionHub = useEnvirobotStore((s) => s.collectionHub);
  const processing = useEnvirobotStore((s) => s.processing);

  const renderSelectedInspector = () => {
    if (!selectedEntity) return null;

    if (selectedEntity.type === 'plant') {
      const plant = plants.find((pl) => pl.id === selectedEntity.id);
      if (!plant) return null;
      const stageMeta = GROWTH_STAGE_META[plant.stage];
      const anomalyMeta = PLANT_ANOMALY_META[plant.anomaly];
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-emerald-800">
              PLANT R{plant.row + 1}·C{plant.col + 1} ({plant.plotId.toUpperCase()})
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1 text-[11px] font-medium text-slate-600">
            Stage: <span className="text-slate-900">{stageMeta.label}</span>
            {plant.isDeadPlant && (
              <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                {plant.residueStatus.replace(/_/g, ' ').toUpperCase()}
              </span>
            )}
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Bolls (O/U/Dmg/Dry)</div>
              <div className="font-semibold text-slate-900">
                {plant.openBolls}/{plant.unopenedBolls}/{plant.damagedBolls}/{plant.driedBolls}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Readiness</div>
              <div className="font-semibold text-emerald-700">{plant.maturityPct}%</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Health</div>
              <div className="truncate font-semibold" style={{ color: anomalyMeta.color }}>
                {plant.anomaly === 'none' ? 'Healthy' : 'Watch'}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'plot') {
      const plot = plots.find((p) => p.id === selectedEntity.id);
      if (!plot) return null;
      const meta = GROWTH_STAGE_META[plot.growthStage];
      const plantCount = plants.filter((pl) => pl.plotId === plot.id).length;
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-emerald-800">
              PLOT {plot.code} · {plot.name}
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-600">
            <span>
              {plot.areaHectares} Ha · {plantCount} Cotton Plants
            </span>
            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-800">
              {plot.status}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Growth Stage</div>
              <div className="font-semibold text-slate-900">{meta.shortLabel}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Maturity</div>
              <div className="font-semibold text-emerald-700">{plot.harvestReadinessPct}%</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Soil Moisture</div>
              <div className="font-semibold text-sky-700">{plot.soil.moisturePct}%</div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'iot_sensor') {
      const sensor = iotSensors.find((s) => s.id === selectedEntity.id);
      if (!sensor) return null;
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-sky-800">
              {sensor.code} · {sensor.name}
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1 text-[11px] text-slate-600">{sensor.locationLabel}</div>
          <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Live Reading</div>
              <div className="font-semibold text-emerald-700">{sensor.primaryReading}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Status / Detail</div>
              <div className="font-semibold text-slate-800">{sensor.secondaryReading}</div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'robot') {
      const robot = robots.find((r) => r.id === selectedEntity.id);
      if (!robot) return null;
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-emerald-800">{robot.callsign}</span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1 text-[11px] text-slate-600">{robot.currentTaskLabel}</div>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Role</div>
              <div className="capitalize font-semibold text-slate-900">{robot.role}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">State</div>
              <div className="capitalize font-semibold text-emerald-700">
                {robot.state.replace(/_/g, ' ')}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Battery</div>
              <div className="font-semibold text-amber-700">{Math.round(robot.batteryPct)}%</div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'drone') {
      const drone = drones.find((d) => d.id === selectedEntity.id);
      if (!drone) return null;
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-sky-800">{drone.callsign}</span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">State</div>
              <div className="capitalize font-semibold text-emerald-700">{drone.state}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Altitude</div>
              <div className="font-semibold text-slate-900">{drone.altitudeM.toFixed(1)} m</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Battery</div>
              <div className="font-semibold text-amber-700">{Math.round(drone.batteryPct)}%</div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'weather_station') {
      const ws = weatherStations.find((w) => w.id === selectedEntity.id);
      if (!ws) return null;
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-sky-800">{ws.name}</span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Temp</div>
              <div className="font-semibold text-amber-700">{ws.airTempC}°C</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">RH</div>
              <div className="font-semibold text-sky-700">{ws.humidityPct}%</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Wind</div>
              <div className="font-semibold text-slate-900">{ws.windSpeedKmh} km/h</div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'irrigation_system') {
      const activeIrrPlots = plots
        .filter(
          (p) =>
            p.irrigationMode === 'active' ||
            (p.irrigationMode === 'auto' && p.soil.moisturePct < p.targetMoisturePct - 2)
        )
        .map((p) => p.code);
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-sky-800">
              IRRIGATION PUMP &amp; PIPE NETWORK
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1 text-[11px] text-slate-600">
            Active Drip Plots:{' '}
            <span className="font-semibold text-sky-800">
              {activeIrrPlots.length > 0 ? activeIrrPlots.join(', ') : 'Standby'}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Flow Rate</div>
              <div className="font-semibold text-sky-700">142 L/m</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Pressure</div>
              <div className="font-semibold text-slate-900">2.4 bar</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Reservoir</div>
              <div className="font-semibold text-emerald-700">88%</div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'processing_station') {
      const station = processing.stations.find((st) => st.id === selectedEntity.id);
      if (!station) return null;
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-emerald-800">
              {station.name}
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1 text-[11px] text-slate-600">{station.description}</div>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">State</div>
              <div className="uppercase font-semibold text-emerald-700">
                {station.operationalState}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Quantity</div>
              <div className="font-semibold text-sky-700">
                {station.quantityAtStationKg.toFixed(1)} kg
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Rate</div>
              <div className="font-semibold text-slate-900">{station.throughputKgHr} kg/h</div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'compost_unit') {
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-emerald-800">
              COMPOST &amp; RESIDUE SEGREGATION UNIT
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Composted Healthy</div>
              <div className="font-semibold text-emerald-700">
                {processing.compostedResidueKg.toFixed(1)} kg
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Diseased Segregated</div>
              <div className="font-semibold text-rose-700">
                {processing.segregatedDiseasedKg.toFixed(1)} kg
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'charging_station') {
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-emerald-800">
              {chargingStation.name}
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Solar Output</div>
              <div className="font-semibold text-emerald-700">{chargingStation.solarOutputKw} kW</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Docks</div>
              <div className="font-semibold text-sky-700">
                {chargingStation.baysOccupied}/{chargingStation.baysTotal} Busy
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <div className="text-[9px] text-slate-500">Reserve</div>
              <div className="font-semibold text-slate-900">{chargingStation.gridReservePct}%</div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-emerald-800">{collectionHub.name}</span>
          <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-slate-700">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
          <div className="rounded-lg bg-slate-50 p-1.5">
            <div className="text-[9px] text-slate-500">Stored Lint</div>
            <div className="font-semibold text-emerald-700">
              {collectionHub.currentLoadKg.toLocaleString()} kg
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-1.5">
            <div className="text-[9px] text-slate-500">Active Lots</div>
            <div className="font-semibold text-sky-700">{collectionHub.activeLots} Bales</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-1.5">
            <div className="text-[9px] text-slate-500">Chamber RH</div>
            <div className="font-semibold text-slate-900">
              {collectionHub.storageEnv.chamberHumidityPct}%
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Top Floating Camera Presets, Zoom & Layers Bar */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-30 flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white/92 p-1 shadow-md backdrop-blur-md">
          <span className="flex items-center gap-1 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <Camera className="h-3 w-3 text-emerald-700" />
            Camera
          </span>
          {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((presetKey) => {
            const preset = CAMERA_PRESETS[presetKey];
            const active = cameraPreset === presetKey;
            return (
              <button
                key={presetKey}
                type="button"
                onClick={() => setCameraPreset(presetKey)}
                className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          {/* Zoom & Reset Controls */}
          <div className="flex items-center gap-0.5 rounded-xl border border-slate-200 bg-white/92 p-1 shadow-md backdrop-blur-md">
            <button
              type="button"
              onClick={() => zoomCamera(0.78)}
              className="rounded-lg p-1 text-slate-700 hover:bg-slate-100 hover:text-emerald-700"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => zoomCamera(1.25)}
              className="rounded-lg p-1 text-slate-700 hover:bg-slate-100 hover:text-emerald-700"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setCameraPreset('isometric')}
              className="rounded-lg p-1 text-slate-700 hover:bg-slate-100 hover:text-emerald-700"
              title="Reset Isometric View"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Digital Twin Visualization Controls */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLayersOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/92 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-md backdrop-blur-md transition hover:border-emerald-500"
            >
              <Layers className="h-3.5 w-3.5 text-emerald-700" />
              <span>Twin Layers</span>
            </button>

            {layersOpen && (
              <div className="absolute right-0 mt-1.5 max-h-80 w-64 overflow-y-auto rounded-xl border border-slate-200 bg-white/95 p-2 shadow-xl backdrop-blur-md">
                {TWIN_LAYERS.map((layer) => (
                  <label
                    key={layer.id}
                    className="flex cursor-pointer items-start gap-2 rounded-lg p-1.5 hover:bg-emerald-50/70"
                  >
                    <input
                      type="checkbox"
                      checked={activeLayers[layer.id]}
                      onChange={() => toggleLayer(layer.id)}
                      className="mt-0.5 accent-emerald-700"
                    />
                    <div>
                      <div className="text-xs font-semibold text-slate-800">{layer.label}</div>
                      <div className="text-[10px] text-slate-500">{layer.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {!isFullTwinRoute && (
            <button
              type="button"
              onClick={() => setTwinStageExpanded(!twinStageExpanded)}
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/92 px-2.5 py-1.5 text-xs font-medium text-slate-800 shadow-md backdrop-blur-md transition hover:border-emerald-500"
              title={twinStageExpanded ? 'Split Command View' : 'Expand 3D Digital Twin'}
            >
              {twinStageExpanded ? (
                <Minimize2 className="h-3.5 w-3.5 text-emerald-700" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 text-emerald-700" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Bottom Selected Entity Inspector & Farm Minimap */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-end justify-between gap-2">
        {selectedEntity ? (
          <div className="pointer-events-auto w-72 sm:w-80 rounded-xl border border-emerald-200 bg-white/95 p-3 shadow-xl backdrop-blur-md">
            {renderSelectedInspector()}
          </div>
        ) : (
          <div className="hidden sm:block rounded-xl border border-slate-200 bg-white/90 px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow-md backdrop-blur-md">
            Click any plot, cotton plant, IoT sensor, rover, or drone in 3D to inspect
          </div>
        )}

        <div className="flex items-end gap-2">
          <div className="hidden rounded-xl border border-slate-200 bg-white/90 px-2.5 py-1 font-mono text-[10px] text-slate-600 shadow-md backdrop-blur-md xl:block">
            Orbit: Left-Drag · Pan: Right-Drag · Zoom: Scroll
          </div>
          <div className="hidden sm:block">
            <FarmMinimap />
          </div>
        </div>
      </div>
    </>
  );
};
