import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Droplets, Pause, Play, Presentation, RotateCcw, Thermometer } from 'lucide-react';
import { SYSTEM_CONFIG } from '../../config/systemConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';

export const TopBar: React.FC = () => {
  const plots = useEnvirobotStore((s) => s.plots);
  const robots = useEnvirobotStore((s) => s.robots);
  const drones = useEnvirobotStore((s) => s.drones);
  const weatherStations = useEnvirobotStore((s) => s.weatherStations);
  const alerts = useEnvirobotStore((s) => s.alerts);
  const simulationParams = useEnvirobotStore((s) => s.simulationParams);
  const updateSimulationParams = useEnvirobotStore((s) => s.updateSimulationParams);
  const resetSimulation = useEnvirobotStore((s) => s.resetSimulation);

  const avgMoisture = (
    plots.reduce((acc, p) => acc + p.soil.moisturePct, 0) / Math.max(1, plots.length)
  ).toFixed(1);
  const avgTemp = (
    weatherStations.reduce((acc, w) => acc + w.airTempC, 0) / Math.max(1, weatherStations.length)
  ).toFixed(1);
  const activeRobots = robots.filter((r) => r.state === 'active' || r.state === 'patrolling').length;
  const activeDrones = drones.filter((d) => d.state === 'scanning').length;
  const openAlerts = alerts.filter((a) => !a.acknowledged).length;

  const isPaused = simulationParams.timeScale === 0;

  return (
    <header className="flex h-13 shrink-0 items-center justify-between border-b border-slate-800/90 bg-[#050b12]/95 px-4 py-2">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xs font-semibold text-slate-100">{SYSTEM_CONFIG.farmName}</h1>
          <p className="font-mono text-[10px] text-slate-400">
            {SYSTEM_CONFIG.coordinates} · 29.2 Ha Autonomous Cotton Lifecycle
          </p>
        </div>
      </div>

      {/* Live Telemetry Ribbon */}
      <div className="hidden items-center gap-4 lg:flex">
        <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-xs">
          <Thermometer className="h-3.5 w-3.5 text-amber-400" />
          <span className="text-slate-400">Air</span>
          <span className="font-mono font-medium text-slate-100">{avgTemp}°C</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-xs">
          <Droplets className="h-3.5 w-3.5 text-cyan-400" />
          <span className="text-slate-400">Soil Avg</span>
          <span className="font-mono font-medium text-cyan-300">{avgMoisture}%</span>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 font-mono text-xs text-emerald-300">
          Rovers {activeRobots}/{robots.length} · UAVs {activeDrones}/{drones.length}
        </div>
      </div>

      {/* Simulation Controls */}
      <div className="flex items-center gap-2">
        <Link
          to="/expo"
          className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
          title="Launch Full-Screen Guided Expo Presentation"
        >
          <Presentation className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Expo Mode</span>
        </Link>

        <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900/80 p-0.5">
          <button
            type="button"
            onClick={() => updateSimulationParams({ timeScale: isPaused ? 1 : 0 })}
            className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
              isPaused
                ? 'bg-amber-500/20 text-amber-300'
                : 'bg-emerald-500/20 text-emerald-300'
            }`}
            title={isPaused ? 'Resume Simulation' : 'Pause Simulation'}
          >
            {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            <span>{isPaused ? 'Paused' : `${simulationParams.timeScale}×`}</span>
          </button>
          {[1, 5].map((speed) => (
            <button
              key={speed}
              type="button"
              onClick={() => updateSimulationParams({ timeScale: speed })}
              className={`rounded-md px-2 py-1 font-mono text-[11px] transition ${
                simulationParams.timeScale === speed
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {speed}×
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={resetSimulation}
          className="rounded-lg border border-slate-800 bg-slate-900/80 p-1.5 text-slate-400 transition hover:border-slate-700 hover:text-slate-100"
          title="Reset Simulation State"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <div className="relative flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-xs text-slate-300">
          <Bell className="h-3.5 w-3.5 text-amber-400" />
          <span className="font-mono">{openAlerts}</span>
        </div>
      </div>
    </header>
  );
};
