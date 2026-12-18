import React from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Workflow,
} from 'lucide-react';
import { BOLL_PROCESS_STAGES } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { GlassCard } from '../ui/GlassCard';
import { StatusBadge } from '../ui/StatusBadge';

export const ProcessWalkthroughPanel: React.FC = () => {
  const processWalkthrough = useEnvirobotStore((s) => s.processWalkthrough);
  const robots = useEnvirobotStore((s) => s.robots);
  const activeRobotId = useEnvirobotStore((s) => s.activeRobotId);
  const plants = useEnvirobotStore((s) => s.plants);
  const processing = useEnvirobotStore((s) => s.processing);

  const playProcess = useEnvirobotStore((s) => s.playProcess);
  const pauseProcess = useEnvirobotStore((s) => s.pauseProcess);
  const resumeProcess = useEnvirobotStore((s) => s.resumeProcess);
  const nextProcessStep = useEnvirobotStore((s) => s.nextProcessStep);
  const prevProcessStep = useEnvirobotStore((s) => s.prevProcessStep);
  const restartProcess = useEnvirobotStore((s) => s.restartProcess);
  const setProcessStage = useEnvirobotStore((s) => s.setProcessStage);

  const activeRobot = robots.find((r) => r.id === activeRobotId) ?? robots[0];
  const targetPlant =
    plants.find((p) => p.id === activeRobot?.targetPlantId) ??
    plants.find((p) => p.openBolls > 0) ??
    plants[0];

  const currentStage = BOLL_PROCESS_STAGES[processWalkthrough.stageIndex] ?? BOLL_PROCESS_STAGES[0];
  const isRunning = processWalkthrough.isPlaying && !processWalkthrough.isPaused;

  return (
    <GlassCard className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <Workflow className="h-4 w-4 text-emerald-700" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              9-Stage Cotton Boll Lifecycle Walkthrough
            </h3>
            <p className="text-[11px] text-slate-600">
              Step-by-step detection, picking, sorting, ginning &amp; storage demonstration
            </p>
          </div>
        </div>
        <StatusBadge
          label={isRunning ? 'PLAYING STAGE' : processWalkthrough.isPaused ? 'PAUSED' : 'STEP READY'}
          tone={isRunning ? 'emerald' : 'cyan'}
          pulse={isRunning}
        />
      </div>

      {/* 9-Stage Step Indicator Strip */}
      <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-9">
        {BOLL_PROCESS_STAGES.map((stage, idx) => {
          const isCompleted = idx < processWalkthrough.stageIndex;
          const isCurrent = idx === processWalkthrough.stageIndex;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setProcessStage(idx)}
              className={`rounded-lg border px-1.5 py-1.5 text-center transition ${
                isCurrent
                  ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                  : isCompleted
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300'
              }`}
              title={`${stage.stepNumber}. ${stage.name}`}
            >
              <div className="flex items-center justify-center gap-1 font-mono text-[10px] font-bold">
                <span>{stage.stepNumber}</span>
                {isCompleted && <CheckCircle2 className="h-2.5 w-2.5 text-emerald-600" />}
              </div>
              <div className="mt-0.5 truncate text-[9px] font-semibold">{stage.shortName}</div>
            </button>
          );
        })}
      </div>

      {/* Current Stage Visual Card & Explanation */}
      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-slate-900">
            Stage {currentStage.stepNumber}: {currentStage.name}
          </div>
          <span className="font-mono text-[11px] font-semibold text-emerald-800">
            {processWalkthrough.stageProgressPct.toFixed(0)}%
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-700">{currentStage.explanation}</p>

        {/* Progress Bar */}
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-100">
          <div
            className="h-full rounded-full bg-emerald-700 transition-all duration-150"
            style={{ width: `${Math.max(4, processWalkthrough.stageProgressPct)}%` }}
          />
        </div>

        <div className="mt-2 font-mono text-[11px] font-semibold text-sky-800">
          ▶ {processWalkthrough.subActionLabel}
        </div>
      </div>

      {/* Synchronized Process Status Display */}
      <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[11px] sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <div className="text-[10px] text-slate-500">Target Plant &amp; Boll</div>
          <div className="font-bold text-slate-900">
            {targetPlant?.id.slice(-5).toUpperCase()} · {processWalkthrough.targetBollConfidencePct}%
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <div className="text-[10px] text-slate-500">Bolls Picked / Rem</div>
          <div className="font-bold text-emerald-700">
            {activeRobot?.bollsPickedSession ?? 0} / {targetPlant?.openBolls ?? 0}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <div className="text-[10px] text-slate-500">Collected Weight</div>
          <div className="font-bold text-sky-700">{processing.totalHarvestedKg.toFixed(1)} kg</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <div className="text-[10px] text-slate-500">Accepted / Rejected</div>
          <div className="font-bold text-slate-900">
            {processing.acceptedCottonKg.toFixed(0)} / {processing.rejectedCottonKg.toFixed(0)} kg
          </div>
        </div>
      </div>

      {/* Walkthrough Controls */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {!processWalkthrough.isPlaying ? (
            <button
              type="button"
              onClick={playProcess}
              className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Play className="h-3.5 w-3.5" /> Play
            </button>
          ) : processWalkthrough.isPaused ? (
            <button
              type="button"
              onClick={resumeProcess}
              className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Play className="h-3.5 w-3.5" /> Resume
            </button>
          ) : (
            <button
              type="button"
              onClick={pauseProcess}
              className="flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              <Pause className="h-3.5 w-3.5" /> Pause
            </button>
          )}

          <button
            type="button"
            onClick={prevProcessStep}
            disabled={processWalkthrough.stageIndex === 0}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-500 disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Previous Step
          </button>

          <button
            type="button"
            onClick={nextProcessStep}
            disabled={processWalkthrough.stageIndex === 8}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-500 disabled:opacity-45"
          >
            Next Step <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={restartProcess}
          className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-500"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Restart Process
        </button>
      </div>
    </GlassCard>
  );
};
