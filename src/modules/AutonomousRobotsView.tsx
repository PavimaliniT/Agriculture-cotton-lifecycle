import React, { useState } from 'react';
import { BatteryCharging, Bot, Eye, PackagePlus, Pause, Play, Send, Zap } from 'lucide-react';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { BollSelectionPanel } from '../components/robots/BollSelectionPanel';
import { ManualRobotControlPanel } from '../components/robots/ManualRobotControlPanel';
import { GlassCard } from '../components/ui/GlassCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const AutonomousRobotsView: React.FC = () => {
  const robots = useEnvirobotStore((s) => s.robots);
  const plots = useEnvirobotStore((s) => s.plots);
  const chargingStation = useEnvirobotStore((s) => s.chargingStation);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const commandRobot = useEnvirobotStore((s) => s.commandRobot);
  const assignRobotTask = useEnvirobotStore((s) => s.assignRobotTask);
  const startRobotDemoHarvest = useEnvirobotStore((s) => s.startRobotDemoHarvest);
  const pauseRobotDemoHarvest = useEnvirobotStore((s) => s.pauseRobotDemoHarvest);
  const resumeRobotDemoHarvest = useEnvirobotStore((s) => s.resumeRobotDemoHarvest);
  const stopRobotDemoHarvest = useEnvirobotStore((s) => s.stopRobotDemoHarvest);
  const transferRobotHopperToConveyor = useEnvirobotStore((s) => s.transferRobotHopperToConveyor);

  const [dispatchRobotId, setDispatchRobotId] = useState(robots[0]?.id ?? 'rob-01');
  const [dispatchPlotId, setDispatchPlotId] = useState(plots[0]?.id ?? 'plot-a1');

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Autonomous Cotton-Picking & Field Robotics"
        subtitle="Direct manual movement, robotic arm picking, inter-row navigation & machine health"
        icon={<Bot className="h-4 w-4" />}
      />

      <BollSelectionPanel />
      <ManualRobotControlPanel />

      <GlassCard className="p-3.5">
        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
          Assign Autonomous Mission
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={dispatchRobotId}
            onChange={(e) => setDispatchRobotId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
          >
            {robots.map((r) => (
              <option key={r.id} value={r.id}>
                {r.callsign} ({r.role})
              </option>
            ))}
          </select>

          <select
            value={dispatchPlotId}
            onChange={(e) => setDispatchPlotId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
          >
            {plots.map((p) => (
              <option key={p.id} value={p.id}>
                Plot {p.code} — {p.growthStage}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              assignRobotTask(dispatchRobotId, dispatchPlotId);
              selectEntity({ type: 'robot', id: dispatchRobotId });
            }}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Send className="h-3.5 w-3.5" /> Assign &amp; Focus 3D
          </button>
        </div>
      </GlassCard>

      <GlassCard
        active={selectedEntity?.type === 'charging_station'}
        onClick={() => selectEntity({ type: 'charging_station', id: chargingStation.id })}
        className="p-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Zap className="h-4 w-4 text-sky-600" />
            <div>
              <div className="text-xs font-bold text-slate-900">{chargingStation.name}</div>
              <div className="font-mono text-[11px] text-slate-600">
                Solar Yield {chargingStation.solarOutputKw} kW · Reserve {chargingStation.gridReservePct}%
              </div>
            </div>
          </div>
          <StatusBadge
            label={`${chargingStation.baysOccupied}/${chargingStation.baysTotal} BAYS`}
            tone="cyan"
          />
        </div>
      </GlassCard>

      <div className="space-y-2.5">
        {robots.map((robot) => {
          const isSelected = selectedEntity?.type === 'robot' && selectedEntity.id === robot.id;
          const isActive = robot.state !== 'idle' && robot.state !== 'charging';
          const badgeTone =
            robot.state === 'selective_picking' || robot.state === 'active'
              ? 'emerald'
              : robot.state === 'charging' || robot.state === 'returning_to_hub' || robot.state === 'offloading'
                ? 'cyan'
                : 'amber';

          return (
            <GlassCard key={robot.id} active={isSelected} className="p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {robot.callsign}
                    </span>
                    <StatusBadge
                      label={robot.state.replace(/_/g, ' ').toUpperCase()}
                      tone={badgeTone}
                      pulse={isActive}
                    />
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                      {(robot.operatingMode ?? 'idle').toUpperCase()} · {robot.speedMs.toFixed(1)} m/s
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-700">
                    {robot.movementStatus} — {robot.currentTaskLabel}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                    Motor {robot.machineHealth.motorTempC}°C · Actuator {robot.machineHealth.actuatorHealthPct}% · CV Cal {robot.machineHealth.visionCalibrationPct}%
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => selectEntity({ type: 'robot', id: robot.id }, true)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-500 hover:text-emerald-800"
                >
                  <Eye className="h-3 w-3" /> Focus 3D
                </button>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2 font-mono text-[11px]">
                <div className="rounded-lg bg-slate-50 p-2">
                  <div className="text-slate-500">Battery</div>
                  <div className="font-semibold text-emerald-700">{robot.batteryPct.toFixed(1)}%</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  <div className="text-slate-500">Hopper</div>
                  <div className="font-semibold text-slate-900">
                    {robot.payloadKg}/{robot.payloadMaxKg} kg
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  <div className="text-slate-500">Bolls Picked</div>
                  <div className="font-semibold text-sky-700">{robot.bollsPickedSession}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  <div className="text-slate-500">Row Progress</div>
                  <div className="font-semibold text-amber-700">{robot.taskProgressPct}%</div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
                {robot.role === 'harvester' ? (
                  <>
                    {robot.operatingMode !== 'demo_harvest' ? (
                      <button
                        type="button"
                        onClick={() => startRobotDemoHarvest(robot.id)}
                        className="flex items-center gap-1 rounded-md border border-emerald-700 bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
                      >
                        <Play className="h-3 w-3" /> Start Demo Harvest
                      </button>
                    ) : robot.demoPaused ? (
                      <button
                        type="button"
                        onClick={() => resumeRobotDemoHarvest(robot.id)}
                        className="flex items-center gap-1 rounded-md border border-emerald-700 bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
                      >
                        <Play className="h-3 w-3" /> Resume
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => pauseRobotDemoHarvest(robot.id)}
                        className="flex items-center gap-1 rounded-md border border-amber-400 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                      >
                        <Pause className="h-3 w-3" /> Pause
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => stopRobotDemoHarvest(robot.id)}
                      className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Stop
                    </button>
                    <button
                      type="button"
                      onClick={() => transferRobotHopperToConveyor(robot.id)}
                      className="flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      <PackagePlus className="h-3 w-3" /> Transfer → Conveyor ({robot.payloadKg.toFixed(1)} kg)
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => commandRobot(robot.id, 'deploy')}
                      className="flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      <Play className="h-3 w-3" /> Deploy
                    </button>
                    <button
                      type="button"
                      onClick={() => commandRobot(robot.id, 'pause')}
                      className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <Pause className="h-3 w-3" /> Pause
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => commandRobot(robot.id, 'charge')}
                  className="flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-800 hover:bg-sky-100"
                >
                  <BatteryCharging className="h-3 w-3" /> Dock Charge
                </button>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};
