import React from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Droplets,
  Eye,
  LayoutDashboard,
  Sprout,
} from 'lucide-react';
import { GROWTH_STAGE_META } from '../config/sceneConfig';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { GlassCard } from '../components/ui/GlassCard';
import { MetricTile } from '../components/ui/MetricTile';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const OverviewDashboard: React.FC = () => {
  const plots = useEnvirobotStore((s) => s.plots);
  const robots = useEnvirobotStore((s) => s.robots);
  const drones = useEnvirobotStore((s) => s.drones);
  const alerts = useEnvirobotStore((s) => s.alerts);
  const collectionHub = useEnvirobotStore((s) => s.collectionHub);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const acknowledgeAlert = useEnvirobotStore((s) => s.acknowledgeAlert);

  const totalArea = plots.reduce((acc, p) => acc + p.areaHectares, 0).toFixed(1);
  const totalEstYield = Math.round(
    plots.reduce((acc, p) => acc + p.predictedYieldKgHa * p.areaHectares, 0)
  );
  const avgMoisture = (
    plots.reduce((acc, p) => acc + p.soil.moisturePct, 0) / Math.max(1, plots.length)
  ).toFixed(1);
  const activeFleet =
    robots.filter((r) => r.state !== 'idle').length +
    drones.filter((d) => d.state === 'scanning').length;

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Command Overview"
        subtitle="Real-time digital twin telemetry across cotton lifecycle, fleet & environment"
        icon={<LayoutDashboard className="h-4 w-4" />}
        actions={<StatusBadge label="AUTONOMOUS MODE" tone="emerald" pulse />}
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricTile
          label="Cultivated Area"
          value={totalArea}
          unit="Ha"
          delta="6 Active Cotton Plots"
          deltaTone="positive"
          icon={<Sprout className="h-4 w-4" />}
          accentColor="emerald"
        />
        <MetricTile
          label="Projected Yield"
          value={(totalEstYield / 1000).toFixed(1)}
          unit="t"
          delta={`${collectionHub.currentLoadKg.toLocaleString()} kg in Hub`}
          deltaTone="positive"
          icon={<Activity className="h-4 w-4" />}
          accentColor="cyan"
        />
        <MetricTile
          label="Avg Soil Moisture"
          value={avgMoisture}
          unit="%"
          delta="Drip Manifolds Active"
          deltaTone="neutral"
          icon={<Droplets className="h-4 w-4" />}
          accentColor="cyan"
        />
        <MetricTile
          label="Active Units"
          value={activeFleet}
          unit={`/ ${robots.length + drones.length}`}
          delta="Rovers & Aerial UAVs"
          deltaTone="positive"
          icon={<Bot className="h-4 w-4" />}
          accentColor="amber"
        />
      </div>

      {/* Interactive Plot Status Matrix */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Cotton Plot Matrix (Click to Focus in 3D)
          </h3>
          <span className="font-mono text-[11px] text-slate-400">2-Sector Grid</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {plots.map((plot) => {
            const stageMeta = GROWTH_STAGE_META[plot.growthStage];
            const isSelected = selectedEntity?.type === 'plot' && selectedEntity.id === plot.id;
            return (
              <button
                key={plot.id}
                type="button"
                onClick={() => selectEntity({ type: 'plot', id: plot.id })}
                className={`flex items-center justify-between rounded-lg border p-2.5 text-left transition ${
                  isSelected
                    ? 'border-emerald-400/70 bg-emerald-500/10'
                    : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-100">
                      PLOT {plot.code}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] ${stageMeta.badgeClass}`}
                    >
                      {stageMeta.shortLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">{plot.name}</p>
                </div>
                <div className="text-right font-mono text-[11px]">
                  <div className="text-cyan-300">{plot.soil.moisturePct}% H₂O</div>
                  <div className="text-emerald-300">NDVI {plot.ndvi.toFixed(2)}</div>
                </div>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Active Alerts */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Autonomous Decision &amp; Alert Feed
          </h3>
          <span className="font-mono text-[11px] text-amber-300">
            {alerts.filter((a) => !a.acknowledged).length} Unresolved
          </span>
        </div>
        <div className="space-y-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex items-start justify-between gap-3 rounded-lg border p-2.5 text-xs ${
                alert.acknowledged
                  ? 'border-slate-800/70 bg-slate-900/40 opacity-70'
                  : 'border-amber-500/30 bg-amber-500/5'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {alert.severity === 'warning' ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-100">{alert.title}</span>
                    <span className="font-mono text-[10px] text-slate-500">{alert.timestamp}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">{alert.detail}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {alert.targetEntityId && (
                  <button
                    type="button"
                    onClick={() => {
                      const type = alert.targetEntityId!.startsWith('rob') ? 'robot' : 'plot';
                      selectEntity({ type, id: alert.targetEntityId! });
                    }}
                    className="rounded border border-slate-700 bg-slate-800/80 p-1 text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
                    title="Focus in 3D"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                )}
                {!alert.acknowledged && (
                  <button
                    type="button"
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300 hover:bg-emerald-500/25"
                  >
                    Ack
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
