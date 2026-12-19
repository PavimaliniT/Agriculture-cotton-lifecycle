import React from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Factory,
  Info,
  Pause,
  Play,
  Recycle,
  RotateCcw,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { MachineCutawayInspector } from '../components/process/MachineCutawayInspector';
import { ProcessWalkthroughPanel } from '../components/process/ProcessWalkthroughPanel';
import { GlassCard } from '../components/ui/GlassCard';
import { MetricTile } from '../components/ui/MetricTile';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const ProcessingFacilityView: React.FC = () => {
  const processing = useEnvirobotStore((s) => s.processing);
  const robots = useEnvirobotStore((s) => s.robots);
  const plants = useEnvirobotStore((s) => s.plants);
  const lots = useEnvirobotStore((s) => s.traceabilityLots);
  const selectPlant = useEnvirobotStore((s) => s.selectPlant);
  const setCameraPreset = useEnvirobotStore((s) => s.setCameraPreset);

  const transferRobotHopperToConveyor = useEnvirobotStore((s) => s.transferRobotHopperToConveyor);
  const loadDemoConveyorInput = useEnvirobotStore((s) => s.loadDemoConveyorInput);
  const startFactoryProcessing = useEnvirobotStore((s) => s.startFactoryProcessing);
  const pauseFactoryProcessing = useEnvirobotStore((s) => s.pauseFactoryProcessing);
  const resumeFactoryProcessing = useEnvirobotStore((s) => s.resumeFactoryProcessing);
  const stopFactoryProcessing = useEnvirobotStore((s) => s.stopFactoryProcessing);
  const resetFactoryProcessing = useEnvirobotStore((s) => s.resetFactoryProcessing);
  const nextFactoryStage = useEnvirobotStore((s) => s.nextFactoryStage);
  const prevFactoryStage = useEnvirobotStore((s) => s.prevFactoryStage);
  const startSelectedMachine = useEnvirobotStore((s) => s.startSelectedMachine);
  const stopSelectedMachine = useEnvirobotStore((s) => s.stopSelectedMachine);
  const selectProcessingStation = useEnvirobotStore((s) => s.selectProcessingStation);

  const collectAndCompostHealthyResidue = useEnvirobotStore(
    (s) => s.collectAndCompostHealthyResidue
  );
  const segregateDiseasedResidue = useEnvirobotStore((s) => s.segregateDiseasedResidue);

  const selectedStation =
    processing.stations.find((st) => st.id === processing.selectedStationId) ??
    processing.stations[processing.activeStageIndex] ??
    processing.stations[0];

  const deadPlants = plants.filter((p) => p.isDeadPlant);
  const totalProcessedKg = Math.max(1, processing.hopperInputKg);
  const processingEfficiencyPct = (
    ((processing.lintProducedKg + processing.seedsRecoveredKg) / totalProcessedKg) *
    100
  ).toFixed(1);

  const sb = processing.sortingBreakdown;
  const sortingCategories = [
    {
      label: 'Clean Cotton Accepted (Pre + Fine Cleaned)',
      kg: sb.cleanMatureKg,
      status: 'Sent to Conditioner & Gin',
      barColor: 'bg-emerald-600',
      badgeTone: 'emerald' as const,
    },
    {
      label: 'Lint Cleaner Motes & Rejected Fiber',
      kg: sb.discolouredDamagedKg,
      status: 'Waste Bin C',
      barColor: 'bg-amber-500',
      badgeTone: 'amber' as const,
    },
    {
      label: 'Coarse Stems, Hulls & Leaves (Pre-Cleaner)',
      kg: sb.foreignMaterialKg,
      status: 'Waste Bin A',
      barColor: 'bg-rose-500',
      badgeTone: 'rose' as const,
    },
    {
      label: 'Fine Leaf Flecks & Soil Dust (Fine Cleaner)',
      kg: sb.dryPlantDebrisKg,
      status: 'Waste Bin B',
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

  const lineStatus = processing.processingStatus;
  const robotHopperReadyKg = Number(
    robots
      .filter((r) => r.role === 'harvester')
      .reduce((sum, r) => sum + r.payloadKg, 0)
      .toFixed(1)
  );
  const hasConveyorInput = processing.conveyorPendingInputKg > 0;

  return (
    <div className="space-y-4">
      <SectionHeader
        title="8-Stage Cotton Cleaning & Processing Factory"
        subtitle="Hopper feed, coarse & fine cleaning, conditioning, cutaway ginning, lint cleaning, baling & storage"
        icon={<Factory className="h-4 w-4" />}
        actions={
          <button
            type="button"
            onClick={() => setCameraPreset('processing_plant')}
            className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
          >
            <Eye className="h-3.5 w-3.5" /> Focus Factory Line
          </button>
        }
      />

      {/* Global Conveyor & Processing Line Controls (Never auto-starts; gated on harvested cotton input) */}
      <GlassCard className="p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Conveyor &amp; Cotton Processing Controls
          </div>
          <StatusBadge
            label={
              !hasConveyorInput
                ? 'WAITING FOR HARVESTED COTTON INPUT'
                : `CONVEYOR ${lineStatus.toUpperCase()} · STAGE ${processing.activeStageIndex + 1}/8`
            }
            tone={
              !hasConveyorInput
                ? 'amber'
                : lineStatus === 'running'
                  ? 'emerald'
                  : lineStatus === 'paused'
                    ? 'amber'
                    : 'slate'
            }
            pulse={hasConveyorInput && lineStatus === 'running'}
          />
        </div>

        {/* Robot-to-Conveyor Cotton Transfer Status Banner */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px]">
          <div>
            {hasConveyorInput ? (
              <span className="font-semibold text-emerald-800">
                Feeding Hopper Loaded: {processing.conveyorPendingInputKg.toFixed(1)} kg
                {processing.demoInputLoadedKg > 0
                  ? ` (includes ${processing.demoInputLoadedKg.toFixed(0)} kg Demo Input)`
                  : ' from Harvester Robots'}
              </span>
            ) : (
              <span className="font-semibold text-amber-800">
                Conveyor is waiting for harvested cotton (0.0 kg in Feeding Hopper). Pick bolls with a harvester robot first, or load a labeled demo test batch.
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => transferRobotHopperToConveyor()}
              className="rounded-md border border-emerald-700 bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              Transfer Robot Cotton ({robotHopperReadyKg} kg)
            </button>
            <button
              type="button"
              onClick={loadDemoConveyorInput}
              className="rounded-md border border-sky-300 bg-sky-50 px-2 py-1 text-[10px] font-semibold text-sky-800 hover:bg-sky-100"
              title="Independent test option only — loads a labeled simulated cotton batch"
            >
              Load Demo Input (+60 kg)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(lineStatus === 'idle' || lineStatus === 'stopped') && (
            <button
              type="button"
              onClick={startFactoryProcessing}
              className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Play className="h-3.5 w-3.5" /> Start Conveyor
            </button>
          )}
          {lineStatus === 'running' && (
            <button
              type="button"
              onClick={pauseFactoryProcessing}
              className="flex items-center gap-1 rounded-lg border border-amber-500 bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
            >
              <Pause className="h-3.5 w-3.5" /> Pause Conveyor
            </button>
          )}
          {lineStatus === 'paused' && (
            <button
              type="button"
              onClick={resumeFactoryProcessing}
              className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Play className="h-3.5 w-3.5" /> Resume Conveyor
            </button>
          )}

          <button
            type="button"
            onClick={stopFactoryProcessing}
            className="flex items-center gap-1 rounded-lg border border-rose-600 bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <Square className="h-3.5 w-3.5" /> Stop Conveyor
          </button>

          <button
            type="button"
            onClick={prevFactoryStage}
            disabled={processing.activeStageIndex === 0}
            className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-500 disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev Stage
          </button>

          <button
            type="button"
            onClick={nextFactoryStage}
            disabled={processing.activeStageIndex >= processing.stations.length - 1}
            className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-500 disabled:opacity-45"
          >
            Next Stage <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={resetFactoryProcessing}
            className="ml-auto flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-500"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Processing
          </button>
        </div>
      </GlassCard>

      {/* Enlarged Cutaway Inspection & Live Station Telemetry */}
      {selectedStation && (
        <MachineCutawayInspector
          station={selectedStation}
          processing={processing}
          onStartMachine={startSelectedMachine}
          onStopMachine={stopSelectedMachine}
          onInspectIn3D={(id) => selectProcessingStation(id, true)}
        />
      )}

      {/* 8-Stage Station Selector Grid */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            8 Processing Stations (Click to Select &amp; Inspect Machine)
          </h3>
          <span className="font-mono text-[10px] text-slate-500">
            All quantities simulated
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {processing.stations.map((st, idx) => {
            const isSel = processing.selectedStationId === st.id;
            const isActiveStage = processing.activeStageIndex === idx;
            const running =
              lineStatus === 'running' || st.operationalState === 'running';
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => selectProcessingStation(st.id, false)}
                className={`flex items-start justify-between gap-2 rounded-lg border p-2.5 text-left transition ${
                  isSel || isActiveStage
                    ? 'border-emerald-700 bg-emerald-50 shadow-sm'
                    : 'border-slate-200 bg-slate-50/70 hover:border-emerald-400 hover:bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-700 font-mono text-[10px] font-bold text-white">
                      {st.stationNumber}
                    </span>
                    <span className="truncate text-xs font-bold text-slate-900">
                      {st.machineTitle}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-600">{st.description}</p>
                  <div className="mt-1 flex items-center gap-2 font-mono text-[10px] text-slate-500">
                    <span>In: {st.inputKg.toFixed(0)} kg</span>
                    <span>Out: {st.outputKg.toFixed(0)} kg</span>
                    {st.impuritiesRemovedKg > 0 && (
                      <span className="text-amber-700">
                        -{st.impuritiesRemovedKg.toFixed(1)} kg waste
                      </span>
                    )}
                  </div>
                </div>
                <div className="shrink-0 text-right font-mono text-[10px]">
                  <span
                    className={`inline-block rounded-full px-1.5 py-0.5 font-semibold ${
                      running ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {running ? 'RUN' : st.operationalState.toUpperCase()}
                  </span>
                  <div className="mt-1 text-sky-700">{st.moisturePct}% MC</div>
                </div>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Processing Analytics Metrics */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <MetricTile
          label="Raw Intake (Hopper)"
          value={processing.hopperInputKg.toFixed(0)}
          unit="kg"
          delta="Stage 1 Feeding"
          deltaTone="positive"
          accentColor="emerald"
        />
        <MetricTile
          label="Clean / Impurities"
          value={processing.acceptedCottonKg.toFixed(0)}
          unit={`/ ${processing.foreignMaterialSeparatedKg.toFixed(0)} kg`}
          delta="Coarse + Fine Trash Sep"
          accentColor="cyan"
        />
        <MetricTile
          label="Ginned Lint & Seeds"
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
          delta={`${processing.balesFormedCount} Bales @ ${processing.finishedBaleWeightKg.toFixed(1)} kg`}
          deltaTone="positive"
          accentColor="emerald"
        />
      </div>

      {/* 5-Category Separation Breakdown */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Material Separation &amp; Waste Streams
          </h3>
          <span className="font-mono text-[10px] text-slate-500">
            Mass-Balanced (Simulated): {processing.hopperInputKg.toFixed(1)} kg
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

      {/* Guided Field-to-Factory Lifecycle Walkthrough */}
      <ProcessWalkthroughPanel />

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
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Batch Processing &amp; Ginning Ledger
          </span>
          <span className="flex items-center gap-1 text-[10px] text-slate-500">
            <Info className="h-3 w-3 text-sky-700" /> Educational Simulation
          </span>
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
