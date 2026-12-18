import React, { useState } from 'react';
import { Camera, Layers, Maximize2, Minimize2, X } from 'lucide-react';
import { CAMERA_PRESETS, GROWTH_STAGE_META, TWIN_LAYERS } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { CameraPresetId } from '../../types';

interface TwinOverlayControlsProps {
  isFullTwinRoute: boolean;
}

export const TwinOverlayControls: React.FC<TwinOverlayControlsProps> = ({ isFullTwinRoute }) => {
  const [layersOpen, setLayersOpen] = useState(false);

  const cameraPreset = useEnvirobotStore((s) => s.cameraPreset);
  const setCameraPreset = useEnvirobotStore((s) => s.setCameraPreset);
  const activeLayers = useEnvirobotStore((s) => s.activeLayers);
  const toggleLayer = useEnvirobotStore((s) => s.toggleLayer);
  const twinStageExpanded = useEnvirobotStore((s) => s.twinStageExpanded);
  const setTwinStageExpanded = useEnvirobotStore((s) => s.setTwinStageExpanded);

  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const plots = useEnvirobotStore((s) => s.plots);
  const plants = useEnvirobotStore((s) => s.plants);
  const robots = useEnvirobotStore((s) => s.robots);
  const drones = useEnvirobotStore((s) => s.drones);
  const weatherStations = useEnvirobotStore((s) => s.weatherStations);
  const chargingStation = useEnvirobotStore((s) => s.chargingStation);
  const collectionHub = useEnvirobotStore((s) => s.collectionHub);

  const renderSelectedInspector = () => {
    if (!selectedEntity) return null;

    if (selectedEntity.type === 'plant') {
      const plant = plants.find((pl) => pl.id === selectedEntity.id);
      if (!plant) return null;
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-emerald-300">
              PLANT R{plant.row + 1}·C{plant.col + 1} ({plant.plotId.toUpperCase()})
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div>
              <div className="text-slate-500">Open Bolls</div>
              <div className="text-slate-100">{plant.openBolls}</div>
            </div>
            <div>
              <div className="text-slate-500">Immature</div>
              <div className="text-amber-300">{plant.unopenedBolls}</div>
            </div>
            <div>
              <div className="text-slate-500">CV Conf.</div>
              <div className="text-emerald-300">{plant.cvConfidencePct}%</div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'plot') {
      const plot = plots.find((p) => p.id === selectedEntity.id);
      if (!plot) return null;
      const meta = GROWTH_STAGE_META[plot.growthStage];
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-emerald-300">
              PLOT {plot.code} · {plot.name}
            </span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div>
              <div className="text-slate-500">Stage</div>
              <div className="text-slate-100">{meta.shortLabel}</div>
            </div>
            <div>
              <div className="text-slate-500">Moisture</div>
              <div className="text-cyan-300">{plot.soil.moisturePct}%</div>
            </div>
            <div>
              <div className="text-slate-500">NDVI</div>
              <div className="text-emerald-300">{plot.ndvi.toFixed(2)}</div>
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
            <span className="font-mono text-xs font-bold text-cyan-300">{robot.callsign}</span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div>
              <div className="text-slate-500">Role</div>
              <div className="capitalize text-slate-100">{robot.role}</div>
            </div>
            <div>
              <div className="text-slate-500">State</div>
              <div className="capitalize text-emerald-300">{robot.state}</div>
            </div>
            <div>
              <div className="text-slate-500">Battery</div>
              <div className="text-amber-300">{Math.round(robot.batteryPct)}%</div>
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
            <span className="font-mono text-xs font-bold text-cyan-300">{drone.callsign}</span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div>
              <div className="text-slate-500">State</div>
              <div className="capitalize text-emerald-300">{drone.state}</div>
            </div>
            <div>
              <div className="text-slate-500">Altitude</div>
              <div className="text-slate-100">{drone.altitudeM.toFixed(1)} m</div>
            </div>
            <div>
              <div className="text-slate-500">Battery</div>
              <div className="text-amber-300">{Math.round(drone.batteryPct)}%</div>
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
            <span className="font-mono text-xs font-bold text-sky-300">{ws.name}</span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div>
              <div className="text-slate-500">Temp</div>
              <div className="text-amber-300">{ws.airTempC}°C</div>
            </div>
            <div>
              <div className="text-slate-500">RH</div>
              <div className="text-cyan-300">{ws.humidityPct}%</div>
            </div>
            <div>
              <div className="text-slate-500">Wind</div>
              <div className="text-slate-100">{ws.windSpeedKmh} km/h</div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEntity.type === 'charging_station') {
      return (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-cyan-300">{chargingStation.name}</span>
            <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-slate-300">
            Solar {chargingStation.solarOutputKw} kW · Bays {chargingStation.baysOccupied}/{chargingStation.baysTotal}
          </div>
        </div>
      );
    }

    return (
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-slate-100">{collectionHub.name}</span>
          <button onClick={() => selectEntity(null, false)} className="text-slate-400 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-1.5 font-mono text-[11px] text-slate-300">
          Load {collectionHub.currentLoadKg.toLocaleString()} / {collectionHub.capacityKg.toLocaleString()} kg · {collectionHub.activeLots} Active Lots
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Top Floating Camera Presets & Layers Bar */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-xl border border-slate-800/90 bg-[#050b12]/85 p-1 backdrop-blur-md">
          <span className="flex items-center gap-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <Camera className="h-3 w-3 text-emerald-400" />
            View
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
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <div className="relative">
            <button
              type="button"
              onClick={() => setLayersOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800/90 bg-[#050b12]/85 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-cyan-500/50"
            >
              <Layers className="h-3.5 w-3.5 text-cyan-400" />
              <span>Twin Layers</span>
            </button>

            {layersOpen && (
              <div className="absolute right-0 mt-1.5 w-60 rounded-xl border border-slate-700/80 bg-[#071019]/95 p-2 shadow-2xl backdrop-blur-md">
                {TWIN_LAYERS.map((layer) => (
                  <label
                    key={layer.id}
                    className="flex cursor-pointer items-start gap-2 rounded-lg p-1.5 hover:bg-slate-800/60"
                  >
                    <input
                      type="checkbox"
                      checked={activeLayers[layer.id]}
                      onChange={() => toggleLayer(layer.id)}
                      className="mt-0.5 accent-emerald-500"
                    />
                    <div>
                      <div className="text-xs font-medium text-slate-100">{layer.label}</div>
                      <div className="text-[10px] text-slate-400">{layer.description}</div>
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
              className="flex items-center gap-1 rounded-xl border border-slate-800/90 bg-[#050b12]/85 px-2.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-emerald-500/50"
              title={twinStageExpanded ? 'Split Command View' : 'Expand 3D Digital Twin'}
            >
              {twinStageExpanded ? (
                <Minimize2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 text-emerald-400" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Bottom-Left Selected Entity Pin & Navigation Hint */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-end justify-between gap-2">
        {selectedEntity ? (
          <div className="pointer-events-auto w-72 rounded-xl border border-emerald-500/35 bg-[#050b12]/90 p-3 backdrop-blur-md shadow-xl">
            {renderSelectedInspector()}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-800/80 bg-[#050b12]/75 px-3 py-1.5 text-[11px] text-slate-400 backdrop-blur-md">
            Click any plot, rover, drone, or station in 3D to inspect &amp; focus
          </div>
        )}

        <div className="hidden rounded-xl border border-slate-800/80 bg-[#050b12]/75 px-3 py-1.5 font-mono text-[10px] text-slate-400 backdrop-blur-md sm:block">
          Drag: Orbit · Right-Drag: Pan · Scroll: Zoom
        </div>
      </div>
    </>
  );
};
