import React from 'react';
import { Compass, Crosshair } from 'lucide-react';
import { GROWTH_STAGE_META } from '../config/sceneConfig';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { CottonGrowthStage } from '../types';
import { GlassCard } from '../components/ui/GlassCard';

export const DigitalTwinExplorer: React.FC = () => {
  const plots = useEnvirobotStore((s) => s.plots);
  const robots = useEnvirobotStore((s) => s.robots);
  const drones = useEnvirobotStore((s) => s.drones);
  const iotSensors = useEnvirobotStore((s) => s.iotSensors);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);

  return (
    <div className="space-y-3">
      <GlassCard className="p-3 bg-white/95">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
          <Compass className="h-4 w-4" />
          <span>3D Digital Twin Navigator</span>
        </div>
        <p className="mt-1 text-[11px] text-slate-600">
          Select any plot, sensor, rover, or drone below or directly in the 3D scene.
        </p>

        <div className="mt-3 space-y-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Cotton Plots
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {plots.map((plot) => {
              const active = selectedEntity?.type === 'plot' && selectedEntity.id === plot.id;
              return (
                <button
                  key={plot.id}
                  type="button"
                  onClick={() => selectEntity({ type: 'plot', id: plot.id })}
                  className={`flex items-center justify-between rounded-lg border px-2 py-1.5 font-mono text-[11px] transition ${
                    active
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-500'
                  }`}
                >
                  <span>Plot {plot.code}</span>
                  <Crosshair className="h-3 w-3 opacity-75" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Autonomous Fleet &amp; IoT
          </div>
          <div className="space-y-1">
            {robots.map((r) => {
              const active = selectedEntity?.type === 'robot' && selectedEntity.id === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectEntity({ type: 'robot', id: r.id })}
                  className={`flex w-full items-center justify-between rounded-lg border px-2 py-1 font-mono text-[11px] transition ${
                    active
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-500'
                  }`}
                >
                  <span>{r.callsign}</span>
                  <span className={active ? 'text-emerald-100' : 'text-emerald-700'}>
                    {Math.round(r.batteryPct)}%
                  </span>
                </button>
              );
            })}
            {drones.map((d) => {
              const active = selectedEntity?.type === 'drone' && selectedEntity.id === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => selectEntity({ type: 'drone', id: d.id })}
                  className={`flex w-full items-center justify-between rounded-lg border px-2 py-1 font-mono text-[11px] transition ${
                    active
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-500'
                  }`}
                >
                  <span>{d.callsign}</span>
                  <span className={active ? 'text-sky-100' : 'text-sky-700'}>{d.state}</span>
                </button>
              );
            })}
            {iotSensors.slice(0, 3).map((s) => {
              const active = selectedEntity?.type === 'iot_sensor' && selectedEntity.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectEntity({ type: 'iot_sensor', id: s.id })}
                  className={`flex w-full items-center justify-between rounded-lg border px-2 py-1 font-mono text-[11px] transition ${
                    active
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-500'
                  }`}
                >
                  <span>{s.code}</span>
                  <span className={active ? 'text-emerald-100' : 'text-slate-600'}>
                    {s.primaryReading}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </GlassCard>

      {/* Cotton Growth Stage Legend */}
      <GlassCard className="p-3 bg-white/95">
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Cotton Phenology Legend
        </div>
        <div className="space-y-1.5">
          {(Object.keys(GROWTH_STAGE_META) as CottonGrowthStage[]).map((stageKey) => {
            const meta = GROWTH_STAGE_META[stageKey];
            return (
              <div key={stageKey} className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-2 font-medium text-slate-800">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: meta.color }}
                  />
                  {meta.label}
                </span>
                <span className="font-mono text-[10px] text-slate-500">{meta.dayRange}</span>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};
