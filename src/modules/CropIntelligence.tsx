import React from 'react';
import { AlertCircle, CalendarClock, Eye, ScanSearch, Sprout, Truck } from 'lucide-react';
import { GROWTH_STAGE_META, PLANT_ANOMALY_META } from '../config/sceneConfig';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { CottonPlot } from '../types';
import { DataTable, TableColumn } from '../components/ui/DataTable';
import { GlassCard } from '../components/ui/GlassCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const CropIntelligence: React.FC = () => {
  const plots = useEnvirobotStore((s) => s.plots);
  const plants = useEnvirobotStore((s) => s.plants);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectedPlantId = useEnvirobotStore((s) => s.selectedPlantId);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const selectPlant = useEnvirobotStore((s) => s.selectPlant);
  const triggerPlotHarvest = useEnvirobotStore((s) => s.triggerPlotHarvest);

  const selectedPlot = (() => {
    if (selectedEntity?.type === 'plot') {
      return plots.find((p) => p.id === selectedEntity.id) ?? plots[0];
    }
    if (selectedEntity?.type === 'plant') {
      const pl = plants.find((item) => item.id === selectedEntity.id);
      return (pl ? plots.find((p) => p.id === pl.plotId) : undefined) ?? plots[0];
    }
    return plots[0];
  })();

  const plotPlants = plants.filter((p) => p.plotId === selectedPlot.id);
  const inspectedPlant =
    plotPlants.find((p) => p.id === selectedPlantId) ?? plotPlants[0];

  const totalOpenBolls = plotPlants.reduce((sum, p) => sum + p.openBolls, 0);
  const totalUnopenedBolls = plotPlants.reduce((sum, p) => sum + p.unopenedBolls, 0);
  const anomalyCount = plotPlants.filter((p) => p.anomaly !== 'none').length;

  const sortedByPriority = [...plots].sort((a, b) => a.harvestPriorityRank - b.harvestPriorityRank);

  const columns: TableColumn<CottonPlot>[] = [
    {
      key: 'priority',
      header: 'Rank',
      render: (p) => (
        <span className="font-mono text-xs font-bold text-cyan-300">#{p.harvestPriorityRank}</span>
      ),
    },
    {
      key: 'code',
      header: 'Plot',
      render: (p) => <span className="font-mono font-semibold text-emerald-300">{p.code}</span>,
    },
    {
      key: 'stage',
      header: 'Stage',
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
      key: 'readiness',
      header: 'Maturity / Conf.',
      align: 'right',
      render: (p) => (
        <span className="font-mono text-slate-200">
          {p.harvestReadinessPct}% <span className="text-emerald-400">({p.harvestConfidencePct}%)</span>
        </span>
      ),
    },
    {
      key: 'disease',
      header: 'Anomaly / Health',
      render: (p) => (
        <span
          className={`text-[11px] ${
            p.pestRiskScore >= 30 ? 'text-amber-300' : 'text-slate-300'
          }`}
        >
          {p.detectedDiseaseLabel}
        </span>
      ),
    },
  ];

  const plantAnomalyMeta = inspectedPlant
    ? PLANT_ANOMALY_META[inspectedPlant.anomaly]
    : PLANT_ANOMALY_META.none;

  return (
    <div className="space-y-4">
      <SectionHeader
        title="AI Crop Intelligence & Computer Vision"
        subtitle="Plant-level open/unopened boll detection, stress diagnosis & harvest prioritization"
        icon={<Sprout className="h-4 w-4" />}
      />

      {/* Harvest Priority Ranking Table */}
      <DataTable
        columns={columns}
        rows={sortedByPriority}
        rowKey={(p) => p.id}
        selectedKey={selectedPlot.id}
        onRowClick={(p) => selectEntity({ type: 'plot', id: p.id })}
      />

      {/* Selected Plot Maturity & Revisit Recommendation */}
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
              CV Maturity: {selectedPlot.harvestReadinessPct}% · Readiness Confidence:{' '}
              <span className="font-mono text-emerald-300">{selectedPlot.harvestConfidencePct}%</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <StatusBadge
              label={anomalyCount > 0 ? `${anomalyCount} STRESS NODES` : 'HEALTHY CANOPY'}
              tone={anomalyCount > 0 ? 'amber' : 'emerald'}
            />
            {selectedPlot.growthStage === 'boll_open' && (
              <button
                type="button"
                onClick={() => triggerPlotHarvest(selectedPlot.id)}
                className="flex items-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/30"
              >
                <Truck className="h-3.5 w-3.5" /> Trigger Selective Harvest
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2.5 font-mono text-xs">
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
            <div className="text-[10px] text-slate-400">Open Bolls (Pickable)</div>
            <div className="mt-0.5 text-base font-semibold text-slate-100">{totalOpenBolls}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
            <div className="text-[10px] text-slate-400">Unopened (Retained)</div>
            <div className="mt-0.5 text-base font-semibold text-amber-300">{totalUnopenedBolls}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
            <div className="text-[10px] text-slate-400">Harvested Lint</div>
            <div className="mt-0.5 text-base font-semibold text-emerald-300">
              {selectedPlot.harvestedKg} kg
            </div>
          </div>
        </div>

        {/* Revisit Recommendation */}
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-2.5 text-xs">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
          <div>
            <div className="font-semibold text-cyan-200">
              AI Revisit Recommendation: {selectedPlot.revisitDays ? `+${selectedPlot.revisitDays} Days` : 'Monitor'}
            </div>
            <div className="text-[11px] text-slate-300">{selectedPlot.revisitReason}</div>
          </div>
        </div>
      </GlassCard>

      {/* Plant-Level Computer Vision Inspector */}
      {inspectedPlant && (
        <GlassCard className="p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ScanSearch className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Computer Vision Boll Detector (Click Plant Grid or 3D Plant)
              </span>
            </div>
            <button
              type="button"
              onClick={() => selectPlant(inspectedPlant.id, true)}
              className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-200 hover:border-emerald-400"
            >
              <Eye className="h-3 w-3" /> Zoom to Plant in 3D
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {/* 4x6 Plant Matrix Selector */}
            <div>
              <div className="mb-1.5 text-[10px] font-mono text-slate-400">
                PLOT {selectedPlot.code} PLANT GRID (4 ROWS × 6 PLANTS)
              </div>
              <div className="grid grid-cols-6 gap-1.5 rounded-lg border border-slate-800 bg-slate-950/70 p-2">
                {plotPlants.map((pl) => {
                  const active = pl.id === inspectedPlant.id;
                  const hasAnomaly = pl.anomaly !== 'none';
                  return (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => selectPlant(pl.id, true)}
                      className={`rounded border p-1.5 text-center font-mono text-[10px] transition ${
                        active
                          ? 'border-emerald-400 bg-emerald-500/25 text-white'
                          : hasAnomaly
                            ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                            : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600'
                      }`}
                      title={`R${pl.row + 1}C${pl.col + 1}: ${pl.openBolls} open, ${pl.unopenedBolls} unopened`}
                    >
                      <div>{pl.openBolls}○</div>
                      <div className="text-[9px] text-slate-400">{pl.unopenedBolls}●</div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-slate-500">
                <span>○ Open Bolls · ● Immature</span>
                <span>Amber = Stress/Disease Flag</span>
              </div>
            </div>

            {/* Simulated CV Bounding Box Overlay */}
            <div className="relative overflow-hidden rounded-lg border border-emerald-500/30 bg-[#040a10] p-3">
              <div className="flex items-center justify-between font-mono text-[10px] text-emerald-300">
                <span>
                  CV_NODE R{inspectedPlant.row + 1}·C{inspectedPlant.col + 1}
                </span>
                <span>CONF {inspectedPlant.cvConfidencePct}%</span>
              </div>

              <svg viewBox="0 0 220 130" className="mt-2 h-32 w-full rounded bg-slate-950/90">
                {/* Plant Silhouette */}
                <line x1="110" y1="118" x2="110" y2="35" stroke="#4d3b2b" strokeWidth="4" />
                <circle cx="110" cy="65" r="34" fill="#14532d" opacity="0.7" />
                <circle cx="88" cy="74" r="20" fill="#166534" opacity="0.7" />
                <circle cx="132" cy="74" r="20" fill="#166534" opacity="0.7" />

                {/* Outer Plant Bounding Box */}
                <rect
                  x="55"
                  y="22"
                  width="110"
                  height="95"
                  fill="none"
                  stroke="#10b981"
                  strokeDasharray="4 3"
                  strokeWidth="1.2"
                />
                <text x="58" y="18" fill="#34d399" fontSize="8" fontFamily="monospace">
                  PLANT [{inspectedPlant.maturityPct}% MATURE]
                </text>

                {/* Open Boll Detection Boxes */}
                {Array.from({ length: Math.min(4, inspectedPlant.openBolls) }).map((_, i) => {
                  const bx = 76 + (i % 2) * 50;
                  const by = 40 + Math.floor(i / 2) * 28;
                  return (
                    <g key={`ob-${i}`}>
                      <circle cx={bx + 9} cy={by + 9} r="7" fill="#f8fafc" />
                      <rect x={bx} y={by} width="18" height="18" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
                      <text x={bx} y={by - 2} fill="#38bdf8" fontSize="6.5" fontFamily="monospace">
                        OPEN 97%
                      </text>
                    </g>
                  );
                })}

                {/* Unopened Immature Boll Detection Boxes */}
                {Array.from({ length: Math.min(3, inspectedPlant.unopenedBolls) }).map((_, i) => {
                  const bx = 98 + i * 20;
                  const by = 82;
                  return (
                    <g key={`ub-${i}`}>
                      <circle cx={bx + 7} cy={by + 7} r="5.5" fill="#84cc16" />
                      <rect x={bx} y={by} width="14" height="14" fill="none" stroke="#f59e0b" strokeWidth="1" />
                      <text x={bx - 4} y={by + 21} fill="#fbbf24" fontSize="6" fontFamily="monospace">
                        RETAIN
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1" style={{ color: plantAnomalyMeta.color }}>
                  <AlertCircle className="h-3.5 w-3.5" />
                  {plantAnomalyMeta.label}
                </span>
                <span className="font-mono text-slate-400">
                  Picked: {inspectedPlant.pickedBolls}
                </span>
              </div>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
