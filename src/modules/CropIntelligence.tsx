import React from 'react';
import { Droplets, Sprout } from 'lucide-react';
import { GROWTH_STAGE_META } from '../config/sceneConfig';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { CottonPlot, IrrigationMode } from '../types';
import { DataTable, TableColumn } from '../components/ui/DataTable';
import { GlassCard } from '../components/ui/GlassCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const CropIntelligence: React.FC = () => {
  const plots = useEnvirobotStore((s) => s.plots);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const setPlotIrrigation = useEnvirobotStore((s) => s.setPlotIrrigation);

  const selectedPlot =
    plots.find((p) => selectedEntity?.type === 'plot' && p.id === selectedEntity.id) ?? plots[0];

  const columns: TableColumn<CottonPlot>[] = [
    {
      key: 'code',
      header: 'Plot',
      render: (p) => <span className="font-mono font-semibold text-emerald-300">{p.code}</span>,
    },
    {
      key: 'stage',
      header: 'Growth Stage',
      render: (p) => {
        const meta = GROWTH_STAGE_META[p.growthStage];
        return (
          <span className={`rounded-full border px-2 py-0.5 text-[10px] ${meta.badgeClass}`}>
            {meta.shortLabel}
          </span>
        );
      },
    },
    {
      key: 'ndvi',
      header: 'NDVI',
      align: 'right',
      render: (p) => <span className="font-mono text-emerald-300">{p.ndvi.toFixed(2)}</span>,
    },
    {
      key: 'bolls',
      header: 'Bolls/m²',
      align: 'right',
      render: (p) => <span className="font-mono">{p.bollDensityPerSqM}</span>,
    },
    {
      key: 'pest',
      header: 'Pest Risk',
      align: 'right',
      render: (p) => (
        <span
          className={`font-mono ${
            p.pestRiskScore >= 35 ? 'text-amber-300' : 'text-slate-300'
          }`}
        >
          {p.pestRiskScore}/100
        </span>
      ),
    },
  ];

  const activeStageMeta = GROWTH_STAGE_META[selectedPlot.growthStage];

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Crop Intelligence"
        subtitle="Cotton phenology tracking, multispectral NDVI vigor & drip actuation"
        icon={<Sprout className="h-4 w-4" />}
      />

      <DataTable
        columns={columns}
        rows={plots}
        rowKey={(p) => p.id}
        selectedKey={selectedPlot.id}
        onRowClick={(p) => selectEntity({ type: 'plot', id: p.id })}
      />

      {/* Selected Plot Agronomic Detail */}
      <GlassCard className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-emerald-300">
                PLOT {selectedPlot.code}
              </span>
              <span className="text-sm font-semibold text-slate-100">{selectedPlot.name}</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Cultivar: {selectedPlot.cultivar} · {selectedPlot.areaHectares} Ha · DAS{' '}
              {selectedPlot.daysAfterSowing}
            </p>
          </div>
          <StatusBadge
            label={selectedPlot.status.toUpperCase()}
            tone={selectedPlot.status === 'optimal' ? 'emerald' : 'amber'}
          />
        </div>

        <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/60 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-200">{activeStageMeta.label}</span>
            <span className="font-mono text-slate-400">{activeStageMeta.dayRange}</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">{activeStageMeta.description}</p>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2.5 font-mono text-xs">
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5">
            <div className="text-[10px] text-slate-400">Canopy Cover</div>
            <div className="mt-0.5 text-base font-semibold text-emerald-300">
              {selectedPlot.canopyCoverPct}%
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5">
            <div className="text-[10px] text-slate-400">Predicted Yield</div>
            <div className="mt-0.5 text-base font-semibold text-slate-100">
              {selectedPlot.predictedYieldKgHa} <span className="text-[10px] text-slate-400">kg/Ha</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5">
            <div className="text-[10px] text-slate-400">Harvest Ready</div>
            <div className="mt-0.5 text-base font-semibold text-cyan-300">
              {selectedPlot.harvestReadinessPct}%
            </div>
          </div>
        </div>

        {/* Drip Irrigation Override */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Droplets className="h-4 w-4 text-cyan-400" />
            <span>
              Drip Manifold ({selectedPlot.soil.moisturePct}% / target {selectedPlot.targetMoisturePct}%)
            </span>
          </div>
          <div className="flex items-center gap-1">
            {(['auto', 'active', 'standby'] as IrrigationMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPlotIrrigation(selectedPlot.id, mode)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                  selectedPlot.irrigationMode === mode
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-500/50'
                    : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
