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
        <span className="font-mono text-xs font-bold text-emerald-700">#{p.harvestPriorityRank}</span>
      ),
    },
    {
      key: 'code',
      header: 'Plot',
      render: (p) => <span className="font-mono font-bold text-slate-900">{p.code}</span>,
    },
    {
      key: 'stage',
      header: 'Stage',
      render: (p) => {
        const meta = GROWTH_STAGE_META[p.growthStage];
        return (
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.badgeClass}`}>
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
        <span className="font-mono text-slate-800">
          {p.harvestReadinessPct}% <span className="font-semibold text-emerald-700">({p.harvestConfidencePct}%)</span>
        </span>
      ),
    },
    {
      key: 'disease',
      header: 'Anomaly / Health',
      render: (p) => (
        <span
          className={`text-[11px] font-medium ${
            p.pestRiskScore >= 30 ? 'text-amber-700' : 'text-slate-600'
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

      <DataTable
        columns={columns}
        rows={sortedByPriority}
        rowKey={(p) => p.id}
        selectedKey={selectedPlot.id}
        onRowClick={(p) => selectEntity({ type: 'plot', id: p.id })}
      />

      <GlassCard className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-emerald-800">
                PLOT {selectedPlot.code}
              </span>
              <span className="text-sm font-bold text-slate-900">{selectedPlot.name}</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              CV Maturity: {selectedPlot.harvestReadinessPct}% · Readiness Confidence:{' '}
              <span className="font-mono font-semibold text-emerald-700">
                {selectedPlot.harvestConfidencePct}%
              </span>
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
                className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
              >
                <Truck className="h-3.5 w-3.5" /> Trigger Selective Harvest
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2.5 font-mono text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
            <div className="text-[10px] text-slate-500">Open Bolls (Pickable)</div>
            <div className="mt-0.5 text-base font-bold text-slate-900">{totalOpenBolls}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
            <div className="text-[10px] text-slate-500">Unopened (Retained)</div>
            <div className="mt-0.5 text-base font-bold text-amber-700">{totalUnopenedBolls}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
            <div className="text-[10px] text-slate-500">Harvested Lint</div>
            <div className="mt-0.5 text-base font-bold text-emerald-700">
              {selectedPlot.harvestedKg} kg
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 p-2.5 text-xs">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
          <div>
            <div className="font-semibold text-sky-900">
              AI Revisit Recommendation: {selectedPlot.revisitDays ? `+${selectedPlot.revisitDays} Days` : 'Monitor'}
            </div>
            <div className="text-[11px] text-slate-700">{selectedPlot.revisitReason}</div>
          </div>
        </div>
      </GlassCard>

      {inspectedPlant && (
        <GlassCard className="p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ScanSearch className="h-4 w-4 text-emerald-700" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Computer Vision Boll Detector (Click Grid or 3D Plant)
              </span>
            </div>
            <button
              type="button"
              onClick={() => selectPlant(inspectedPlant.id, true)}
              className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:border-emerald-600 hover:text-emerald-800"
            >
              <Eye className="h-3 w-3" /> Zoom to Plant in 3D
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <div className="mb-1.5 font-mono text-[10px] font-semibold text-slate-500">
                PLOT {selectedPlot.code} PLANT GRID (4 ROWS × 6 PLANTS)
              </div>
              <div className="grid grid-cols-6 gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2">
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
                          ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                          : hasAnomaly
                            ? 'border-amber-300 bg-amber-50 text-amber-900'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-500'
                      }`}
                    >
                      <div className="font-semibold">{pl.openBolls}○</div>
                      <div className={`text-[9px] ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                        {pl.unopenedBolls}●
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-slate-500">
                <span>○ Open Bolls · ● Immature</span>
                <span>Amber = Stress/Disease Flag</span>
              </div>
            </div>

            {/* CV Detection Viewport (Dark camera feed inside light card for crisp CV box readability) */}
            <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-900 p-3 text-white">
              <div className="flex items-center justify-between font-mono text-[10px] text-emerald-300">
                <span>
                  CV_NODE R{inspectedPlant.row + 1}·C{inspectedPlant.col + 1}
                </span>
                <span>CONF {inspectedPlant.cvConfidencePct}%</span>
              </div>

              <svg viewBox="0 0 220 130" className="mt-2 h-32 w-full rounded bg-slate-950/90">
                <line x1="110" y1="118" x2="110" y2="35" stroke="#5d4037" strokeWidth="4" />
                <circle cx="110" cy="65" r="34" fill="#2e7d32" opacity="0.85" />
                <circle cx="88" cy="74" r="20" fill="#388e3c" opacity="0.85" />
                <circle cx="132" cy="74" r="20" fill="#388e3c" opacity="0.85" />

                <rect
                  x="55"
                  y="22"
                  width="110"
                  height="95"
                  fill="none"
                  stroke="#34d399"
                  strokeDasharray="4 3"
                  strokeWidth="1.2"
                />
                <text x="58" y="18" fill="#6ee7b7" fontSize="8" fontFamily="monospace">
                  PLANT [{inspectedPlant.maturityPct}% MATURE]
                </text>

                {Array.from({ length: Math.min(4, inspectedPlant.openBolls) }).map((_, i) => {
                  const bx = 76 + (i % 2) * 50;
                  const by = 40 + Math.floor(i / 2) * 28;
                  return (
                    <g key={`ob-${i}`}>
                      <circle cx={bx + 9} cy={by + 9} r="7" fill="#ffffff" />
                      <rect x={bx} y={by} width="18" height="18" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
                      <text x={bx} y={by - 2} fill="#38bdf8" fontSize="6.5" fontFamily="monospace">
                        OPEN 97%
                      </text>
                    </g>
                  );
                })}

                {Array.from({ length: Math.min(3, inspectedPlant.unopenedBolls) }).map((_, i) => {
                  const bx = 98 + i * 20;
                  const by = 82;
                  return (
                    <g key={`ub-${i}`}>
                      <circle cx={bx + 7} cy={by + 7} r="5.5" fill="#84cc16" />
                      <rect x={bx} y={by} width="14" height="14" fill="none" stroke="#fbbf24" strokeWidth="1" />
                      <text x={bx - 4} y={by + 21} fill="#fbbf24" fontSize="6" fontFamily="monospace">
                        RETAIN
                      </text>
                    </g>
                  );
                })}

                {inspectedPlant.damagedBolls > 0 && (
                  <g>
                    <circle cx="68" cy="92" r="6" fill="#78350f" />
                    <rect x="60" y="84" width="16" height="16" fill="none" stroke="#f97316" strokeWidth="1.1" />
                    <text x="56" y="108" fill="#fb923c" fontSize="6" fontFamily="monospace">
                      DMG 93%
                    </text>
                  </g>
                )}

                {inspectedPlant.driedBolls > 0 && (
                  <g>
                    <circle cx="152" cy="54" r="5.5" fill="#a16207" />
                    <rect x="144" y="46" width="16" height="16" fill="none" stroke="#eab308" strokeWidth="1.1" />
                    <text x="142" y="43" fill="#fde047" fontSize="6" fontFamily="monospace">
                      DRIED
                    </text>
                  </g>
                )}
              </svg>

              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1" style={{ color: plantAnomalyMeta.color }}>
                  <AlertCircle className="h-3.5 w-3.5" />
                  {plantAnomalyMeta.label}
                </span>
                <span className="font-mono text-slate-300">
                  Dmg: {inspectedPlant.damagedBolls} · Dry: {inspectedPlant.driedBolls} · Picked:{' '}
                  {inspectedPlant.pickedBolls}
                </span>
              </div>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
