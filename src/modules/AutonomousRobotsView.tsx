import React from 'react';
import { BatteryCharging, Bot, Eye, Pause, Play, Zap } from 'lucide-react';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { GlassCard } from '../components/ui/GlassCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const AutonomousRobotsView: React.FC = () => {
  const robots = useEnvirobotStore((s) => s.robots);
  const chargingStation = useEnvirobotStore((s) => s.chargingStation);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const commandRobot = useEnvirobotStore((s) => s.commandRobot);

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Autonomous Robots"
        subtitle="Field rovers for selective boll picking, mechanical weeding & precision spraying"
        icon={<Bot className="h-4 w-4" />}
      />

      {/* Solar Charging Station Summary */}
      <GlassCard
        active={selectedEntity?.type === 'charging_station'}
        onClick={() => selectEntity({ type: 'charging_station', id: chargingStation.id })}
        className="p-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Zap className="h-4 w-4 text-cyan-400" />
            <div>
              <div className="text-xs font-semibold text-slate-100">{chargingStation.name}</div>
              <div className="font-mono text-[11px] text-slate-400">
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

      {/* Robot Fleet Cards */}
      <div className="space-y-2.5">
        {robots.map((robot) => {
          const isSelected = selectedEntity?.type === 'robot' && selectedEntity.id === robot.id;
          const badgeTone =
            robot.state === 'active' || robot.state === 'patrolling'
              ? 'emerald'
              : robot.state === 'charging'
                ? 'cyan'
                : 'amber';

          return (
            <GlassCard key={robot.id} active={isSelected} className="p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-100">
                      {robot.callsign}
                    </span>
                    <StatusBadge
                      label={robot.state.toUpperCase()}
                      tone={badgeTone}
                      pulse={robot.state === 'active' || robot.state === 'patrolling'}
                    />
                  </div>
                  <p className="mt-0.5 text-[11px] capitalize text-slate-400">
                    Role: {robot.role} · Firmware {robot.firmware} · Tasks Today:{' '}
                    {robot.tasksCompletedToday}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => selectEntity({ type: 'robot', id: robot.id })}
                  className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] text-slate-200 hover:border-emerald-400 hover:text-emerald-300"
                >
                  <Eye className="h-3 w-3" />
                  Focus 3D
                </button>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <div className="text-slate-500">Battery</div>
                  <div className="text-emerald-300">{robot.batteryPct.toFixed(1)}%</div>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <div className="text-slate-500">Payload</div>
                  <div className="text-slate-100">
                    {robot.payloadKg}/{robot.payloadMaxKg} kg
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <div className="text-slate-500">Speed</div>
                  <div className="text-cyan-300">{robot.speedMs.toFixed(2)} m/s</div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-slate-800/80 pt-2.5">
                <button
                  type="button"
                  onClick={() => commandRobot(robot.id, 'deploy')}
                  className="flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/25"
                >
                  <Play className="h-3 w-3" /> Deploy
                </button>
                <button
                  type="button"
                  onClick={() => commandRobot(robot.id, 'pause')}
                  className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
                >
                  <Pause className="h-3 w-3" /> Pause
                </button>
                <button
                  type="button"
                  onClick={() => commandRobot(robot.id, 'charge')}
                  className="flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/25"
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
