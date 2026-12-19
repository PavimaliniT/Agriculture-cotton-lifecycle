import React, { useState } from 'react';
import {
  Activity,
  Camera,
  ChevronDown,
  ChevronUp,
  Compass,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  RotateCcw,
  Tag,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BOLL_PROCESS_STAGES,
  CAMERA_PRESETS,
  FARM_NAVIGATION_AREAS,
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

const GLASS_PANEL_STYLE: React.CSSProperties = {
  background: 'rgba(20, 30, 25, 0.38)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  boxShadow: '0 8px 28px rgba(10, 20, 15, 0.22)',
};

export const TwinOverlayControls: React.FC<TwinOverlayControlsProps> = ({ isFullTwinRoute }) => {
  const [layersOpen, setLayersOpen] = useState(false);

  const cameraPreset = useEnvirobotStore((s) => s.cameraPreset);
  const setCameraPreset = useEnvirobotStore((s) => s.setCameraPreset);
  const navigateToFarmArea = useEnvirobotStore((s) => s.navigateToFarmArea);
  const zoomCamera = useEnvirobotStore((s) => s.zoomCamera);
  const cameraAutoFollow = useEnvirobotStore((s) => s.cameraAutoFollow);
  const setCameraAutoFollow = useEnvirobotStore((s) => s.setCameraAutoFollow);
  const activeLayers = useEnvirobotStore((s) => s.activeLayers);
  const toggleLayer = useEnvirobotStore((s) => s.toggleLayer);
  const twinStageExpanded = useEnvirobotStore((s) => s.twinStageExpanded);
  const setTwinStageExpanded = useEnvirobotStore((s) => s.setTwinStageExpanded);
  const inspectorPanelOpen = useEnvirobotStore((s) => s.inspectorPanelOpen);
  const toggleInspectorPanel = useEnvirobotStore((s) => s.toggleInspectorPanel);
  const showFpsHud = useEnvirobotStore((s) => s.showFpsHud);
  const toggleFpsHud = useEnvirobotStore((s) => s.toggleFpsHud);
  const fpsStats = useEnvirobotStore((s) => s.fpsStats);

  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const plots = useEnvirobotStore((s) => s.plots);
  const plants = useEnvirobotStore((s) => s.plants);
  const iotSensors = useEnvirobotStore((s) => s.iotSensors);
  const robots = useEnvirobotStore((s) => s.robots);
  const activeRobotId = useEnvirobotStore((s) => s.activeRobotId);
  const drones = useEnvirobotStore((s) => s.drones);
  const weatherStations = useEnvirobotStore((s) => s.weatherStations);
  const chargingStation = useEnvirobotStore((s) => s.chargingStation);
  const collectionHub = useEnvirobotStore((s) => s.collectionHub);
  const processing = useEnvirobotStore((s) => s.processing);
  const processWalkthrough = useEnvirobotStore((s) => s.processWalkthrough);

  const activeRobot = robots.find((r) => r.id === activeRobotId) ?? robots[0];
  const currentStage = BOLL_PROCESS_STAGES[processWalkthrough.stageIndex] ?? BOLL_PROCESS_STAGES[0];
  const targetPlant =
    plants.find((p) => p.id === activeRobot?.targetPlantId) ??
    plants.find((p) => p.openBolls > 0) ??
    plants[0];

  const renderSelectedInspector = () => {
    if (!selectedEntity) {
      return (
        <div className="text-[11px] text-slate-100/90">
          Select any plot, plant, sensor, robot, or processing station in 3D to inspect details.
        </div>
      );
    }

    if (selectedEntity.type === 'plant') {
      const plant = plants.find((pl) => pl.id === selectedEntity.id);
      if (!plant) return null;
      const stageMeta = GROWTH_STAGE_META[plant.stage];
      const anomalyMeta = PLANT_ANOMALY_META[plant.anomaly];
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-emerald-200">
              PLANT R{plant.row + 1}·C{plant.col + 1} ({plant.plotId.toUpperCase()})
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-white/70 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-0.5 text-[11px] text-white/85">
            Stage: <span className="font-semibold text-white">{stageMeta.label}</span>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 font-mono text-[10px]">
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Bolls O/U/D</div>
              <div className="font-semibold text-white">
                {plant.openBolls}/{plant.unopenedBolls}/{plant.damagedBolls}
              </div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Readiness</div>
              <div className="font-semibold text-emerald-200">{plant.maturityPct}%</div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Health</div>
              <div className="truncate font-semibold text-amber-200">
                {plant.anomaly === 'none' ? 'Healthy' : anomalyMeta.label}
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
            <span className="font-mono text-xs font-bold text-emerald-200">
              PLOT {plot.code} · {plot.name}
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-white/70 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-0.5 flex items-center justify-between text-[10px] text-white/80">
            <span>
              {plot.areaHectares} Ha · {plantCount} Plants
            </span>
            <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono uppercase text-emerald-200">
              {plot.status}
            </span>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 font-mono text-[10px]">
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Stage</div>
              <div className="font-semibold text-white">{meta.shortLabel}</div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Maturity</div>
              <div className="font-semibold text-emerald-200">{plot.harvestReadinessPct}%</div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Moisture</div>
              <div className="font-semibold text-sky-200">{plot.soil.moisturePct}%</div>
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
            <span className="font-mono text-xs font-bold text-sky-200">
              {sensor.code} · {sensor.name}
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-white/70 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-0.5 text-[10px] text-white/80">{sensor.locationLabel}</div>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5 font-mono text-[10px]">
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Reading</div>
              <div className="font-semibold text-emerald-200">{sensor.primaryReading}</div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Detail</div>
              <div className="font-semibold text-white">{sensor.secondaryReading}</div>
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
            <span className="font-mono text-xs font-bold text-sky-200">
              IRRIGATION PUMP &amp; PIPELINE
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-white/70 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-0.5 text-[10px] text-white/85">
            Active Zones: {activeIrrPlots.length > 0 ? activeIrrPlots.join(', ') : 'Standby'}
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 font-mono text-[10px]">
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Flow</div>
              <div className="font-semibold text-sky-200">142 L/m</div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Pressure</div>
              <div className="font-semibold text-white">2.4 bar</div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Reservoir</div>
              <div className="font-semibold text-emerald-200">88%</div>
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
            <span className="font-mono text-xs font-bold text-emerald-200">
              {station.stationNumber}. {station.machineTitle}
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-white/70 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-0.5 text-[10px] text-white/85">{station.explanation}</div>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 font-mono text-[10px]">
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">In / Out</div>
              <div className="font-semibold text-emerald-200">
                {station.inputKg.toFixed(0)}→{station.outputKg.toFixed(0)} kg
              </div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Waste</div>
              <div className="font-semibold text-amber-200">
                {station.impuritiesRemovedKg.toFixed(1)} kg
              </div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">MC / State</div>
              <div className="uppercase font-semibold text-sky-200">
                {station.moisturePct}% · {station.operationalState}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'compost_unit') {
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-emerald-200">
              COMPOST &amp; RESIDUE UNIT
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-white/70 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5 font-mono text-[10px]">
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Composted</div>
              <div className="font-semibold text-emerald-200">
                {processing.compostedResidueKg.toFixed(1)} kg
              </div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Segregated</div>
              <div className="font-semibold text-rose-200">
                {processing.segregatedDiseasedKg.toFixed(1)} kg
              </div>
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
            <span className="font-mono text-xs font-bold text-emerald-200">{robot.callsign}</span>
            <button onClick={() => selectEntity(null, false)} className="text-white/70 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-0.5 text-[10px] text-white/85">{robot.movementStatus}</div>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 font-mono text-[10px]">
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Pos (X,Z)</div>
              <div className="font-semibold text-white">
                {robot.position[0].toFixed(1)}, {robot.position[2].toFixed(1)}
              </div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Arm</div>
              <div className="font-semibold text-sky-200">{Math.round(robot.armHeight * 100)}%</div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Battery</div>
              <div className="font-semibold text-amber-200">{Math.round(robot.batteryPct)}%</div>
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
            <span className="font-mono text-xs font-bold text-sky-200">{drone.callsign}</span>
            <button onClick={() => selectEntity(null, false)} className="text-white/70 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 font-mono text-[10px]">
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">State</div>
              <div className="capitalize font-semibold text-emerald-200">{drone.state}</div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Alt</div>
              <div className="font-semibold text-white">{drone.altitudeM.toFixed(1)} m</div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Battery</div>
              <div className="font-semibold text-amber-200">{Math.round(drone.batteryPct)}%</div>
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
            <span className="font-mono text-xs font-bold text-sky-200">{ws.name}</span>
            <button onClick={() => selectEntity(null, false)} className="text-white/70 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 font-mono text-[10px]">
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Temp</div>
              <div className="font-semibold text-amber-200">{ws.airTempC}°C</div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">RH</div>
              <div className="font-semibold text-sky-200">{ws.humidityPct}%</div>
            </div>
            <div className="rounded-lg bg-black/25 p-1.5">
              <div className="text-white/60">Wind</div>
              <div className="font-semibold text-white">{ws.windSpeedKmh} km/h</div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'charging_station') {
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-emerald-200">
              {chargingStation.name}
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-white/70 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 font-mono text-[10px] text-white/90">
            Solar {chargingStation.solarOutputKw} kW · Bays {chargingStation.baysOccupied}/
            {chargingStation.baysTotal} · Reserve {chargingStation.gridReservePct}%
          </div>
        </div>
      );
    }

    return (
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-emerald-200">{collectionHub.name}</span>
          <button onClick={() => selectEntity(null, false)} className="text-white/70 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-1.5 font-mono text-[10px] text-white/90">
          Stored {collectionHub.currentLoadKg.toLocaleString()} kg · {collectionHub.activeLots} Active Lots
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Top Floating Camera Presets, Zoom & Layers Bar */}
      <div className="pointer-events-none absolute inset-x-2 top-2 z-30 flex flex-wrap items-center justify-between gap-1">
        <div className="pointer-events-auto flex max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto rounded-xl border border-slate-200 bg-white/92 p-1 shadow-md whitespace-nowrap">
          <span className="hidden items-center gap-1 px-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:flex">
            <Camera className="h-3 w-3 text-emerald-700" />
            Cam
          </span>
          {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((presetKey) => {
            const preset = CAMERA_PRESETS[presetKey];
            const active = cameraPreset === presetKey;
            return (
              <button
                key={presetKey}
                type="button"
                onClick={() => setCameraPreset(presetKey)}
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium transition ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            );
          })}

          <div className="ml-0.5 flex items-center gap-1 border-l border-slate-200 pl-1">
            <MapPin className="h-3 w-3 text-emerald-700" />
            <select
              aria-label="Travel to Farm Zone"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) navigateToFarmArea(e.target.value);
              }}
              className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700"
            >
              <option value="" disabled>
                12 Farm Zones...
              </option>
              {FARM_NAVIGATION_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1">
          {/* Manual Camera Zoom, Reset & Opt-In Follow */}
          <div className="flex items-center gap-0.5 rounded-xl border border-slate-200 bg-white/92 p-0.5 shadow-md">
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
              title="Reset Camera View"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setCameraAutoFollow(!cameraAutoFollow)}
              className={`ml-0.5 flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                cameraAutoFollow
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="Enable or disable automatic camera focus when clicking objects"
            >
              <Compass className="h-3 w-3" />
              <span>{cameraAutoFollow ? 'Follow ON' : 'Follow OFF'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={toggleFpsHud}
            className={`flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-mono text-[11px] font-semibold shadow-md backdrop-blur-md transition ${
              showFpsHud
                ? 'border-emerald-700 bg-emerald-700 text-white'
                : 'border-slate-200 bg-white/92 text-slate-800 hover:border-emerald-500'
            }`}
            title="Toggle FPS & Draw-Call Performance Monitor"
          >
            <Activity className="h-3.5 w-3.5" />
            <span>{showFpsHud ? `${fpsStats.fps} FPS (${fpsStats.frameMs}ms)` : 'FPS'}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleLayer('hudMarkers')}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-md backdrop-blur-md transition ${
              activeLayers.hudMarkers
                ? 'border-emerald-700 bg-emerald-700 text-white'
                : 'border-slate-200 bg-white/92 text-slate-800 hover:border-emerald-500'
            }`}
            title="Toggle 3D floating labels on or off"
          >
            <Tag className="h-3.5 w-3.5" />
            <span>Labels: {activeLayers.hudMarkers ? 'ON' : 'OFF'}</span>
          </button>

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

      {/* Bottom-Left Transparent Collapsible Glass Panel + Minimap */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-end justify-between gap-2">
        <div className="pointer-events-auto transition-all duration-300">
          {!inspectorPanelOpen ? (
            <button
              type="button"
              onClick={toggleInspectorPanel}
              style={GLASS_PANEL_STYLE}
              className="flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white transition-all hover:scale-[1.02]"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>
                Step {currentStage.stepNumber}/{BOLL_PROCESS_STAGES.length} · {currentStage.shortName}
              </span>
              <ChevronUp className="h-3.5 w-3.5 text-white/80" />
            </button>
          ) : (
            <div
              style={GLASS_PANEL_STYLE}
              className="w-72 sm:w-80 rounded-2xl p-3 text-white transition-all duration-300"
            >
              {/* Panel Header + Collapse Toggle */}
              <div className="mb-2 flex items-center justify-between border-b border-white/15 pb-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Step {currentStage.stepNumber}/{BOLL_PROCESS_STAGES.length} · {currentStage.name}
                </div>
                <button
                  type="button"
                  onClick={toggleInspectorPanel}
                  className="flex items-center gap-0.5 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-white/90 hover:bg-white/20"
                  title="Collapse bottom-left panel"
                >
                  <span>Hide</span>
                  <ChevronDown className="h-3 w-3" />
                </button>
              </div>

              {/* Live Process Status Strip */}
              <div className="mb-2 grid grid-cols-3 gap-1.5 rounded-xl bg-black/25 p-2 font-mono text-[10px]">
                <div>
                  <div className="text-white/60">Picked / Rem</div>
                  <div className="font-semibold text-emerald-200">
                    {activeRobot?.bollsPickedSession ?? 0} / {targetPlant?.openBolls ?? 0}
                  </div>
                </div>
                <div>
                  <div className="text-white/60">Acc / Rej (kg)</div>
                  <div className="font-semibold text-white">
                    {processing.acceptedCottonKg.toFixed(0)} / {processing.rejectedCottonKg.toFixed(0)}
                  </div>
                </div>
                <div>
                  <div className="text-white/60">Rover Status</div>
                  <div className="truncate font-semibold text-sky-200">
                    {activeRobot?.movementStatus ?? 'Stationary'}
                  </div>
                </div>
              </div>

              {/* Contextual Selected Entity Inspector */}
              {renderSelectedInspector()}
            </div>
          )}
        </div>

        <div className="flex items-end gap-2">
          {showFpsHud && (
            <div className="rounded-xl border border-emerald-700 bg-slate-900/90 px-2.5 py-1 font-mono text-[10px] text-emerald-300 shadow-md">
              {fpsStats.fps} FPS · {fpsStats.frameMs}ms · Calls: {fpsStats.drawCalls} · Tris:{' '}
              {Math.round(fpsStats.triangles / 1000)}k
            </div>
          )}
          <div className="hidden rounded-xl border border-slate-200 bg-white/90 px-2.5 py-1 font-mono text-[10px] text-slate-700 shadow-md backdrop-blur-md xl:block">
            Arrows: Walk Farm · Mouse: Orbit/Zoom · Home: Reset · Esc: Free
          </div>
          <div className="hidden sm:block">
            <FarmMinimap />
          </div>
        </div>
      </div>
    </>
  );
};
