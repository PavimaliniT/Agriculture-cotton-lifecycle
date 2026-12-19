import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Workflow,
} from 'lucide-react';
import { BOLL_PROCESS_STAGES } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { GlassCard } from '../ui/GlassCard';
import { StatusBadge } from '../ui/StatusBadge';

const StageInternalDiagram: React.FC<{ stageIndex: number; progressPct: number }> = ({
  stageIndex,
  progressPct,
}) => {
  const p = progressPct / 100;

  return (
    <svg
      viewBox="0 0 340 88"
      className="mt-2.5 h-24 w-full rounded-lg border border-slate-200 bg-slate-900"
    >
      {/* Steps 1–2: Overview & Crop Monitoring */}
      {(stageIndex === 0 || stageIndex === 1) && (
        <g>
          <rect x="20" y="34" width="60" height="36" rx="4" fill="#166534" opacity="0.85" />
          <rect x="90" y="34" width="60" height="36" rx="4" fill="#15803d" opacity="0.85" />
          <rect x="160" y="34" width="60" height="36" rx="4" fill="#b45309" opacity="0.85" />
          <circle cx={60 + p * 140} cy="18" r="6" fill="#38bdf8" />
          <polygon
            points={`${60 + p * 140},24 ${44 + p * 140},50 ${76 + p * 140},50`}
            fill="#38bdf8"
            opacity="0.25"
          />
          <text x="234" y="36" fill="#34d399" fontSize="9" fontFamily="monospace">
            {stageIndex === 0 ? '6 FARM PLOTS SYNCED' : 'IOT + DRONE NDVI'}
          </text>
          <text x="234" y="54" fill="#e2e8f0" fontSize="8" fontFamily="monospace">
            {stageIndex === 0 ? 'Field → Factory Twin' : 'Moisture & Maturity Live'}
          </text>
        </g>
      )}

      {/* Steps 3–4 & 7: Plant Inspection, AI Boll Selection, Field Revisit */}
      {(stageIndex === 2 || stageIndex === 3 || stageIndex === 6) && (
        <g>
          <line x1="80" y1="80" x2="80" y2="22" stroke="#6d4c33" strokeWidth="4" />
          <circle cx="80" cy="44" r="20" fill="#2e7d32" opacity="0.85" />
          <circle cx="94" cy="34" r="7.5" fill="#ffffff" />
          <rect
            x={82 - p * 3}
            y={22 - p * 2}
            width="24"
            height="24"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
          />
          <circle cx="64" cy="54" r="6" fill="#7cb342" />
          <rect x="55" y="45" width="18" height="18" fill="none" stroke="#fbbf24" strokeDasharray="3 2" />
          <text x="128" y="32" fill="#38bdf8" fontSize="9" fontFamily="monospace">
            {stageIndex === 6
              ? 'IMMATURE BOLL RETAINED (+4d REVISIT)'
              : 'OPEN WHITE BOLL SELECTED (96.8%)'}
          </text>
          <text x="128" y="50" fill="#fbbf24" fontSize="8.5" fontFamily="monospace">
            Closed green &amp; damaged bolls skipped
          </text>
        </g>
      )}

      {/* Step 5: Robot Approach */}
      {stageIndex === 4 && (
        <g>
          <line x1="20" y1="68" x2="320" y2="68" stroke="#475569" strokeWidth="3" />
          <rect x={36 + p * 155} y="38" width="46" height="22" rx="4" fill="#f1f5f9" />
          <rect x={40 + p * 155} y="34" width="38" height="6" rx="2" fill="#10b981" />
          <circle cx={48 + p * 155} cy="64" r="6" fill="#0f172a" />
          <circle cx={70 + p * 155} cy="64" r="6" fill="#0f172a" />
          <line x1="260" y1="68" x2="260" y2="24" stroke="#6d4c33" strokeWidth="4" />
          <circle cx="260" cy="36" r="15" fill="#2e7d32" />
          <text x="24" y="22" fill="#34d399" fontSize="9" fontFamily="monospace">
            ROVER APPROACHING TARGET PLANT IN INTER-ROW LANE
          </text>
        </g>
      )}

      {/* Step 6: Precision Picking & Transfer */}
      {stageIndex === 5 && (
        <g>
          <rect x="40" y="44" width="56" height="26" rx="4" fill="#f1f5f9" />
          <line
            x1="96"
            y1="48"
            x2={145 + Math.sin(p * Math.PI) * 30}
            y2={42 + (p < 0.5 ? p * 24 : (1 - p) * 24)}
            stroke="#38bdf8"
            strokeWidth="4"
          />
          <line x1="210" y1="80" x2="210" y2="22" stroke="#6d4c33" strokeWidth="4" />
          <circle cx="210" cy="44" r="18" fill="#2e7d32" />
          <circle cx={p > 0.65 ? 95 : 192} cy="40" r="7" fill="#ffffff" />
          <text x="24" y="22" fill="#e2e8f0" fontSize="9" fontFamily="monospace">
            {p < 0.45 ? 'EXTEND & GRIP BOLL' : p < 0.75 ? 'DETACH WHITE LINT' : 'RELEASE INTO HOPPER'}
          </text>
        </g>
      )}

      {/* Steps 8–15: Factory Stages & Farm Analytics */}
      {stageIndex >= 7 && (
        <g>
          <rect x="20" y="46" width="215" height="9" rx="3" fill="#475569" />
          <rect x="60" y="24" width="56" height="22" rx="4" fill="#334155" stroke="#94a3b8" />
          <rect x="135" y="24" width="60" height="22" rx="4" fill="#14532d" stroke="#34d399" />
          <circle cx={32 + p * 185} cy="38" r="6.5" fill="#ffffff" />
          <rect x="245" y="20" width="80" height="44" rx="4" fill="#1e293b" stroke="#059669" />
          <text x="253" y="37" fill="#34d399" fontSize="8.5" fontFamily="monospace">
            STAGE {stageIndex - 6}/8
          </text>
          <text x="253" y="53" fill="#ffffff" fontSize="8" fontFamily="monospace">
            SYNCED RECORD
          </text>
        </g>
      )}
    </svg>
  );
};

export const ProcessWalkthroughPanel: React.FC = () => {
  const [showGuide, setShowGuide] = useState(true);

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
  const skipProcessStep = useEnvirobotStore((s) => s.skipProcessStep);
  const restartProcess = useEnvirobotStore((s) => s.restartProcess);
  const exitWalkthrough = useEnvirobotStore((s) => s.exitWalkthrough);
  const setProcessStage = useEnvirobotStore((s) => s.setProcessStage);
  const setProcessSpeed = useEnvirobotStore((s) => s.setProcessSpeed);
  const setWalkthroughFollowCamera = useEnvirobotStore((s) => s.setWalkthroughFollowCamera);
  const focusCoordinates = useEnvirobotStore((s) => s.focusCoordinates);

  const activeRobot = robots.find((r) => r.id === activeRobotId) ?? robots[0];
  const targetPlant =
    plants.find((p) => p.id === activeRobot?.targetPlantId) ??
    plants.find((p) => p.openBolls > 0) ??
    plants[0];

  const currentStage = BOLL_PROCESS_STAGES[processWalkthrough.stageIndex] ?? BOLL_PROCESS_STAGES[0];
  const isRunning = processWalkthrough.isPlaying && !processWalkthrough.isPaused;
  const followCamera = processWalkthrough.followCamera !== false;

  const handleFocusStageIn3D = () => {
    const pos = currentStage.focusPosition;
    const tgt = currentStage.focusTarget;
    focusCoordinates(tgt, [pos[0] - tgt[0], pos[1] - tgt[1], pos[2] - tgt[2]]);
  };

  return (
    <GlassCard className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <Workflow className="h-4 w-4 text-emerald-700" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              15-Step Interactive Ecosystem Walkthrough
            </h3>
            <p className="text-[11px] text-slate-600">
              Complete farm-to-bale guided tour — pause, skip, or explore freely anytime
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWalkthroughFollowCamera(!followCamera)}
            className={`flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-semibold ${
              followCamera
                ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
            title="Toggle smooth camera focus between walkthrough steps"
          >
            <Compass className="h-3 w-3" />
            {followCamera ? 'Auto-Focus ON' : 'Explore Free'}
          </button>

          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => setProcessSpeed(0.5)}
              className={`rounded px-1.5 py-0.5 font-semibold ${
                processWalkthrough.speedMultiplier <= 0.5
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600'
              }`}
            >
              0.5×
            </button>
            <button
              type="button"
              onClick={() => setProcessSpeed(1)}
              className={`rounded px-1.5 py-0.5 font-semibold ${
                processWalkthrough.speedMultiplier >= 1
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600'
              }`}
            >
              1×
            </button>
          </div>

          <StatusBadge
            label={
              isRunning
                ? `PLAYING ${currentStage.stepNumber}/15`
                : processWalkthrough.isPaused
                  ? 'PAUSED'
                  : `STEP ${currentStage.stepNumber}/15`
            }
            tone={isRunning ? 'emerald' : 'cyan'}
            pulse={isRunning}
          />
        </div>
      </div>

      {/* 15-Step Interactive Grid */}
      <div className="mt-3 grid grid-cols-3 gap-1 sm:grid-cols-5">
        {BOLL_PROCESS_STAGES.map((stage, idx) => {
          const isCompleted = idx < processWalkthrough.stageIndex;
          const isCurrent = idx === processWalkthrough.stageIndex;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setProcessStage(idx)}
              className={`rounded-lg border px-1.5 py-1 text-left transition ${
                isCurrent
                  ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                  : isCompleted
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
              }`}
              title={`${stage.stepNumber}. ${stage.name}`}
            >
              <div className="flex items-center justify-between font-mono text-[9.5px] font-bold">
                <span>{stage.shortName}</span>
                {isCompleted && <CheckCircle2 className="h-2.5 w-2.5 text-emerald-600" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Current Step Explanation & Progress */}
      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-slate-900">
            Step {currentStage.stepNumber} of {BOLL_PROCESS_STAGES.length}: {currentStage.name}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFocusStageIn3D}
              className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-800"
            >
              <Eye className="h-3 w-3" /> Focus Step
            </button>
            <span className="font-mono text-[11px] font-semibold text-emerald-800">
              {processWalkthrough.stageProgressPct.toFixed(0)}%
            </span>
          </div>
        </div>
        <p className="mt-1 text-xs text-slate-700">{currentStage.explanation}</p>

        <StageInternalDiagram
          stageIndex={processWalkthrough.stageIndex}
          progressPct={processWalkthrough.stageProgressPct}
        />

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

      {/* Step Explanation Breakdown */}
      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
        <button
          type="button"
          onClick={() => setShowGuide((g) => !g)}
          className="flex w-full items-center justify-between text-left text-xs font-bold text-slate-800"
        >
          <span className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
            Walkthrough Guide — Step {currentStage.stepNumber}
          </span>
          <span className="font-mono text-[10px] text-emerald-700">
            {showGuide ? 'Hide' : 'Show'}
          </span>
        </button>

        {showGuide && (
          <div className="mt-2 space-y-1 border-t border-slate-200 pt-2 text-[11px] text-slate-700">
            <div>
              <span className="font-semibold text-slate-900">What happens:</span>{' '}
              {currentStage.guideWhatHappens}
            </div>
            <div>
              <span className="font-semibold text-slate-900">Why it matters:</span>{' '}
              {currentStage.guideWhyItMatters}
            </div>
            <div>
              <span className="font-semibold text-emerald-800">Look in 3D:</span>{' '}
              {currentStage.guideLookIn3D}
            </div>
          </div>
        )}
      </div>

      {/* Shared Digital Twin Telemetry Bar */}
      <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[11px] sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <div className="text-[10px] text-slate-500">Target Plant / Boll</div>
          <div className="font-bold text-slate-900">
            {targetPlant?.id.slice(-5).toUpperCase()} · {processWalkthrough.targetBollLabel}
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
          <div className="text-[10px] text-slate-500">Lint / Seeds</div>
          <div className="font-bold text-slate-900">
            {processing.lintProducedKg.toFixed(0)} / {processing.seedsRecoveredKg.toFixed(0)} kg
          </div>
        </div>
      </div>

      {/* Full Walkthrough Controls */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {!processWalkthrough.isPlaying ? (
            <button
              type="button"
              onClick={playProcess}
              className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Play className="h-3.5 w-3.5" /> Start Walkthrough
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
              className="flex items-center gap-1 rounded-lg border border-amber-400 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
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
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>

          <button
            type="button"
            onClick={nextProcessStep}
            disabled={processWalkthrough.stageIndex >= BOLL_PROCESS_STAGES.length - 1}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-500 disabled:opacity-45"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={skipProcessStep}
            disabled={processWalkthrough.stageIndex >= BOLL_PROCESS_STAGES.length - 1}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-500 disabled:opacity-45"
          >
            <SkipForward className="h-3.5 w-3.5" /> Skip
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={restartProcess}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-500"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restart
          </button>
          <button
            type="button"
            onClick={exitWalkthrough}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-400 hover:text-rose-700"
          >
            <LogOut className="h-3.5 w-3.5" /> Exit
          </button>
        </div>
      </div>
    </GlassCard>
  );
};
