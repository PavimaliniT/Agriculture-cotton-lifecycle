import React from 'react';
import { Eye, PlaneLanding, PlaneTakeoff, Radar } from 'lucide-react';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { GlassCard } from '../components/ui/GlassCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const DroneMonitoring: React.FC = () => {
  const drones = useEnvirobotStore((s) => s.drones);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const commandDrone = useEnvirobotStore((s) => s.commandDrone);
  const activeLayers = useEnvirobotStore((s) => s.activeLayers);
  const toggleLayer = useEnvirobotStore((s) => s.toggleLayer);

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Drone Monitoring"
        subtitle="Aerial multispectral NDVI mapping, thermal canopy stress & bio-mist intervention"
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
                    Payload: {drone.sensorPayload}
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

              <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <div className="text-slate-500">Altitude</div>
                  <div className="text-slate-100">{drone.altitudeM.toFixed(1)} m</div>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <div className="text-slate-500">Battery</div>
                  <div className="text-amber-300">{drone.batteryPct.toFixed(0)}%</div>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <div className="text-slate-500">Scanned Today</div>
                  <div className="text-emerald-300">{drone.coverageHaToday} Ha</div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-slate-800/80 pt-2.5">
                <button
                  type="button"
                  onClick={() => commandDrone(drone.id, 'launch')}
                  className="flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-200 hover:bg-cyan-500/25"
                >
                  <PlaneTakeoff className="h-3 w-3" /> Launch Patrol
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
    </div>
  );
};
