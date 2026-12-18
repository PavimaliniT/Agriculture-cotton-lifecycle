import React from 'react';
import { CalendarClock, CheckCircle2, Download, Eye, FileText, PackageCheck, Scale, Truck } from 'lucide-react';
import { HARVEST_LIFECYCLE_STEPS } from '../config/sceneConfig';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { GlassCard } from '../components/ui/GlassCard';
import { MetricTile } from '../components/ui/MetricTile';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const HarvestManagement: React.FC = () => {
  const harvestSchedule = useEnvirobotStore((s) => s.harvestSchedule);
  const collectionHub = useEnvirobotStore((s) => s.collectionHub);
  const plots = useEnvirobotStore((s) => s.plots);
  const plants = useEnvirobotStore((s) => s.plants);
  const traceabilityLots = useEnvirobotStore((s) => s.traceabilityLots);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const triggerPlotHarvest = useEnvirobotStore((s) => s.triggerPlotHarvest);

  const activePickCount = harvestSchedule.filter((h) => h.status === 'in_progress').length;
  const totalScheduledKg = harvestSchedule.reduce((acc, h) => acc + h.estimatedYieldKg, 0);
  const totalImmatureBolls = plants.reduce((acc, pl) => acc + pl.unopenedBolls, 0);
  const activeMission = harvestSchedule.find((h) => h.status === 'in_progress') ?? harvestSchedule[0];

  const activeStepIndex = HARVEST_LIFECYCLE_STEPS.findIndex(
    (s) => s.id === activeMission?.currentLifecycleStep
  );

  const handleDownloadReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      estate: 'Agri-Cotton Envirobot Sector 7G',
      totalHarvestedKg: plots.reduce((s, p) => s + p.harvestedKg, 0),
      collectionHubLoadKg: collectionHub.currentLoadKg,
      immatureBollsRetainedForRevisit: totalImmatureBolls,
      verifiedBaleLots: traceabilityLots.length,
      plots: plots.map((p) => ({
        code: p.code,
        stage: p.growthStage,
        readinessPct: p.harvestReadinessPct,
        harvestedKg: p.harvestedKg,
        revisitDays: p.revisitDays,
      })),
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'envirobot-operational-report.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Harvest Lifecycle & Operational Reports"
        subtitle="11-stage autonomous workflow, selective boll picking, immature retention & batch reports"
        icon={<PackageCheck className="h-4 w-4" />}
        actions={
          <button
            type="button"
            onClick={handleDownloadReport}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/25"
          >
            <Download className="h-3.5 w-3.5" /> Export Report
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricTile
          label="Active Harvest Plots"
          value={activePickCount}
          delta="Selective Open-Boll Pass"
          deltaTone="positive"
          icon={<Truck className="h-4 w-4" />}
          accentColor="emerald"
        />
        <MetricTile
          label="Immature Bolls Retained"
          value={totalImmatureBolls}
          delta="Scheduled for Revisit"
          deltaTone="warning"
          icon={<CalendarClock className="h-4 w-4" />}
          accentColor="amber"
        />
        <MetricTile
          label="Hub Intake / Cap"
          value={Math.round((collectionHub.currentLoadKg / collectionHub.capacityKg) * 100)}
          unit="%"
          delta={`${collectionHub.currentLoadKg.toLocaleString()} kg · ${traceabilityLots.length} Lots`}
          icon={<Scale className="h-4 w-4" />}
          accentColor="cyan"
        />
      </div>

      {/* 11-Stage End-to-End Harvest Lifecycle Pipeline */}
      <GlassCard className="p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
            End-to-End Harvest Lifecycle · Active Mission: Plot {activeMission?.plotCode}
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            Step {Math.max(1, activeStepIndex + 1)} / {HARVEST_LIFECYCLE_STEPS.length}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 xl:grid-cols-6">
          {HARVEST_LIFECYCLE_STEPS.map((step, idx) => {
            const done = idx < activeStepIndex;
            const current = idx === activeStepIndex;
            return (
              <div
                key={step.id}
                className={`rounded-lg border px-2 py-1.5 text-[10px] ${
                  current
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : done
                      ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-200'
                      : 'border-slate-800 bg-slate-900/60 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between font-mono">
                  <span>{String(idx + 1).padStart(2, '0')}</span>
                  {done && <CheckCircle2 className="h-3 w-3 text-cyan-300" />}
                </div>
                <div className="mt-0.5 truncate font-medium">{step.shortLabel}</div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Harvest Queue & Revisit Schedule */}
      <div className="space-y-2.5">
        {harvestSchedule.map((item) => {
          const plot = plots.find((p) => p.id === item.plotId);
          return (
            <GlassCard key={item.id} className="p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-300">
                      PLOT {item.plotCode}
                    </span>
                    <span className="text-xs font-medium text-slate-100">{item.windowLabel}</span>
                    <StatusBadge
                      label={item.status === 'in_progress' ? 'PICKING NOW' : 'QUEUED'}
                      tone={item.status === 'in_progress' ? 'emerald' : 'slate'}
                      pulse={item.status === 'in_progress'}
                    />
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Picked: <span className="font-mono text-emerald-300">{item.harvestedKg} kg</span> ·
                    Immature Retained:{' '}
                    <span className="font-mono text-amber-300">{item.immatureBollsRemaining}</span> ·
                    Revisit: {plot?.revisitDays ? `+${plot.revisitDays}d` : 'TBD'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => triggerPlotHarvest(item.plotId)}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/25"
                  >
                    Trigger Harvest
                  </button>
                  <button
                    type="button"
                    onClick={() => selectEntity({ type: 'plot', id: item.plotId })}
                    className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] text-slate-200 hover:border-emerald-400"
                  >
                    <Eye className="h-3 w-3" /> 3D
                  </button>
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-1 flex justify-between font-mono text-[10px] text-slate-400">
                  <span>Boll Opening Readiness</span>
                  <span className="text-emerald-300">{item.readinessPct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                    style={{ width: `${item.readinessPct}%` }}
                  />
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Operational Summary Report Card */}
      <GlassCard className="p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
          <FileText className="h-4 w-4 text-cyan-400" />
          <span>Live Operational Summary Report</span>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-[11px] sm:grid-cols-4">
          <div className="rounded bg-slate-900/70 p-2">
            <div className="text-slate-500">Est. Season Yield</div>
            <div className="text-slate-100">{(totalScheduledKg / 1000).toFixed(1)} t</div>
          </div>
          <div className="rounded bg-slate-900/70 p-2">
            <div className="text-slate-500">Session Picked</div>
            <div className="text-emerald-300">
              {plots.reduce((s, p) => s + p.harvestedKg, 0).toFixed(0)} kg
            </div>
          </div>
          <div className="rounded bg-slate-900/70 p-2">
            <div className="text-slate-500">Verified Lots</div>
            <div className="text-cyan-300">{traceabilityLots.length} Bales</div>
          </div>
          <div className="rounded bg-slate-900/70 p-2">
            <div className="text-slate-500">Storage RH</div>
            <div className="text-slate-100">{collectionHub.storageEnv.chamberHumidityPct}%</div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
