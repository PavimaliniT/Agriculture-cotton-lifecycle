import React, { useEffect } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Gamepad2,
  Hand,
  OctagonX,
  PackageCheck,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { GlassCard } from '../ui/GlassCard';
import { StatusBadge } from '../ui/StatusBadge';

export const ManualRobotControlPanel: React.FC = () => {
  const robots = useEnvirobotStore((s) => s.robots);
  const activeRobotId = useEnvirobotStore((s) => s.activeRobotId);
  const setActiveRobotId = useEnvirobotStore((s) => s.setActiveRobotId);
  const plants = useEnvirobotStore((s) => s.plants);
  const setTargetPlant = useEnvirobotStore((s) => s.setTargetPlant);

  const moveRobotManual = useEnvirobotStore((s) => s.moveRobotManual);
  const moveRobotToPlant = useEnvirobotStore((s) => s.moveRobotToPlant);
  const sendRobotToChargingStation = useEnvirobotStore((s) => s.sendRobotToChargingStation);
  const stopRobotManual = useEnvirobotStore((s) => s.stopRobotManual);
  const adjustRobotArm = useEnvirobotStore((s) => s.adjustRobotArm);
  const manualPickBoll = useEnvirobotStore((s) => s.manualPickBoll);
  const manualReleaseBoll = useEnvirobotStore((s) => s.manualReleaseBoll);

  const activeRobot = robots.find((r) => r.id === activeRobotId) ?? robots[0];
  const maturePlants = plants.filter((p) => p.openBolls > 0);
  const headingDeg = Math.round(((activeRobot?.headingRad ?? 0) * 180) / Math.PI) % 360;

  // WASD Keyboard controls for robot drive (Arrow keys reserved cleanly for Farm Camera Navigation)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === 'w') {
        e.preventDefault();
        moveRobotManual('forward');
      } else if (key === 's') {
        e.preventDefault();
        moveRobotManual('backward');
      } else if (key === 'a') {
        e.preventDefault();
        moveRobotManual('left');
      } else if (key === 'd') {
        e.preventDefault();
        moveRobotManual('right');
      } else if (e.key === ' ') {
        e.preventDefault();
        stopRobotManual();
      } else if (key === 'q') {
        adjustRobotArm(0.2);
      } else if (key === 'e') {
        adjustRobotArm(-0.2);
      } else if (key === 'p') {
        manualPickBoll();
      } else if (key === 'r') {
        manualReleaseBoll();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [adjustRobotArm, manualPickBoll, manualReleaseBoll, moveRobotManual, stopRobotManual]);

  if (!activeRobot) return null;

  return (
    <GlassCard className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <Gamepad2 className="h-4 w-4 text-emerald-700" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Manual Robot &amp; Robotic Arm Control
            </h3>
            <p className="text-[11px] text-slate-600">
              WASD: Drive · Q/E: Arm · P: Pick · R: Release · Space: Stop (Arrows walk Farm Camera)
            </p>
          </div>
        </div>
        <StatusBadge
          label={activeRobot.movementStatus.toUpperCase()}
          tone={activeRobot.movementStatus === 'Emergency Stopped' ? 'rose' : 'emerald'}
        />
      </div>

      {/* Robot & Target Plant Selectors (Selecting target NEVER auto-moves robot or camera) */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Controlled Robot
          </label>
          <select
            value={activeRobot.id}
            onChange={(e) => setActiveRobotId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
          >
            {robots.map((r) => (
              <option key={r.id} value={r.id}>
                {r.callsign} ({r.role})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Target Plant (Mark Only — No Auto-Move)
          </label>
          <select
            value={activeRobot.targetPlantId ?? ''}
            onChange={(e) => setTargetPlant(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
          >
            <option value="">Select Target Plant...</option>
            {maturePlants.map((pl) => (
              <option key={pl.id} value={pl.id}>
                {pl.plotId.toUpperCase()} · R{pl.row + 1}·C{pl.col + 1} ({pl.openBolls} open bolls)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Explicit Destination Navigation Commands */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            const tp = activeRobot.targetPlantId ?? maturePlants[0]?.id;
            if (tp) moveRobotToPlant(tp);
          }}
          className="rounded-lg border border-sky-700 bg-sky-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-800"
        >
          Drive to Target Plant
        </button>
        <button
          type="button"
          onClick={() => sendRobotToChargingStation(activeRobot.id)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-emerald-500"
        >
          Drive to Charging Bay
        </button>
      </div>

      {/* Live Position, Heading, Arm & Gripper Telemetry */}
      <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[11px] sm:grid-cols-4">
        <div className="rounded-lg bg-slate-50 p-2">
          <div className="text-[10px] text-slate-500">Position (X, Z)</div>
          <div className="font-bold text-slate-900">
            {activeRobot.position[0].toFixed(1)}, {activeRobot.position[2].toFixed(1)}
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <div className="text-[10px] text-slate-500">Heading</div>
          <div className="font-bold text-sky-700">{headingDeg}°</div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <div className="text-[10px] text-slate-500">Arm Height</div>
          <div className="font-bold text-emerald-700">{Math.round(activeRobot.armHeight * 100)}%</div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <div className="text-[10px] text-slate-500">Gripper</div>
          <div className="font-bold text-amber-700">
            {activeRobot.gripperHoldingBoll ? 'Holding Boll' : 'Empty'}
          </div>
        </div>
      </div>

      {/* Movement D-Pad & Robotic Arm Action Buttons */}
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* Drive Controls */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Rover Drive Controls
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <div />
            <button
              type="button"
              onClick={() => moveRobotManual('forward')}
              className="flex h-9 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 shadow-sm hover:border-emerald-600 hover:bg-emerald-50"
              title="Move Forward (W / Up)"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => moveRobotManual('left')}
              className="flex h-9 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 shadow-sm hover:border-emerald-600 hover:bg-emerald-50"
              title="Rotate Left (A / Left)"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={stopRobotManual}
              className="flex h-9 w-12 items-center justify-center rounded-lg border border-rose-600 bg-rose-600 text-white shadow-sm hover:bg-rose-700"
              title="Emergency Stop (Space)"
            >
              <OctagonX className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => moveRobotManual('right')}
              className="flex h-9 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 shadow-sm hover:border-emerald-600 hover:bg-emerald-50"
              title="Rotate Right (D / Right)"
            >
              <RotateCw className="h-4 w-4" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => moveRobotManual('backward')}
              className="flex h-9 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 shadow-sm hover:border-emerald-600 hover:bg-emerald-50"
              title="Move Backward (S / Down)"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <div />
          </div>
        </div>

        {/* Arm & Picking Controls */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Robotic Arm &amp; Boll Gripper
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => adjustRobotArm(0.2)}
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 hover:border-emerald-600"
            >
              <ChevronUp className="h-3.5 w-3.5" /> Arm Up
            </button>
            <button
              type="button"
              onClick={() => adjustRobotArm(-0.2)}
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 hover:border-emerald-600"
            >
              <ChevronDown className="h-3.5 w-3.5" /> Arm Down
            </button>
            <button
              type="button"
              onClick={manualPickBoll}
              className="flex items-center justify-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-2.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Hand className="h-3.5 w-3.5" /> Pick Boll
            </button>
            <button
              type="button"
              onClick={manualReleaseBoll}
              className="flex items-center justify-center gap-1 rounded-lg border border-sky-700 bg-sky-700 px-2.5 py-2 text-xs font-semibold text-white hover:bg-sky-800"
            >
              <PackageCheck className="h-3.5 w-3.5" /> Release
            </button>
          </div>
          <button
            type="button"
            onClick={stopRobotManual}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            <OctagonX className="h-3.5 w-3.5" /> Emergency Stop (Space)
          </button>
        </div>
      </div>
    </GlassCard>
  );
};
