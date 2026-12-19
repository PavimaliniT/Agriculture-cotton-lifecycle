import React from 'react';
import {
  CheckCircle2,
  Eye,
  Hand,
  Pause,
  Play,
  RotateCcw,
  Scan,
  Square,
  Target,
  XCircle,
} from 'lucide-react';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { CottonBollCategory } from '../../types';
import { GlassCard } from '../ui/GlassCard';
import { StatusBadge } from '../ui/StatusBadge';

const CATEGORY_META: Record<
  CottonBollCategory,
  { label: string; tone: 'emerald' | 'amber' | 'rose' | 'cyan' | 'slate' }
> = {
  mature_open: { label: 'Mature Open Boll', tone: 'emerald' },
  partially_opened: { label: 'Partially Opened', tone: 'cyan' },
  immature_unopened: { label: 'Immature (Closed)', tone: 'amber' },
  damaged_rotten: { label: 'Damaged / Rotten', tone: 'rose' },
  empty_harvested: { label: 'Empty / Harvested', tone: 'slate' },
};

export const BollSelectionPanel: React.FC = () => {
  const plants = useEnvirobotStore((s) => s.plants);
  const robots = useEnvirobotStore((s) => s.robots);
  const activeRobotId = useEnvirobotStore((s) => s.activeRobotId);
  const selectedPlantId = useEnvirobotStore((s) => s.selectedPlantId);
  const selectedBollId = useEnvirobotStore((s) => s.selectedBollId);

  const selectPlant = useEnvirobotStore((s) => s.selectPlant);
  const selectBoll = useEnvirobotStore((s) => s.selectBoll);
  const moveRobotToPlant = useEnvirobotStore((s) => s.moveRobotToPlant);
  const startPlantScanning = useEnvirobotStore((s) => s.startPlantScanning);
  const pickSelectedBoll = useEnvirobotStore((s) => s.pickSelectedBoll);
  const pauseRobotPicking = useEnvirobotStore((s) => s.pauseRobotPicking);
  const resumeRobotPicking = useEnvirobotStore((s) => s.resumeRobotPicking);
  const stopRobotPicking = useEnvirobotStore((s) => s.stopRobotPicking);
  const resetRobotPicking = useEnvirobotStore((s) => s.resetRobotPicking);

  const activeRobot = robots.find((r) => r.id === activeRobotId) ?? robots[0];
  const matureAndFloweringPlants = plants.filter(
    (p) => !p.isDeadPlant && p.bolls.length > 0
  );
  const currentPlant =
    plants.find((p) => p.id === selectedPlantId) ?? matureAndFloweringPlants[0];

  const currentBoll =
    currentPlant?.bolls.find((b) => b.id === selectedBollId) ?? currentPlant?.bolls[0];

  const isRunning =
    Boolean(activeRobot?.pickingSequenceActive) && !activeRobot?.pickingSequencePaused;

  if (!currentPlant || !activeRobot) return null;

  return (
    <GlassCard className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-emerald-700" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              AI Individual Cotton-Boll Selection &amp; Picking
            </h3>
            <p className="text-[11px] text-slate-600">
              Click a plant or individual boll in 3D or below to inspect maturity, quality &amp; selective picking
            </p>
          </div>
        </div>
        <StatusBadge
          label={`Plant ${currentPlant.plotId.toUpperCase()}·R${currentPlant.row + 1}C${currentPlant.col + 1}`}
          tone="emerald"
        />
      </div>

      {/* Plant Selection + Detailed Action Buttons */}
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <div className="min-w-[180px] flex-1">
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Select Plant ({matureAndFloweringPlants.length} with bolls)
          </label>
          <select
            value={currentPlant.id}
            onChange={(e) => selectPlant(e.target.value, true)}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
          >
            {matureAndFloweringPlants.map((pl) => (
              <option key={pl.id} value={pl.id}>
                {pl.plotId.toUpperCase()} · R{pl.row + 1}C{pl.col + 1} ({pl.openBolls} mature, {pl.unopenedBolls} immature)
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => selectPlant(currentPlant.id, true)}
          className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-500"
        >
          <Eye className="h-3.5 w-3.5 text-emerald-700" /> Focus Plant
        </button>

        <button
          type="button"
          onClick={() => moveRobotToPlant(currentPlant.id)}
          className="flex items-center gap-1 rounded-lg border border-sky-700 bg-sky-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800"
        >
          Drive Rover Here
        </button>
      </div>

      {/* Sequence Controls */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => startPlantScanning(currentPlant.id)}
          className="flex items-center gap-1 rounded-lg border border-cyan-700 bg-cyan-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-cyan-800"
        >
          <Scan className="h-3.5 w-3.5" /> Start Scanning
        </button>

        {!activeRobot.pickingSequenceActive ? (
          <button
            type="button"
            onClick={pickSelectedBoll}
            className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Hand className="h-3.5 w-3.5" /> Pick Selected Boll
          </button>
        ) : activeRobot.pickingSequencePaused ? (
          <button
            type="button"
            onClick={resumeRobotPicking}
            className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Play className="h-3.5 w-3.5" /> Resume Pick
          </button>
        ) : (
          <button
            type="button"
            onClick={pauseRobotPicking}
            className="flex items-center gap-1 rounded-lg border border-amber-500 bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
          >
            <Pause className="h-3.5 w-3.5" /> Pause
          </button>
        )}

        <button
          type="button"
          onClick={stopRobotPicking}
          className="flex items-center gap-1 rounded-lg border border-rose-600 bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
        >
          <Square className="h-3.5 w-3.5" /> Stop
        </button>

        <button
          type="button"
          onClick={resetRobotPicking}
          className="ml-auto flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-500"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Rover
        </button>
      </div>

      {/* Live Arm Harvesting Progress Bar */}
      {(activeRobot.pickingSequenceActive || activeRobot.armPhase !== 'idle') && (
        <div className="mt-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-2">
          <div className="flex items-center justify-between font-mono text-[11px] font-semibold text-emerald-900">
            <span>▶ {activeRobot.movementStatus}</span>
            <span>{Math.round(activeRobot.pickingStepProgress ?? 0)}%</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-emerald-200">
            <div
              className="h-full rounded-full bg-emerald-700 transition-all duration-200"
              style={{ width: `${Math.max(5, activeRobot.pickingStepProgress ?? 0)}%` }}
            />
          </div>
        </div>
      )}

      {/* Individual Boll Classification Cards on Selected Plant */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
          <span>Detected Bolls on {currentPlant.id.toUpperCase()} ({currentPlant.bolls.length} total)</span>
          <span>Click Boll to Select Target</span>
        </div>

        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {currentPlant.bolls.map((boll) => {
            const meta = CATEGORY_META[boll.category];
            const isSel = currentBoll?.id === boll.id;
            return (
              <button
                key={boll.id}
                type="button"
                onClick={() => selectBoll(boll.id)}
                className={`rounded-lg border p-2 text-left transition ${
                  isSel
                    ? 'border-emerald-700 bg-emerald-50 shadow-sm'
                    : 'border-slate-200 bg-slate-50/70 hover:border-emerald-400 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-mono text-[11px] font-bold text-slate-900">
                    {boll.id}
                  </span>
                  <StatusBadge label={meta.label} tone={meta.tone} />
                </div>

                <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-slate-600">
                  <span>Maturity: {boll.maturityPct}%</span>
                  <span>Conf: {boll.confidencePct}%</span>
                  <span className="font-semibold text-slate-800">{boll.estimatedQuality}</span>
                </div>

                <div className="mt-1 flex items-start gap-1 text-[10px]">
                  {boll.eligible ? (
                    <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-700" />
                  ) : (
                    <XCircle className="mt-0.5 h-3 w-3 shrink-0 text-amber-600" />
                  )}
                  <span className={boll.eligible ? 'font-medium text-emerald-800' : 'text-slate-600'}>
                    {boll.reason}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {isRunning && (
        <div className="mt-2 text-[10px] font-mono text-emerald-700">
          Live simulation synchronized: Plant → Gripper → Hopper → Plot &amp; Factory Intake
        </div>
      )}
    </GlassCard>
  );
};
