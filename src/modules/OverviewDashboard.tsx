import React from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Droplets,
  Eye,
  LayoutDashboard,
  Radio,
  Sprout,
} from 'lucide-react';
import { GROWTH_STAGE_META } from '../config/sceneConfig';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { ProcessWalkthroughPanel } from '../components/process/ProcessWalkthroughPanel';
import { ManualRobotControlPanel } from '../components/robots/ManualRobotControlPanel';
import { GlassCard } from '../components/ui/GlassCard';
import { MetricTile } from '../components/ui/MetricTile';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const OverviewDashboard: React.FC = () => {
  const plots = useEnvirobotStore((s) => s.plots);
  const robots = useEnvirobotStore((s) => s.robots);
  const drones = useEnvirobotStore((s) => s.drones);
  const alerts = useEnvirobotStore((s) => s.alerts);
  const operationalEvents = useEnvirobotStore((s) => s.operationalEvents);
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
    robots.filter((r) => r.state !== 'idle' && r.state !== 'charging').length +
    drones.filter((d) => d.state === 'scanning').length;

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Command Overview"
        subtitle="Synchronized digital twin telemetry across AI crop vision, robotics, drones & IoT"
        icon={<LayoutDashboard className="h-4 w-4" />}
        actions={<StatusBadge label="TWIN SYNC ACTIVE" tone="emerald" pulse />}
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricTile
          label="Cultivated Area"
          value={totalArea}
          unit="Ha"
          delta="144 Tracked Cotton Plants"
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
          delta="AI Irrigation Active"
          deltaTone="neutral"
          icon={<Droplets className="h-4 w-4" />}
          accentColor="cyan"
        />
        <MetricTile
          label="Active Fleet"
          value={activeFleet}
          unit={`/ ${robots.length + drones.length}`}
          delta="Rovers & Aerial UAVs"
          deltaTone="positive"
          icon={<Bot className="h-4 w-4" />}
          accentColor="amber"
        />
      </div>

      {/* 9-Stage Boll Process Walkthrough & Manual Robot Control */}
      <ProcessWalkthroughPanel />
      <ManualRobotControlPanel />

      {/* Interactive Plot Status Matrix */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Cotton Plot Matrix (Click to Focus in 3D)
          </h3>
          <span className="font-mono text-[11px] font-medium text-emerald-700">Priority Ranked</span>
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
                    ? 'border-emerald-600 bg-emerald-50/80 shadow-sm'
                    : 'border-slate-200 bg-slate-50/70 hover:border-emerald-300 hover:bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      PLOT {plot.code}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${stageMeta.badgeClass}`}
                    >
                      {stageMeta.shortLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-600">{plot.name}</p>
                </div>
                <div className="text-right font-mono text-[11px]">
                  <div className="font-semibold text-sky-700">{plot.soil.moisturePct}% H₂O</div>
                  <div className="font-semibold text-emerald-700">
                    {plot.harvestedKg > 0 ? `${plot.harvestedKg} kg picked` : `NDVI ${plot.ndvi.toFixed(2)}`}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Live Digital Twin Synchronization Log */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
            <Radio className="h-3.5 w-3.5 text-emerald-700" />
            Physical-to-Digital Sync Log
          </h3>
          <span className="font-mono text-[10px] font-semibold text-emerald-700">LIVE FEEDBACK LOOP</span>
        </div>
        <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
          {operationalEvents.map((evt) => (
            <div
              key={evt.id}
              className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs"
            >
              <div>
                <div className="font-semibold text-slate-900">{evt.title}</div>
                <div className="text-[11px] text-slate-600">{evt.detail}</div>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-slate-500">{evt.timestamp}</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Active Alerts */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Autonomous Decision &amp; Alert Feed
          </h3>
          <span className="font-mono text-[11px] font-semibold text-amber-700">
            {alerts.filter((a) => !a.acknowledged).length} Unresolved
          </span>
        </div>
        <div className="space-y-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex items-start justify-between gap-3 rounded-lg border p-2.5 text-xs ${
                alert.acknowledged
                  ? 'border-slate-200 bg-slate-50 opacity-75'
                  : 'border-amber-200 bg-amber-50/70'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {alert.severity === 'warning' ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{alert.title}</span>
                    <span className="font-mono text-[10px] text-slate-500">{alert.timestamp}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-600">{alert.detail}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {alert.targetEntityId && (
                  <button
                    type="button"
                    onClick={() => {
                      const type = alert.targetEntityId!.startsWith('rob') ? 'robot' : 'plot';
                      selectEntity({ type, id: alert.targetEntityId! }, true);
                    }}
                    className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:border-emerald-500 hover:text-emerald-700"
                    title="Focus in 3D"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                )}
                {!alert.acknowledged && (
                  <button
                    type="button"
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="rounded border border-emerald-600 bg-emerald-600 px-2 py-0.5 text-[10px] font-medium text-white hover:bg-emerald-700"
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
