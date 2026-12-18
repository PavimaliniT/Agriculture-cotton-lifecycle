import {
  AutonomousDrone,
  AutonomousRobot,
  CottonPlot,
  PlotHealthStatus,
  SimulationParams,
  WeatherStation,
} from '../types';

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

export interface SimulationStepInput {
  elapsedSec: number;
  dtSec: number;
  plots: CottonPlot[];
  robots: AutonomousRobot[];
  drones: AutonomousDrone[];
  weatherStations: WeatherStation[];
  params: SimulationParams;
}

export interface SimulationStepOutput {
  plots: CottonPlot[];
  robots: AutonomousRobot[];
  drones: AutonomousDrone[];
  weatherStations: WeatherStation[];
}

/**
 * Pure simulation tick advancing farm microclimate, soil moisture dynamics,
 * autonomous ground rovers, and aerial drone trajectories.
 */
export function stepFarmSimulation(input: SimulationStepInput): SimulationStepOutput {
  const { elapsedSec, dtSec, plots, robots, drones, weatherStations, params } = input;
  const effectiveDt = dtSec * Math.max(0.25, params.timeScale);

  const weatherTempDelta =
    params.weatherPreset === 'heatwave_stress'
      ? 5.5
      : params.weatherPreset === 'monsoon_humid'
        ? -2.8
        : 0;

  const weatherHumidityDelta =
    params.weatherPreset === 'heatwave_stress'
      ? -14
      : params.weatherPreset === 'monsoon_humid'
        ? 24
        : 0;

  const nextWeather = weatherStations.map((ws, idx) => {
    const wave = Math.sin(elapsedSec * 0.15 + idx * 1.4);
    const airTempC = Number(
      clamp(30.9 + weatherTempDelta + params.ambientTempOffsetC + wave * 0.6, 16, 46).toFixed(1)
    );
    const humidityPct = Number(
      clamp(45 + weatherHumidityDelta - wave * 2.2, 18, 94).toFixed(0)
    );
    const windSpeedKmh = Number(clamp(10.2 + Math.cos(elapsedSec * 0.2 + idx) * 2.1, 2, 34).toFixed(1));
    const vpdKpa = Number(clamp((airTempC / 16) * (1 - humidityPct / 110) * 1.8, 0.4, 4.2).toFixed(2));
    return {
      ...ws,
      airTempC,
      humidityPct,
      windSpeedKmh,
      vpdKpa,
    };
  });

  const avgTemp = nextWeather.reduce((acc, w) => acc + w.airTempC, 0) / Math.max(1, nextWeather.length);

  const nextPlots = plots.map((plot) => {
    const evapLoss = (avgTemp / 30) * 0.045 * effectiveDt;
    const isIrrigating = plot.irrigationMode === 'active' || (plot.irrigationMode === 'auto' && plot.soil.moisturePct < plot.targetMoisturePct - 2);
    const irrigationGain = isIrrigating
      ? (0.14 * (1 + params.irrigationBoostPct / 100)) * effectiveDt
      : 0;

    const nextMoisture = Number(
      clamp(plot.soil.moisturePct - evapLoss + irrigationGain, 20, 78).toFixed(1)
    );

    const status: PlotHealthStatus =
      nextMoisture < 34 || plot.pestRiskScore >= 45
        ? 'stress'
        : nextMoisture < 39 || plot.pestRiskScore >= 32
          ? 'watch'
          : 'optimal';

    return {
      ...plot,
      status,
      soil: {
        ...plot.soil,
        moisturePct: nextMoisture,
        temperatureC: Number(clamp(avgTemp - 4.2 + (isIrrigating ? -0.8 : 0.4), 18, 36).toFixed(1)),
      },
    };
  });

  const speedFactor =
    params.fleetAutonomyLevel === 'aggressive'
      ? 1.35
      : params.fleetAutonomyLevel === 'conservative'
        ? 0.78
        : 1.0;

  const nextRobots = robots.map((robot) => {
    if (robot.state === 'charging') {
      const nextBattery = clamp(robot.batteryPct + 0.35 * effectiveDt, 0, 100);
      return {
        ...robot,
        batteryPct: Number(nextBattery.toFixed(1)),
        position: [-21.5, 0, -11] as [number, number, number],
      };
    }

    if (robot.state === 'idle') {
      return robot;
    }

    const angularSpeed = 0.28 * speedFactor * (robot.role === 'weeder' ? 1.25 : 1.0);
    const t = elapsedSec * angularSpeed + robot.phaseOffset;
    const rx = robot.patrolRadius[0];
    const rz = robot.patrolRadius[1];
    // Figure-8 / serpentine row sweep inside assigned plot
    const x = robot.patrolCenter[0] + Math.sin(t) * rx;
    const z = robot.patrolCenter[2] + Math.sin(t * 2) * (rz * 0.52);

    const dx = Math.cos(t) * rx * angularSpeed;
    const dz = Math.cos(t * 2) * rz * angularSpeed;
    const headingRad = Math.atan2(dx, dz);

    const nextBattery = clamp(robot.batteryPct - 0.025 * effectiveDt, 15, 100);
    const nextPayload =
      robot.role === 'harvester'
        ? Number(clamp(robot.payloadKg + 0.08 * effectiveDt, 0, robot.payloadMaxKg).toFixed(1))
        : robot.payloadKg;

    return {
      ...robot,
      position: [x, 0, z] as [number, number, number],
      headingRad,
      batteryPct: Number(nextBattery.toFixed(1)),
      payloadKg: nextPayload,
    };
  });

  const nextDrones = drones.map((drone) => {
    if (drone.state === 'docked') {
      return {
        ...drone,
        batteryPct: Number(clamp(drone.batteryPct + 0.4 * effectiveDt, 0, 100).toFixed(1)),
        position: [23, 1.4, -11] as [number, number, number],
      };
    }

    const angularSpeed = 0.45 * speedFactor;
    const t = elapsedSec * angularSpeed + drone.phaseOffset;
    const x = drone.orbitCenter[0] + Math.cos(t) * drone.orbitRadius;
    const z = drone.orbitCenter[2] + Math.sin(t) * (drone.orbitRadius * 0.85);
    const y = drone.altitudeM + Math.sin(elapsedSec * 1.5 + drone.phaseOffset) * 0.25;

    return {
      ...drone,
      position: [x, y, z] as [number, number, number],
      batteryPct: Number(clamp(drone.batteryPct - 0.03 * effectiveDt, 18, 100).toFixed(1)),
      coverageHaToday: Number((drone.coverageHaToday + 0.004 * effectiveDt).toFixed(2)),
    };
  });

  return {
    plots: nextPlots,
    robots: nextRobots,
    drones: nextDrones,
    weatherStations: nextWeather,
  };
}
