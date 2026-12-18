import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  RotateCcw,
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
      viewBox="0 0 320 96"
      className="mt-2.5 h-24 w-full rounded-lg border border-slate-200 bg-slate-900"
    >
      {/* Stage 1: Detection */}
      {stageIndex === 0 && (
        <g>
          <line x1="80" y1="84" x2="80" y2="28" stroke="#6d4c33" strokeWidth="4" />
          <circle cx="80" cy="48" r="22" fill="#2e7d32" opacity="0.85" />
          <circle cx="92" cy="36" r="8" fill="#ffffff" />
          <rect
            x={80 - p * 4}
            y={24 - p * 2}
            width={24 + p * 4}
            height={24 + p * 4}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
          />
          <circle cx="66" cy="56" r="6" fill="#7cb342" />
          <rect x="57" y="47" width="18" height="18" fill="none" stroke="#fbbf24" strokeDasharray="3 2" />
          <text x="128" y="34" fill="#38bdf8" fontSize="9.5" fontFamily="monospace">
            OPEN BOLL DETECTED (96.8%)
          </text>
          <text x="128" y="52" fill="#fbbf24" fontSize="8.5" fontFamily="monospace">
            IMMATURE BOLL → RETAIN ON PLANT
          </text>
          <text x="128" y="70" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            AI Vision marks target for selective pick
          </text>
        </g>
      )}

      {/* Stage 2: Robot Positioning */}
      {stageIndex === 1 && (
        <g>
          <line x1="20" y1="74" x2="300" y2="74" stroke="#475569" strokeWidth="3" />
          <rect x={40 + p * 145} y="42" width="46" height="24" rx="4" fill="#f1f5f9" />
          <rect x={44 + p * 145} y="38" width="38" height="6" rx="2" fill="#10b981" />
          <circle cx={52 + p * 145} cy="70" r="6" fill="#0f172a" />
          <circle cx={74 + p * 145} cy="70" r="6" fill="#0f172a" />
          <line x1="255" y1="74" x2="255" y2="26" stroke="#6d4c33" strokeWidth="4" />
          <circle cx="255" cy="40" r="16" fill="#2e7d32" />
          <circle cx="246" cy="36" r="6" fill="#ffffff" />
          <text x="24" y="24" fill="#34d399" fontSize="9" fontFamily="monospace">
            INTER-ROW APPROACH → TARGET ALIGNMENT
          </text>
        </g>
      )}

      {/* Stage 3: Cotton Picking (Slow 3-step arm motion) */}
      {stageIndex === 2 && (
        <g>
          <rect x="45" y="48" width="52" height="28" rx="4" fill="#f1f5f9" />
          <line
            x1="97"
            y1="52"
            x2={140 + Math.sin(p * Math.PI) * 28}
            y2={p < 0.5 ? 40 + p * 28 : 54 - (p - 0.5) * 20}
            stroke="#38bdf8"
            strokeWidth="4"
          />
          <line x1="205" y1="84" x2="205" y2="26" stroke="#6d4c33" strokeWidth="4" />
          <circle cx="205" cy="48" r="20" fill="#2e7d32" />
          <circle
            cx={p > 0.7 ? 168 : 188}
            cy={44}
            r="7.5"
            fill="#ffffff"
          />
          <circle cx="215" cy="58" r="5.5" fill="#7cb342" />
          <text x="24" y="22" fill="#e2e8f0" fontSize="9" fontFamily="monospace">
            {p < 0.35 ? '1. LOWERING ARM' : p < 0.7 ? '2. GRIPPING OPEN BOLL' : '3. DETACHING (IMMATURE SAFE)'}
          </text>
        </g>
      )}

      {/* Stage 4: Cotton Collection */}
      {stageIndex === 3 && (
        <g>
          <rect x="65" y="34" width="66" height="42" rx="4" fill="#1e293b" stroke="#64748b" />
          <rect x="70" y={70 - p * 24} width="56" height={8 + p * 24} fill="#ffffff" rx="2" />
          <circle cx={170 - p * 72} cy={38 - Math.sin(p * Math.PI) * 16} r="7" fill="#ffffff" />
          <text x="155" y="42" fill="#34d399" fontSize="9.5" fontFamily="monospace">
            GRIPPER → HOPPER (+4.2 kg)
          </text>
          <text x="155" y="60" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
            Updating picked boll &amp; batch weight
          </text>
        </g>
      )}

      {/* Stage 5: Initial Cleaning */}
      {stageIndex === 4 && (
        <g>
          <rect x="45" y="24" width="110" height="40" rx="18" fill="#475569" stroke="#94a3b8" />
          <circle cx={55 + p * 90} cy="44" r="7" fill="#ffffff" />
          <circle cx="85" cy={58 + p * 22} r="3.5" fill="#a16207" />
          <circle cx="115" cy={58 + p * 22} r="3.5" fill="#78350f" />
          <rect x="72" y="76" width="58" height="14" rx="2" fill="#78350f" />
          <text x="172" y="36" fill="#e2e8f0" fontSize="9" fontFamily="monospace">
            ROTARY DRUM CLEANER
          </text>
          <text x="172" y="54" fill="#fbbf24" fontSize="8.5" fontFamily="monospace">
            Dry leaves &amp; stems drop below
          </text>
          <text x="172" y="72" fill="#34d399" fontSize="8.5" fontFamily="monospace">
            Cleaned seed-cotton exits →
          </text>
        </g>
      )}

      {/* Stage 6: Quality Sorting */}
      {stageIndex === 5 && (
        <g>
          <rect x="24" y="46" width="190" height="8" rx="3" fill="#475569" />
          <rect x="95" y="18" width="44" height="18" rx="3" fill="#0284c7" />
          <polygon points="105,36 129,36 138,46 96,46" fill="#38bdf8" opacity="0.3" />
          <circle cx={34 + p * 170} cy="40" r="6.5" fill="#ffffff" />
          <rect x="225" y="20" width="76" height="18" rx="3" fill="#15803d" />
          <text x="232" y="32" fill="#ffffff" fontSize="8" fontFamily="monospace">
            ACCEPTED 76%
          </text>
          <rect x="225" y="43" width="76" height="18" rx="3" fill="#d97706" />
          <text x="232" y="55" fill="#ffffff" fontSize="8" fontFamily="monospace">
            DAMAGED 11%
          </text>
          <rect x="225" y="66" width="76" height="18" rx="3" fill="#dc2626" />
          <text x="232" y="78" fill="#ffffff" fontSize="8" fontFamily="monospace">
            FOREIGN 13%
          </text>
        </g>
      )}

      {/* Stage 7: Ginning */}
      {stageIndex === 6 && (
        <g>
          <rect x="65" y="24" width="78" height="48" rx="6" fill="#15803d" />
          <circle cx="104" cy="48" r="14" fill="#cbd5e1" />
          <circle cx={34 + p * 35} cy="48" r="7" fill="#ffffff" />
          {/* Lint goes right/up; Seeds drop down */}
          <line x1="143" y1="36" x2="210" y2="26" stroke="#ffffff" strokeWidth="4" strokeDasharray="6 4" />
          <text x="216" y="30" fill="#ffffff" fontSize="9" fontFamily="monospace">
            LINT FIBER (39%)
          </text>
          <line x1="143" y1="58" x2="210" y2="72" stroke="#f59e0b" strokeWidth="4" strokeDasharray="5 4" />
          <text x="216" y="76" fill="#fbbf24" fontSize="9" fontFamily="monospace">
            COTTONSEED (57%)
          </text>
        </g>
      )}

      {/* Stage 8: Bale Formation */}
      {stageIndex === 7 && (
        <g>
          <rect x="60" y="18" width="84" height="62" fill="none" stroke="#94a3b8" strokeWidth="3" />
          <rect x="68" y={22 + p * 22} width="68" height="10" fill="#0284c7" />
          <rect x="70" y={54 - (1 - p) * 10} width="64" height={34 - p * 12} fill="#ffffff" rx="2" />
          <text x="160" y="38" fill="#ffffff" fontSize="9.5" fontFamily="monospace">
            HYDRAULIC PRESS BALE
          </text>
          <text x="160" y="56" fill="#34d399" fontSize="8.5" fontFamily="monospace">
            Target ~52 kg · Strapped &amp; Tagged
          </text>
        </g>
      )}

      {/* Stage 9: Storage */}
      {stageIndex === 8 && (
        <g>
          <rect x="180" y="20" width="112" height="58" rx="4" fill="#1e293b" stroke="#16a34a" strokeWidth="2" />
          <rect x={44 + p * 155} y="46" width="38" height="26" rx="2" fill="#ffffff" />
          <text x="190" y="36" fill="#34d399" fontSize="8.5" fontFamily="monospace">
            WAREHOUSE BAY W-02
          </text>
          <text x="190" y="52" fill="#e2e8f0" fontSize="8" fontFamily="monospace">
            Grade A+ · 21.4°C · 46% RH
          </text>
          <text x="24" y="30" fill="#38bdf8" fontSize="8.5" fontFamily="monospace">
            BALE STORED &amp; TRACEABLE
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
  const restartProcess = useEnvirobotStore((s) => s.restartProcess);
  const setProcessStage = useEnvirobotStore((s) => s.setProcessStage);
  const setProcessSpeed = useEnvirobotStore((s) => s.setProcessSpeed);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const selectPlant = useEnvirobotStore((s) => s.selectPlant);

  const activeRobot = robots.find((r) => r.id === activeRobotId) ?? robots[0];
  const targetPlant =
    plants.find((p) => p.id === activeRobot?.targetPlantId) ??
    plants.find((p) => p.openBolls > 0) ??
    plants[0];

  const currentStage = BOLL_PROCESS_STAGES[processWalkthrough.stageIndex] ?? BOLL_PROCESS_STAGES[0];
  const isRunning = processWalkthrough.isPlaying && !processWalkthrough.isPaused;

  const handleFocusStageIn3D = () => {
    if (currentStage.stationId) {
      selectEntity({ type: 'processing_station', id: currentStage.stationId }, true);
    } else if (processWalkthrough.stageIndex === 0 && targetPlant) {
      selectPlant(targetPlant.id, true);
    } else if (activeRobot) {
      selectEntity({ type: 'robot', id: activeRobot.id }, true);
    }
  };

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
              Slow, step-by-step animated demonstration of picking, sorting, ginning &amp; storage
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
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
              0.5× Slow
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
              1× Normal
            </button>
          </div>
          <StatusBadge
            label={isRunning ? 'PLAYING STAGE' : processWalkthrough.isPaused ? 'PAUSED' : 'STEP READY'}
            tone={isRunning ? 'emerald' : 'cyan'}
            pulse={isRunning}
          />
        </div>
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

      {/* Current Stage Explanation + Internal Animated Diagram */}
      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-slate-900">
            Stage {currentStage.stepNumber}: {currentStage.name}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFocusStageIn3D}
              className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-800"
            >
              <Eye className="h-3 w-3" /> Look in 3D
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

      {/* Guided Walkthrough Guide */}
      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
        <button
          type="button"
          onClick={() => setShowGuide((g) => !g)}
          className="flex w-full items-center justify-between text-left text-xs font-bold text-slate-800"
        >
          <span className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
            Walkthrough Guide — Stage {currentStage.stepNumber} Breakdown
          </span>
          <span className="font-mono text-[10px] text-emerald-700">
            {showGuide ? 'Hide Guide' : 'Show Guide'}
          </span>
        </button>

        {showGuide && (
          <div className="mt-2 space-y-1.5 border-t border-slate-200 pt-2 text-[11px] text-slate-700">
            <div>
              <span className="font-semibold text-slate-900">What happens inside:</span>{' '}
              {currentStage.guideWhatHappens}
            </div>
            <div>
              <span className="font-semibold text-slate-900">Why it matters:</span>{' '}
              {currentStage.guideWhyItMatters}
            </div>
            <div>
              <span className="font-semibold text-emerald-800">Where to look in 3D:</span>{' '}
              {currentStage.guideLookIn3D}
            </div>
          </div>
        )}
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
