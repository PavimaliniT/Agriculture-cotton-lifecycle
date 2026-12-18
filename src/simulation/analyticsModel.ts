import { AnalyticsForecastPoint, CottonPlot, SimulationParams } from '../types';

export interface ScenarioSummary {
  projectedTotalYieldKg: number;
  baselineYieldKg: number;
  yieldDeltaPct: number;
  waterEfficiencyGainPct: number;
  estimatedAutonomousSavingsUsd: number;
  forecastSeries: AnalyticsForecastPoint[];
}

export function computeScenarioProjection(
  plots: CottonPlot[],
  params: SimulationParams
): ScenarioSummary {
  const baselineYieldKg = plots.reduce(
    (sum, p) => sum + p.predictedYieldKgHa * p.areaHectares,
    0
  );

  const irrigationMultiplier =
    1 + Math.min(0.12, params.irrigationBoostPct * 0.0025) - (params.irrigationBoostPct > 28 ? 0.04 : 0);

  const heatPenalty =
    params.weatherPreset === 'heatwave_stress'
      ? 0.91
      : params.weatherPreset === 'monsoon_humid'
        ? 0.96
        : 1.0;

  const tempModifier = 1 - Math.abs(params.ambientTempOffsetC) * 0.008;
  const autonomyBonus =
    params.fleetAutonomyLevel === 'aggressive'
      ? 1.05
      : params.fleetAutonomyLevel === 'balanced'
        ? 1.02
        : 0.98;

  const totalMultiplier = irrigationMultiplier * heatPenalty * tempModifier * autonomyBonus;
  const projectedTotalYieldKg = Math.round(baselineYieldKg * totalMultiplier);
  const yieldDeltaPct = Number((((projectedTotalYieldKg - baselineYieldKg) / Math.max(1, baselineYieldKg)) * 100).toFixed(1));

  const waterEfficiencyGainPct = Number(
    Math.max(6, 28 - params.irrigationBoostPct * 0.35 + (params.fleetAutonomyLevel === 'aggressive' ? 4 : 0)).toFixed(1)
  );

  const estimatedAutonomousSavingsUsd = Math.round(
    (projectedTotalYieldKg * 0.14) + waterEfficiencyGainPct * 185
  );

  const avgNdvi = plots.reduce((acc, p) => acc + p.ndvi, 0) / Math.max(1, plots.length);

  const weeks = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'];
  const forecastSeries: AnalyticsForecastPoint[] = weeks.map((week, idx) => {
    const progress = (idx + 1) / weeks.length;
    return {
      week,
      projectedYieldKg: Math.round(projectedTotalYieldKg * (0.28 + progress * 0.72)),
      waterSavedLiters: Math.round(14500 * (idx + 1) * (waterEfficiencyGainPct / 24)),
      ndviAvg: Number(Math.min(0.92, avgNdvi + Math.sin(idx * 0.7) * 0.04).toFixed(2)),
    };
  });

  return {
    projectedTotalYieldKg,
    baselineYieldKg: Math.round(baselineYieldKg),
    yieldDeltaPct,
    waterEfficiencyGainPct,
    estimatedAutonomousSavingsUsd,
    forecastSeries,
  };
}
