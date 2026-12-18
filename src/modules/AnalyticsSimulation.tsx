import React, { useMemo } from 'react';
import { SlidersHorizontal, TrendingUp } from 'lucide-react';
import { computeScenarioProjection } from '../simulation/analyticsModel';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { SimulationParams } from '../types';
import { GlassCard } from '../components/ui/GlassCard';
import { MetricTile } from '../components/ui/MetricTile';
import { SectionHeader } from '../components/ui/SectionHeader';

export const AnalyticsSimulation: React.FC = () => {
  const plots = useEnvirobotStore((s) => s.plots);
  const params = useEnvirobotStore((s) => s.simulationParams);
  const updateSimulationParams = useEnvirobotStore((s) => s.updateSimulationParams);

  const summary = useMemo(() => computeScenarioProjection(plots, params), [plots, params]);
  const maxSeriesYield = Math.max(...summary.forecastSeries.map((pt) => pt.projectedYieldKg), 1);

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Analytics & Simulation"
        subtitle="Interactive what-if modeling for irrigation, weather stress & fleet autonomy"
        icon={<SlidersHorizontal className="h-4 w-4" />}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricTile
          label="Scenario Yield"
          value={(summary.projectedTotalYieldKg / 1000).toFixed(1)}
          unit="t"
          delta={`${summary.yieldDeltaPct >= 0 ? '+' : ''}${summary.yieldDeltaPct}% vs baseline`}
          deltaTone={summary.yieldDeltaPct >= 0 ? 'positive' : 'warning'}
          icon={<TrendingUp className="h-4 w-4" />}
          accentColor="emerald"
        />
        <MetricTile
          label="Water Efficiency"
          value={`+${summary.waterEfficiencyGainPct}`}
          unit="%"
          delta="Precision Drip Savings"
          deltaTone="positive"
          accentColor="cyan"
        />
        <MetricTile
          label="Projected Value"
          value={`$${summary.estimatedAutonomousSavingsUsd.toLocaleString()}`}
          delta="Autonomy + Yield Gain"
          deltaTone="positive"
          accentColor="amber"
        />
      </div>

      {/* Simulation Controls */}
      <GlassCard className="space-y-4 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Live Twin Scenario Controls
        </div>

        {/* Weather Preset */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-300">Microclimate Regime</span>
          <div className="flex gap-1.5">
            {(
              [
                ['clear_optimal', 'Clear Optimal'],
                ['heatwave_stress', 'Heatwave (+5.5°C)'],
                ['monsoon_humid', 'Humid Monsoon'],
              ] as [SimulationParams['weatherPreset'], string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => updateSimulationParams({ weatherPreset: key })}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  params.weatherPreset === key
                    ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-800/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Irrigation Boost Slider */}
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-slate-300">Drip Irrigation Allocation Offset</span>
            <span className="font-mono text-cyan-300">
              {params.irrigationBoostPct >= 0 ? '+' : ''}
              {params.irrigationBoostPct}%
            </span>
          </div>
          <input
            type="range"
            min={-30}
            max={40}
            step={5}
            value={params.irrigationBoostPct}
            onChange={(e) =>
              updateSimulationParams({ irrigationBoostPct: Number(e.target.value) })
            }
            className="w-full accent-cyan-400"
          />
        </div>

        {/* Temperature Offset Slider */}
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-slate-300">Ambient Temperature Anomaly</span>
            <span className="font-mono text-amber-300">
              {params.ambientTempOffsetC >= 0 ? '+' : ''}
              {params.ambientTempOffsetC}°C
            </span>
          </div>
          <input
            type="range"
            min={-5}
            max={8}
            step={0.5}
            value={params.ambientTempOffsetC}
            onChange={(e) =>
              updateSimulationParams({ ambientTempOffsetC: Number(e.target.value) })
            }
            className="w-full accent-amber-400"
          />
        </div>

        {/* Fleet Autonomy Mode */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-300">Fleet Dispatch Aggressiveness</span>
          <div className="flex gap-1.5">
            {(['conservative', 'balanced', 'aggressive'] as SimulationParams['fleetAutonomyLevel'][]).map(
              (lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => updateSimulationParams({ fleetAutonomyLevel: lvl })}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                    params.fleetAutonomyLevel === lvl
                      ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700 bg-slate-800/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              )
            )}
          </div>
        </div>
      </GlassCard>

      {/* Forecast Bar Chart */}
      <GlassCard className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            6-Week Cumulative Harvest &amp; Water Savings Projection
          </span>
          <span className="font-mono text-[11px] text-emerald-300">
            {(summary.projectedTotalYieldKg / 1000).toFixed(1)} t Peak
          </span>
        </div>

        <div className="grid grid-cols-6 items-end gap-2.5 pt-2">
          {summary.forecastSeries.map((pt) => {
            const heightPct = Math.max(12, Math.round((pt.projectedYieldKg / maxSeriesYield) * 100));
            return (
              <div key={pt.week} className="flex flex-col items-center gap-1.5">
                <span className="font-mono text-[10px] text-slate-400">
                  {(pt.projectedYieldKg / 1000).toFixed(1)}t
                </span>
                <div className="flex h-28 w-full items-end rounded-lg bg-slate-900/70 p-1">
                  <div
                    className="w-full rounded-md bg-gradient-to-t from-emerald-600 to-cyan-400 transition-all duration-300"
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="font-mono text-[11px] font-medium text-slate-300">{pt.week}</span>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};
