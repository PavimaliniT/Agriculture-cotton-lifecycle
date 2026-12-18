import React from 'react';
import {
  AlertTriangle,
  Eye,
  Factory,
  Info,
  Pause,
  Play,
  Recycle,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { ProcessWalkthroughPanel } from '../components/process/ProcessWalkthroughPanel';
import { GlassCard } from '../components/ui/GlassCard';
import { MetricTile } from '../components/ui/MetricTile';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const ProcessingFacilityView: React.FC = () => {
  const processing = useEnvirobotStore((s) => s.processing);
  const plants = useEnvirobotStore((s) => s.plants);
  const lots = useEnvirobotStore((s) => s.traceabilityLots);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const selectPlant = useEnvirobotStore((s) => s.selectPlant);
  const setCameraPreset = useEnvirobotStore((s) => s.setCameraPreset);
  const toggleHarvesting = useEnvirobotStore((s) => s.toggleHarvesting);
  const toggleSorting = useEnvirobotStore((s) => s.toggleSorting);
  const collectAndCompostHealthyResidue = useEnvirobotStore(
    (s) => s.collectAndCompostHealthyResidue
  );
  const segregateDiseasedResidue = useEnvirobotStore((s) => s.segregateDiseasedResidue);
  const resetSimulation = useEnvirobotStore((s) => s.resetSimulation);

  const deadPlants = plants.filter((p) => p.isDeadPlant);
  const totalProcessedKg = Math.max(1, processing.hopperInputKg);
  const processingEfficiencyPct = (
    ((processing.lintProducedKg + processing.seedsRecoveredKg) / totalProcessedKg) *
    100
  ).toFixed(1);

  const sb = processing.sortingBreakdown;
  const sortingCategories = [
    {
      label: 'Clean Mature Cotton',
      kg: sb.cleanMatureKg,
      status: 'Accepted → Ginning',
      barColor: 'bg-emerald-600',
      badgeTone: 'emerald' as const,
    },
    {
      label: 'Discoloured / Damaged Cotton',
      kg: sb.discolouredDamagedKg,
      status: 'Rejected (Camera Gate)',
      barColor: 'bg-amber-500',
      badgeTone: 'amber' as const,
    },
    {
      label: 'Cotton with Foreign Material',
      kg: sb.foreignMaterialKg,
      status: 'Separated → Debris Bin',
      barColor: 'bg-rose-500',
      badgeTone: 'rose' as const,
    },
    {
      label: 'Dry Plant Debris',
      kg: sb.dryPlantDebrisKg,
      status: 'Separated → Air Cleaner',
      barColor: 'bg-stone-500',
      badgeTone: 'slate' as const,
    },
    {
      label: 'Unharvested Immature Bolls',
      kg: sb.unharvestedImmatureKg,
      status: 'Retained on Field Plants',
      barColor: 'bg-sky-600',
      badgeTone: 'cyan' as const,
    },
  ];

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Autonomous Harvesting, Sorting & Waste Processing"
        subtitle="9-stage boll-to-bale walkthrough, 7-station ginning facility & dead-plant residue segregation"
        icon={<Factory className="h-4 w-4" />}
        actions={
          <button
            type="button"
            onClick={() => setCameraPreset('processing_plant')}
            className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
          >
            <Eye className="h-3.5 w-3.5" /> Focus 3D Plant
          </button>
        }
      />

      <ProcessWalkthroughPanel />

      {/* Interactive Controls Bar */}
      <GlassCard className="flex flex-wrap items-center justify-between gap-2 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleHarvesting}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              processing.harvestingActive
                ? 'border-emerald-700 bg-emerald-700 text-white'
                : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {processing.harvestingActive ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {processing.harvestingActive ? 'Pause Harvesting' : 'Start Harvesting'}
          </button>

          <button
            type="button"
            onClick={toggleSorting}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              processing.sortingActive
                ? 'border-sky-700 bg-sky-700 text-white'
                : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {processing.sortingActive ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {processing.sortingActive ? 'Pause Sorting Line' : 'Start Sorting Line'}
          </button>
        </div>

        <button
          type="button"
          onClick={resetSimulation}
          className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-500"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Demo
        </button>
      </GlassCard>

      {/* Simulation Disclosure */}
      <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] text-slate-700">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-700" />
        <span>
          Mass-balance quantities and optical sorting classifications are simulated deterministically
          for demonstration; real hardware sensors and ginning scales are not connected.
        </span>
      </div>

      {/* Processing Analytics Metrics */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <MetricTile
          label="Total Harvested"
          value={processing.totalHarvestedKg.toFixed(0)}
          unit="kg"
          delta="Hopper Intake Synced"
          deltaTone="positive"
          accentColor="emerald"
        />
        <MetricTile
          label="Accepted / Rejected"
          value={processing.acceptedCottonKg.toFixed(0)}
          unit={`/ ${processing.rejectedCottonKg.toFixed(0)} kg`}
          delta={`Debris Sep: ${processing.foreignMaterialSeparatedKg.toFixed(0)} kg`}
          accentColor="cyan"
        />
        <MetricTile
          label="Lint & Seeds"
          value={processing.lintProducedKg.toFixed(0)}
          unit="kg lint"
          delta={`Seeds: ${processing.seedsRecoveredKg.toFixed(0)} kg`}
          deltaTone="positive"
          accentColor="amber"
        />
        <MetricTile
          label="Processing Eff."
          value={processingEfficiencyPct}
          unit="%"
          delta={`${processing.balesFormedCount} Bales · ${(
            processing.compostedResidueKg + processing.segregatedDiseasedKg
          ).toFixed(1)} kg Residue`}
          deltaTone="positive"
          accentColor="emerald"
        />
      </div>

      {/* 7-Station Processing Facility Pipeline */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            7-Station Processing Facility (Click Station to Inspect in 3D)
          </h3>
          <StatusBadge
            label={processing.sortingActive ? 'CONVEYOR RUNNING' : 'LINE PAUSED'}
            tone={processing.sortingActive ? 'emerald' : 'amber'}
            pulse={processing.sortingActive}
          />
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {processing.stations.map((st, idx) => {
            const isSel =
              selectedEntity?.type === 'processing_station' && selectedEntity.id === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => selectEntity({ type: 'processing_station', id: st.id })}
                className={`flex items-start justify-between gap-2 rounded-lg border p-2.5 text-left transition ${
                  isSel
                    ? 'border-emerald-700 bg-emerald-50 shadow-sm'
                    : 'border-slate-200 bg-slate-50/70 hover:border-emerald-400 hover:bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-bold text-emerald-700">
                      0{idx + 1}
                    </span>
                    <span className="truncate text-xs font-bold text-slate-900">{st.name}</span>
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-600">{st.description}</p>
                  <div className="mt-1 font-mono text-[10px] text-slate-500">
                    Batch: {st.activeBatchId}
                  </div>
                </div>
                <div className="shrink-0 text-right font-mono text-[11px]">
                  <div className="font-bold text-emerald-700">
                    {st.quantityAtStationKg.toFixed(1)} kg
                  </div>
                  <div className="text-[10px] text-slate-500">{st.throughputKgHr} kg/h</div>
                </div>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* 5-Category AI Sorting Classification */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            AI Optical Sorting Breakdown (5 Categories)
          </h3>
          <span className="font-mono text-[10px] text-slate-500">
            Mass-Balanced: {processing.hopperInputKg.toFixed(1)} kg Input
          </span>
        </div>
        <div className="space-y-2">
          {sortingCategories.map((cat) => {
            const pct = Math.min(100, Math.round((cat.kg / totalProcessedKg) * 100));
            return (
              <div key={cat.label} className="space-y-1 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">{cat.label}</span>
                  <div className="flex items-center gap-2">
                    <StatusBadge label={cat.status} tone={cat.badgeTone} />
                    <span className="font-mono font-bold text-slate-900">
                      {cat.kg.toFixed(1)} kg
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className={`h-full rounded-full ${cat.barColor}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Dead Plant & Agricultural Residue Management */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Recycle className="h-4 w-4 text-emerald-700" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Dead Plant &amp; Agricultural Residue Management
              </h3>
              <p className="text-[10px] text-slate-500">
                Composted: {processing.compostedResidueKg.toFixed(1)} kg · Bio-Segregated:{' '}
                {processing.segregatedDiseasedKg.toFixed(1)} kg
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={collectAndCompostHealthyResidue}
              className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
            >
              <Recycle className="h-3 w-3" /> Shred Healthy → Compost
            </button>
            <button
              type="button"
              onClick={segregateDiseasedResidue}
              className="flex items-center gap-1 rounded-lg border border-rose-600 bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
            >
              <ShieldAlert className="h-3 w-3" /> Segregate Diseased
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {deadPlants.map((pl) => {
            const isDiseased =
              pl.residueStatus === 'dead_diseased_marked' ||
              pl.residueStatus === 'segregated_disposed';
            return (
              <button
                key={pl.id}
                type="button"
                onClick={() => selectPlant(pl.id, true)}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-2 text-left text-xs hover:border-emerald-500"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isDiseased ? 'text-rose-600' : 'text-amber-600'
                    }`}
                  />
                  <div>
                    <div className="font-mono font-bold text-slate-900">
                      {pl.plotId.toUpperCase()} · R{pl.row + 1}·C{pl.col + 1}
                    </div>
                    <div className="text-[10px] text-slate-600">
                      {pl.residueMassKg} kg residue · Dried bolls: {pl.driedBolls}
                    </div>
                  </div>
                </div>
                <StatusBadge
                  label={pl.residueStatus.replace(/_/g, ' ').toUpperCase()}
                  tone={
                    pl.residueStatus === 'shredded_composted'
                      ? 'emerald'
                      : pl.residueStatus === 'segregated_disposed'
                        ? 'slate'
                        : isDiseased
                          ? 'rose'
                          : 'amber'
                  }
                />
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Connected Batch Processing Summary */}
      <GlassCard className="p-3.5">
        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-800">
          Batch Processing &amp; Ginning Ledger
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1.5 pr-2">Batch ID</th>
                <th className="py-1.5 pr-2">Plot</th>
                <th className="py-1.5 pr-2">Raw</th>
                <th className="py-1.5 pr-2">Lint / Seed</th>
                <th className="py-1.5 pr-2">Rejected</th>
                <th className="py-1.5">Gin / Bay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {lots.map((lot) => (
                <tr key={lot.lotId}>
                  <td className="py-1.5 pr-2 font-bold text-emerald-800">{lot.lotId}</td>
                  <td className="py-1.5 pr-2">{lot.sourcePlotCode}</td>
                  <td className="py-1.5 pr-2">{lot.weightKg} kg</td>
                  <td className="py-1.5 pr-2 text-emerald-700">
                    {lot.lintKg} / {lot.seedKg} kg
                  </td>
                  <td className="py-1.5 pr-2 text-amber-700">{lot.rejectedKg} kg</td>
                  <td className="py-1.5 text-slate-700">
                    {lot.ginningStatus} · {lot.warehouseBay}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};
