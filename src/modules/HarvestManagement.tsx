import React from 'react';
import { Eye, PackageCheck, Scale, Truck } from 'lucide-react';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { GlassCard } from '../components/ui/GlassCard';
import { MetricTile } from '../components/ui/MetricTile';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const HarvestManagement: React.FC = () => {
  const harvestSchedule = useEnvirobotStore((s) => s.harvestSchedule);
  const collectionHub = useEnvirobotStore((s) => s.collectionHub);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);

  const activePickCount = harvestSchedule.filter((h) => h.status === 'in_progress').length;
  const totalScheduledKg = harvestSchedule.reduce((acc, h) => acc + h.estimatedYieldKg, 0);

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Harvest Management"
        subtitle="Boll opening readiness schedule, autonomous picker allocation & collection intake"
        icon={<PackageCheck className="h-4 w-4" />}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricTile
          label="Active Harvest Plots"
          value={activePickCount}
          delta="Plots A1 & B3 Picking Now"
          deltaTone="positive"
          icon={<Truck className="h-4 w-4" />}
          accentColor="emerald"
        />
        <MetricTile
          label="Scheduled Yield"
          value={(totalScheduledKg / 1000).toFixed(1)}
          unit="t"
          delta="Across 4 Active/Queued Blocks"
          icon={<Scale className="h-4 w-4" />}
          accentColor="cyan"
        />
        <MetricTile
          label="Hub Capacity"
          value={Math.round((collectionHub.currentLoadKg / collectionHub.capacityKg) * 100)}
          unit="%"
          delta={`${collectionHub.currentLoadKg.toLocaleString()} / ${collectionHub.capacityKg.toLocaleString()} kg`}
          icon={<PackageCheck className="h-4 w-4" />}
          accentColor="amber"
        />
      </div>

      {/* Harvest Queue */}
      <div className="space-y-2.5">
        {harvestSchedule.map((item) => (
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
                  {item.cultivar} · Lint Moisture {item.moistureAtHarvestPct}% · Est.{' '}
                  {item.estimatedYieldKg.toLocaleString()} kg
                </p>
              </div>

              <button
                type="button"
                onClick={() => selectEntity({ type: 'plot', id: item.plotId })}
                className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] text-slate-200 hover:border-emerald-400 hover:text-emerald-300"
              >
                <Eye className="h-3 w-3" /> Focus Plot
              </button>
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
        ))}
      </div>
    </div>
  );
};
