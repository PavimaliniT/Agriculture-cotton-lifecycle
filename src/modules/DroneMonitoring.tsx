import React, { useState } from 'react';
import { Eye, Globe, Map, PlaneLanding, PlaneTakeoff, Radar } from 'lucide-react';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { GlassCard } from '../components/ui/GlassCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

type ZoneMapMode = 'ndvi' | 'maturity' | 'stress';

export const DroneMonitoring: React.FC = () => {
  const drones = useEnvirobotStore((s) => s.drones);
  const plots = useEnvirobotStore((s) => s.plots);
  const droneReports = useEnvirobotStore((s) => s.droneReports);
  const satellite = useEnvirobotStore((s) => s.satelliteIndicator);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const commandDrone = useEnvirobotStore((s) => s.commandDrone);
  const launchDroneMission = useEnvirobotStore((s) => s.launchDroneMission);
  const activeLayers = useEnvirobotStore((s) => s.activeLayers);
  const toggleLayer = useEnvirobotStore((s) => s.toggleLayer);

  const [missionDroneId, setMissionDroneId] = useState(drones[0]?.id ?? 'drn-01');
  const [missionPlotId, setMissionPlotId] = useState(plots[0]?.id ?? 'plot-a1');
  const [zoneMode, setZoneMode] = useState<ZoneMapMode>('ndvi');

  const latestReport = droneReports[0];

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Drone & Satellite Intelligence"
        subtitle="Interactive UAV plot scanning, 2cm micro-zone mapping & 10m regional satellite context"
        icon={<Radar className="h-4 w-4" />}
        actions={
          <button
            type="button"
            onClick={() => toggleLayer('droneScans')}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
              activeLayers.droneScans
                ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-700 bg-slate-800/70 text-slate-400'
            }`}
          >
            Scan Cones: {activeLayers.droneScans ? 'ON' : 'OFF'}
          </button>
        }
      />

      {/* Interactive Mission Launcher + 3D Overlay Sync */}
      <GlassCard className="p-3.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Launch Drone Scanning Mission
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['vegetationNdvi', '3D NDVI'],
                ['maturityOverlay', '3D Maturity'],
                ['stressOverlay', '3D Stress'],
              ] as const
            ).map(([layerKey, label]) => (
              <button
                key={layerKey}
                type="button"
                onClick={() => toggleLayer(layerKey)}
                className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition ${
                  activeLayers[layerKey]
                    ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-800/70 text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={missionDroneId}
            onChange={(e) => setMissionDroneId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
          >
            {drones.map((d) => (
              <option key={d.id} value={d.id}>
                {d.callsign} ({d.role})
              </option>
            ))}
          </select>

          <select
            value={missionPlotId}
            onChange={(e) => setMissionPlotId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
          >
            {plots.map((p) => (
              <option key={p.id} value={p.id}>
                Plot {p.code} — {p.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              launchDroneMission(missionDroneId, missionPlotId);
              selectEntity({ type: 'drone', id: missionDroneId });
            }}
            className="flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/20 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/30"
          >
            <PlaneTakeoff className="h-3.5 w-3.5" /> Launch Scan &amp; Track 3D
          </button>
        </div>
      </GlassCard>

      {/* Drone Fleet Telemetry */}
      <div className="space-y-2.5">
        {drones.map((drone) => {
          const isSelected = selectedEntity?.type === 'drone' && selectedEntity.id === drone.id;
          const isScanning = drone.state === 'scanning';

          return (
            <GlassCard key={drone.id} active={isSelected} className="p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-200">
                      {drone.callsign}
                    </span>
                    <StatusBadge
                      label={drone.state.toUpperCase()}
                      tone={isScanning ? 'cyan' : 'slate'}
                      pulse={isScanning}
                    />
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Sensor: {drone.sensorPayload} · Target:{' '}
                    {drone.assignedPlotId ? drone.assignedPlotId.toUpperCase() : 'Standby Pad'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => selectEntity({ type: 'drone', id: drone.id })}
                  className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
                >
                  <Eye className="h-3 w-3" /> Track in 3D
                </button>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2 font-mono text-[11px]">
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <div className="text-slate-500">Altitude</div>
                  <div className="text-slate-100">{drone.altitudeM.toFixed(1)} m</div>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <div className="text-slate-500">Battery</div>
                  <div className="text-amber-300">{drone.batteryPct.toFixed(0)}%</div>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <div className="text-slate-500">Area</div>
                  <div className="text-emerald-300">{drone.coverageHaToday} Ha</div>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <div className="text-slate-500">Mission</div>
                  <div className="text-cyan-300">{drone.missionProgressPct}%</div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-slate-800/80 pt-2.5">
                <button
                  type="button"
                  onClick={() => commandDrone(drone.id, 'launch')}
                  className="flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-200 hover:bg-cyan-500/25"
                >
                  <PlaneTakeoff className="h-3 w-3" /> Resume Patrol
                </button>
                <button
                  type="button"
                  onClick={() => commandDrone(drone.id, 'dock')}
                  className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
                >
                  <PlaneLanding className="h-3 w-3" /> Return &amp; Dock
                </button>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Field Mapping & Crop-Zone Analysis (Drone High-Res) */}
      {latestReport && (
        <GlassCard className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Map className="h-4 w-4 text-emerald-400" />
              <div>
                <div className="text-xs font-semibold text-slate-100">
                  Drone Field Mapping · Plot {latestReport.plotCode} ({latestReport.missionId})
                </div>
                <div className="font-mono text-[10px] text-slate-400">
                  2 cm/px UAV Observation · Completed {latestReport.completedAt} · {latestReport.stressHotspots} Stress Hotspots
                </div>
              </div>
            </div>

            <div className="flex gap-1">
              {(
                [
                  ['ndvi', 'NDVI'],
                  ['maturity', 'Maturity'],
                  ['stress', 'Stress'],
                ] as [ZoneMapMode, string][]
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setZoneMode(mode)}
                  className={`rounded-md px-2 py-1 text-[10px] font-medium transition ${
                    zoneMode === mode
                      ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-6 gap-1.5 rounded-lg border border-slate-800 bg-slate-950/70 p-2">
            {latestReport.zones.map((cell) => {
              let bg = 'bg-emerald-500/30 border-emerald-500/40 text-emerald-200';
              let text = `${cell.ndvi}`;
              if (zoneMode === 'maturity') {
                text = `${cell.maturityPct}%`;
                bg =
                  cell.maturityPct >= 80
                    ? 'bg-slate-100/25 border-slate-200/50 text-white'
                    : cell.maturityPct >= 55
                      ? 'bg-cyan-500/25 border-cyan-500/40 text-cyan-200'
                      : 'bg-green-500/25 border-green-500/40 text-green-200';
              } else if (zoneMode === 'stress') {
                text = `${cell.stressScore}`;
                bg =
                  cell.stressScore >= 40
                    ? 'bg-rose-500/30 border-rose-500/50 text-rose-200'
                    : cell.stressScore >= 25
                      ? 'bg-amber-500/25 border-amber-500/40 text-amber-200'
                      : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300';
              }
              return (
                <div
                  key={cell.zoneId}
                  className={`rounded border p-1.5 text-center font-mono text-[10px] ${bg}`}
                  title={`${cell.zoneId} · NDVI ${cell.ndvi} · Maturity ${cell.maturityPct}% · Stress ${cell.stressScore}`}
                >
                  <div className="text-[9px] opacity-75">{cell.zoneId}</div>
                  <div className="font-semibold">{text}</div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}

      {/* Satellite Regional Environmental Context */}
      <GlassCard className="p-4 border-l-2 border-l-cyan-400">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-cyan-400" />
            <div>
              <div className="text-xs font-semibold text-slate-100">
                Regional Satellite Indicators (Macro Context — Non-Drone)
              </div>
              <div className="font-mono text-[10px] text-slate-400">
                {satellite.provider} · {satellite.resolutionM}m Resolution · Pass {satellite.passTimestamp}
              </div>
            </div>
          </div>
          <StatusBadge label={`CLOUD ${satellite.cloudCoverPct}%`} tone="cyan" />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 font-mono text-xs sm:grid-cols-4">
          <div className="rounded-lg bg-slate-900/70 p-2">
            <div className="text-[10px] text-slate-500">Regional NDVI</div>
            <div className="text-emerald-300">{satellite.regionalNdvi}</div>
          </div>
          <div className="rounded-lg bg-slate-900/70 p-2">
            <div className="text-[10px] text-slate-500">Regional EVI</div>
            <div className="text-cyan-300">{satellite.regionalEvi}</div>
          </div>
          <div className="rounded-lg bg-slate-900/70 p-2">
            <div className="text-[10px] text-slate-500">Land Surface °C</div>
            <div className="text-amber-300">{satellite.landSurfaceTempC}°C</div>
          </div>
          <div className="rounded-lg bg-slate-900/70 p-2">
            <div className="text-[10px] text-slate-500">Soil Moisture Idx</div>
            <div className="text-slate-100">{satellite.regionalSoilMoistureIdx}</div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
