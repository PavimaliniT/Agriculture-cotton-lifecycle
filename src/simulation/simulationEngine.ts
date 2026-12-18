import {
  AutonomousDrone,
  AutonomousRobot,
  CollectionHub,
  CottonBatchLot,
  CottonPlantRecord,
  CottonPlot,
  DroneMissionReport,
  DroneZoneCell,
  HarvestScheduleItem,
  IoTHistorySample,
  IrrigationRecommendation,
  OperationalEvent,
  PlotHealthStatus,
  ProcessingAndWasteState,
  SimulationParams,
  WeatherStation,
} from '../types';

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

function formatClock(elapsedSec: number): string {
  const baseSeconds = 9 * 3600 + 40 * 60 + Math.floor(elapsedSec);
  const h = Math.floor(baseSeconds / 3600) % 24;
  const m = Math.floor((baseSeconds % 3600) / 60);
  const s = baseSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function buildIrrigationRecommendations(plots: CottonPlot[]): IrrigationRecommendation[] {
  return plots.map((plot) => {
    if (plot.growthStage === 'boll_open' && plot.soil.moisturePct >= 34) {
      return {
        plotId: plot.id,
        plotCode: plot.code,
        action: 'hold_for_harvest',
        recommendedMode: 'standby',
        reason: 'Open boll lint drying window — keep drip on standby to preserve fiber grade.',
        waterDeltaLiters: -1400,
      };
    }
    if (plot.soil.moisturePct < plot.targetMoisturePct - 4) {
      return {
        plotId: plot.id,
        plotCode: plot.code,
        action: 'activate_drip',
        recommendedMode: 'active',
        reason: `Moisture ${plot.soil.moisturePct}% is below ${plot.targetMoisturePct}% target; activate drip pulse.`,
        waterDeltaLiters: 2200,
      };
    }
    if (plot.soil.moisturePct > plot.targetMoisturePct + 6) {
      return {
        plotId: plot.id,
        plotCode: plot.code,
        action: 'reduce_flow',
        recommendedMode: 'auto',
        reason: 'Root-zone saturation above optimal band; throttle manifold to Auto.',
        waterDeltaLiters: -950,
      };
    }
    return {
      plotId: plot.id,
      plotCode: plot.code,
      action: 'optimal',
      recommendedMode: plot.irrigationMode,
      reason: 'Root-zone hydration within optimal target band.',
      waterDeltaLiters: 0,
    };
  });
}

function getSerpentineWaypoints(plants: CottonPlantRecord[], plotId: string): CottonPlantRecord[] {
  const plotPlants = plants.filter((p) => p.plotId === plotId);
  return [...plotPlants].sort((a, b) => {
    if (a.row !== b.row) return a.row - b.row;
    return a.row % 2 === 0 ? a.col - b.col : b.col - a.col;
  });
}

function buildZoneMapForPlot(plot: CottonPlot, plants: CottonPlantRecord[]): DroneZoneCell[] {
  const plotPlants = plants.filter((p) => p.plotId === plot.id);
  return plotPlants.map((plant) => {
    const anomalyStress = plant.anomaly === 'none' ? 10 : 58;
    const ndviVal = Number(
      clamp(
        plot.ndvi + (plant.anomaly === 'none' ? 0.03 : -0.14) + ((plant.row + plant.col) % 3) * 0.015,
        0.22,
        0.95
      ).toFixed(2)
    );
    return {
      zoneId: `Z-${plant.row + 1}${plant.col + 1}`,
      row: plant.row,
      col: plant.col,
      ndvi: ndviVal,
      maturityPct: plant.maturityPct,
      stressScore: clamp(anomalyStress + Math.round((45 - plot.soil.moisturePct) * 0.8), 4, 95),
    };
  });
}

export interface SimulationStepInput {
  elapsedSec: number;
  prevElapsedSec: number;
  dtSec: number;
  plots: CottonPlot[];
  plants: CottonPlantRecord[];
  robots: AutonomousRobot[];
  drones: AutonomousDrone[];
  weatherStations: WeatherStation[];
  collectionHub: CollectionHub;
  harvestSchedule: HarvestScheduleItem[];
  traceabilityLots: CottonBatchLot[];
  droneReports: DroneMissionReport[];
  iotHistory: IoTHistorySample[];
  operationalEvents: OperationalEvent[];
  processing: ProcessingAndWasteState;
  params: SimulationParams;
}

export interface SimulationStepOutput {
  plots: CottonPlot[];
  plants: CottonPlantRecord[];
  robots: AutonomousRobot[];
  drones: AutonomousDrone[];
  weatherStations: WeatherStation[];
  collectionHub: CollectionHub;
  harvestSchedule: HarvestScheduleItem[];
  traceabilityLots: CottonBatchLot[];
  droneReports: DroneMissionReport[];
  iotHistory: IoTHistorySample[];
  operationalEvents: OperationalEvent[];
  processing: ProcessingAndWasteState;
}

/**
 * Pure simulation tick synchronizing microclimate, soil moisture, plant-level
 * selective boll picking, drone mapping missions, weighing, and batch traceability.
 */
export function stepFarmSimulation(input: SimulationStepInput): SimulationStepOutput {
  const {
    elapsedSec,
    prevElapsedSec,
    dtSec,
    plots,
    plants,
    robots,
    drones,
    weatherStations,
    collectionHub,
    harvestSchedule,
    traceabilityLots,
    droneReports,
    iotHistory,
    operationalEvents,
    processing,
    params,
  } = input;

  const effectiveDt = dtSec * Math.max(0.25, params.timeScale);
  const clockLabel = formatClock(elapsedSec);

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
  const avgHumidity = nextWeather.reduce((acc, w) => acc + w.humidityPct, 0) / Math.max(1, nextWeather.length);

  let nextPlots = plots.map((plot) => {
    const evapLoss = (avgTemp / 30) * 0.045 * effectiveDt;
    const isIrrigating =
      plot.irrigationMode === 'active' ||
      (plot.irrigationMode === 'auto' && plot.soil.moisturePct < plot.targetMoisturePct - 2);
    const irrigationGain = isIrrigating
      ? 0.14 * (1 + params.irrigationBoostPct / 100) * effectiveDt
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

  let nextPlants = plants.map((p) => ({ ...p }));
  let nextCollectionHub: CollectionHub = {
    ...collectionHub,
    storageEnv: {
      ...collectionHub.storageEnv,
      chamberTempC: Number(clamp(21.2 + Math.sin(elapsedSec * 0.1) * 0.4, 18, 25).toFixed(1)),
      chamberHumidityPct: Number(clamp(46.0 + Math.cos(elapsedSec * 0.12) * 1.5, 38, 55).toFixed(1)),
    },
  };
  let nextHarvestSchedule = harvestSchedule.map((h) => ({ ...h }));
  let nextLots = [...traceabilityLots];
  let nextDroneReports = [...droneReports];
  let nextProcessing: ProcessingAndWasteState = {
    ...processing,
    sortingBreakdown: { ...processing.sortingBreakdown },
    stations: processing.stations.map((st) => ({ ...st })),
  };
  const newEvents: OperationalEvent[] = [];

  const speedFactor =
    params.fleetAutonomyLevel === 'aggressive'
      ? 1.35
      : params.fleetAutonomyLevel === 'conservative'
        ? 0.78
        : 1.0;

  const isNewSecond = Math.floor(elapsedSec * 1.2) > Math.floor(prevElapsedSec * 1.2);

  const nextRobots = robots.map((robot) => {
    if (robot.state === 'charging') {
      const nextBattery = clamp(robot.batteryPct + 0.45 * effectiveDt, 0, 100);
      return {
        ...robot,
        batteryPct: Number(nextBattery.toFixed(1)),
        position: [-21.5, 0, -11] as [number, number, number],
        machineHealth: {
          ...robot.machineHealth,
          motorTempC: Number(clamp(robot.machineHealth.motorTempC - 0.1 * effectiveDt, 32, 65).toFixed(1)),
        },
      };
    }

    if (robot.state === 'idle') {
      return robot;
    }

    // Harvester selective picking & row-navigation state machine
    if (robot.role === 'harvester' && robot.assignedPlotId) {
      if (!nextProcessing.harvestingActive) {
        return { ...robot, speedMs: 0 };
      }
      const assignedPlot = nextPlots.find((p) => p.id === robot.assignedPlotId);

      // Returning to Collection Hub to weigh & offload
      if (robot.state === 'returning_to_hub') {
        const hubDock: [number, number, number] = [19.5, 0, 11];
        const dx = hubDock[0] - robot.position[0];
        const dz = hubDock[2] - robot.position[2];
        const dist = Math.hypot(dx, dz);
        if (dist < 0.9) {
          return {
            ...robot,
            state: 'offloading' as const,
            position: hubDock,
            currentTaskLabel: 'Weighing & Offloading at Collection Hub',
            speedMs: 0,
          };
        }
        const step = Math.min(dist, 4.2 * speedFactor * effectiveDt);
        return {
          ...robot,
          position: [
            robot.position[0] + (dx / dist) * step,
            0,
            robot.position[2] + (dz / dist) * step,
          ] as [number, number, number],
          headingRad: Math.atan2(dx, dz),
          speedMs: 2.8,
          batteryPct: Number(clamp(robot.batteryPct - 0.02 * effectiveDt, 12, 100).toFixed(1)),
        };
      }

      if (robot.state === 'offloading') {
        const offloadKg = Math.max(40, Math.round(robot.payloadKg));
        nextCollectionHub = {
          ...nextCollectionHub,
          currentLoadKg: Math.min(
            nextCollectionHub.capacityKg,
            nextCollectionHub.currentLoadKg + offloadKg
          ),
          activeLots: nextCollectionHub.activeLots + 1,
        };

        const lotNum = 893 + nextLots.length;
        const plotCode = assignedPlot?.code ?? 'A1';
        const newLot: CottonBatchLot = {
          lotId: `LOT-EC-2026-0${lotNum}`,
          baleCode: `BALE-${plotCode}-0${45 + nextLots.length}`,
          sourcePlotId: robot.assignedPlotId,
          sourcePlotCode: plotCode,
          harvestedByRobot: robot.callsign,
          collectionHubId: nextCollectionHub.id,
          weightKg: offloadKg,
          lintKg: Math.round(offloadKg * 0.76 * 0.39),
          seedKg: Math.round(offloadKg * 0.76 * 0.57),
          rejectedKg: Math.round(offloadKg * 0.11),
          cleaningStatus: 'Completed',
          ginningStatus: 'Completed',
          warehouseBay: `Bay W-0${(nextLots.length % 4) + 1}`,
          stapleLengthMm: 31.6,
          micronaire: 4.1,
          strengthGtex: 32.2,
          trashContentPct: 1.3,
          qualityGrade: 'Premium Grade A+',
          harvestDate: '2026-12-18',
          status: 'Quality Verified',
          custodyChain: [
            { stage: 'CV Selective Picking', timestamp: `2026-12-18 ${clockLabel}`, location: `Plot ${plotCode}`, operator: robot.callsign, verified: true },
            { stage: 'AI Sorting & Ginning', timestamp: `2026-12-18 ${clockLabel}`, location: 'Processing Line', operator: 'Sorter + Gin Unit', verified: true },
            { stage: 'Bale Formation & Warehouse Storage', timestamp: `2026-12-18 ${clockLabel}`, location: 'Warehouse Bay', operator: 'SpectraLint Scanner', verified: true },
          ],
        };
        nextLots = [newLot, ...nextLots.slice(0, 7)];

        nextHarvestSchedule = nextHarvestSchedule.map((item) =>
          item.plotId === robot.assignedPlotId
            ? { ...item, currentLifecycleStep: 'storage_monitoring' }
            : item
        );

        newEvents.unshift({
          id: `evt-${Date.now()}-${robot.id}`,
          timestamp: clockLabel,
          category: 'traceability',
          title: `${newLot.lotId} Weighed & Graded (${offloadKg} kg)`,
          detail: `${robot.callsign} offloaded Plot ${plotCode} lint; sealed as ${newLot.qualityGrade}.`,
          plotCode,
        });

        return {
          ...robot,
          state: 'navigating' as const,
          payloadKg: 0,
          tasksCompletedToday: robot.tasksCompletedToday + 1,
          currentTaskLabel: `Returning to Plot ${plotCode} Crop Rows`,
          speedMs: 1.2,
        };
      }

      if (assignedPlot) {
        const waypoints = getSerpentineWaypoints(nextPlants, assignedPlot.id);
        if (waypoints.length > 0) {
          const wpIdx = robot.waypointIndex % waypoints.length;
          const targetPlant = waypoints[wpIdx];
          // Target inter-row lane next to the plant
          const laneX = assignedPlot.position[0] + targetPlant.position[0] + 0.45;
          const laneZ = assignedPlot.position[2] + targetPlant.position[2];

          const dx = laneX - robot.position[0];
          const dz = laneZ - robot.position[2];
          const dist = Math.hypot(dx, dz);

          if (dist > 0.45) {
            const step = Math.min(dist, 2.3 * speedFactor * effectiveDt);
            return {
              ...robot,
              state: 'navigating' as const,
              targetPlantId: targetPlant.id,
              position: [
                robot.position[0] + (dx / dist) * step,
                0,
                robot.position[2] + (dz / dist) * step,
              ] as [number, number, number],
              headingRad: Math.atan2(dx, dz),
              speedMs: Number((1.4 * speedFactor).toFixed(2)),
              batteryPct: Number(clamp(robot.batteryPct - 0.022 * effectiveDt, 15, 100).toFixed(1)),
              taskProgressPct: Math.round(((wpIdx + 1) / waypoints.length) * 100),
            };
          }

          // Robot is aligned beside targetPlant -> CV scan & selective picking
          if (isNewSecond) {
            const plantIndex = nextPlants.findIndex((p) => p.id === targetPlant.id);
            if (plantIndex >= 0 && nextPlants[plantIndex].openBolls > 0) {
              const updatedPlant = {
                ...nextPlants[plantIndex],
                openBolls: nextPlants[plantIndex].openBolls - 1,
                pickedBolls: nextPlants[plantIndex].pickedBolls + 1,
                lastScannedAt: clockLabel,
              };
              nextPlants[plantIndex] = updatedPlant;

              const pickedKg = 4.2;
              const nextPayload = Number(
                clamp(robot.payloadKg + pickedKg, 0, robot.payloadMaxKg).toFixed(1)
              );

              nextPlots = nextPlots.map((p) =>
                p.id === assignedPlot.id
                  ? { ...p, harvestedKg: Number((p.harvestedKg + pickedKg).toFixed(1)) }
                  : p
              );

              nextProcessing.totalHarvestedKg = Number(
                (nextProcessing.totalHarvestedKg + pickedKg).toFixed(1)
              );
              nextProcessing.hopperInputKg = Number(
                (nextProcessing.hopperInputKg + pickedKg).toFixed(1)
              );

              const immatureLeft = nextPlants
                .filter((p) => p.plotId === assignedPlot.id)
                .reduce((sum, p) => sum + p.unopenedBolls, 0);

              nextHarvestSchedule = nextHarvestSchedule.map((item) =>
                item.plotId === assignedPlot.id
                  ? {
                      ...item,
                      harvestedKg: Math.round(item.harvestedKg + pickedKg),
                      immatureBollsRemaining: immatureLeft,
                      currentLifecycleStep: 'selective_picking',
                    }
                  : item
              );

              const shouldReturnToHub = nextPayload >= robot.payloadMaxKg * 0.9;
              if (shouldReturnToHub) {
                newEvents.unshift({
                  id: `evt-hub-${Date.now()}-${robot.id}`,
                  timestamp: clockLabel,
                  category: 'robotics',
                  title: `${robot.callsign} Hopper Full (${nextPayload} kg)`,
                  detail: `Navigating from Plot ${assignedPlot.code} to Collection Hub for weighing.`,
                  plotCode: assignedPlot.code,
                });
              }

              return {
                ...robot,
                state: shouldReturnToHub ? ('returning_to_hub' as const) : ('selective_picking' as const),
                targetPlantId: updatedPlant.id,
                payloadKg: nextPayload,
                bollsPickedSession: robot.bollsPickedSession + 1,
                speedMs: 0,
                currentTaskLabel: shouldReturnToHub
                  ? 'Returning to Collection Hub'
                  : `Selective Picking ${updatedPlant.id.slice(-5)} (Immature Bolls Preserved)`,
              };
            }

            // Plant has no open bolls left (only immature or empty) -> advance to next plant in row
            const nextWp = (wpIdx + 1) % waypoints.length;
            return {
              ...robot,
              state: 'scanning_plant' as const,
              waypointIndex: nextWp,
              targetPlantId: waypoints[nextWp].id,
              taskProgressPct: Math.round(((nextWp + 1) / waypoints.length) * 100),
              currentTaskLabel: `Scanning Row ${waypoints[nextWp].row + 1} · Plot ${assignedPlot.code}`,
            };
          }

          return {
            ...robot,
            state: targetPlant.openBolls > 0 ? ('selective_picking' as const) : ('scanning_plant' as const),
            speedMs: 0,
          };
        }
      }
    }

    // Standard patrol behavior for weeder / sprayer
    const angularSpeed = 0.28 * speedFactor * (robot.role === 'weeder' ? 1.25 : 1.0);
    const t = elapsedSec * angularSpeed + robot.phaseOffset;
    const rx = robot.patrolRadius[0];
    const rz = robot.patrolRadius[1];
    const x = robot.patrolCenter[0] + Math.sin(t) * rx;
    const z = robot.patrolCenter[2] + Math.sin(t * 2) * (rz * 0.52);

    const dx = Math.cos(t) * rx * angularSpeed;
    const dz = Math.cos(t * 2) * rz * angularSpeed;
    const headingRad = Math.atan2(dx, dz);

    return {
      ...robot,
      position: [x, 0, z] as [number, number, number],
      headingRad,
      batteryPct: Number(clamp(robot.batteryPct - 0.02 * effectiveDt, 15, 100).toFixed(1)),
      machineHealth: {
        ...robot.machineHealth,
        motorTempC: Number(clamp(44 + Math.sin(elapsedSec * 0.2) * 2.5, 36, 62).toFixed(1)),
      },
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

    const angularSpeed = 0.55 * speedFactor;
    const t = elapsedSec * angularSpeed + drone.phaseOffset;
    const x = drone.orbitCenter[0] + Math.cos(t) * drone.orbitRadius;
    const z = drone.orbitCenter[2] + Math.sin(t) * (drone.orbitRadius * 0.85);
    const y = drone.altitudeM + Math.sin(elapsedSec * 1.5 + drone.phaseOffset) * 0.25;

    let nextProgress = drone.missionProgressPct + 3.8 * effectiveDt;
    if (nextProgress >= 100 && drone.assignedPlotId) {
      const scannedPlot = nextPlots.find((p) => p.id === drone.assignedPlotId);
      if (scannedPlot) {
        const zones = buildZoneMapForPlot(scannedPlot, nextPlants);
        const avgMaturity = Math.round(
          zones.reduce((acc, zc) => acc + zc.maturityPct, 0) / Math.max(1, zones.length)
        );
        const stressHotspots = zones.filter((zc) => zc.stressScore >= 40).length;
        const report: DroneMissionReport = {
          missionId: `MSN-${925 + nextDroneReports.length}`,
          droneId: drone.id,
          plotId: scannedPlot.id,
          plotCode: scannedPlot.code,
          completedAt: clockLabel,
          avgNdvi: scannedPlot.ndvi,
          avgMaturityPct: avgMaturity,
          stressHotspots,
          zones,
        };
        nextDroneReports = [report, ...nextDroneReports.slice(0, 5)];
        newEvents.unshift({
          id: `evt-drn-${Date.now()}-${drone.id}`,
          timestamp: clockLabel,
          category: 'drone',
          title: `${drone.callsign} Mapping Completed · Plot ${scannedPlot.code}`,
          detail: `24 micro-zones analyzed (Maturity ${avgMaturity}%, ${stressHotspots} stress hotspots).`,
          plotCode: scannedPlot.code,
        });
      }
      nextProgress = 0;
    }

    return {
      ...drone,
      position: [x, y, z] as [number, number, number],
      batteryPct: Number(clamp(drone.batteryPct - 0.025 * effectiveDt, 18, 100).toFixed(1)),
      coverageHaToday: Number((drone.coverageHaToday + 0.005 * effectiveDt).toFixed(2)),
      missionProgressPct: Number(clamp(nextProgress, 0, 100).toFixed(0)),
    };
  });

  // Append IoT sparkline history every ~4 simulated seconds
  let nextIotHistory = iotHistory;
  if (Math.floor(elapsedSec / 4) > Math.floor(prevElapsedSec / 4)) {
    const avgMoisturePct = Number(
      (nextPlots.reduce((s, p) => s + p.soil.moisturePct, 0) / Math.max(1, nextPlots.length)).toFixed(1)
    );
    nextIotHistory = [
      ...iotHistory.slice(-14),
      {
        tickLabel: clockLabel.slice(0, 5),
        avgMoisturePct,
        avgTempC: Number(avgTemp.toFixed(1)),
        avgHumidityPct: Math.round(avgHumidity),
      },
    ];
  }

  // Synchronize Sorting, Ginning & Mass Balance across all 7 Processing Stations
  const immatureTrackedKg = Number(
    (nextPlants.reduce((acc, pl) => acc + pl.unopenedBolls, 0) * 0.45).toFixed(1)
  );
  nextProcessing.sortingBreakdown.unharvestedImmatureKg = immatureTrackedKg;

  if (nextProcessing.sortingActive) {
    const hopperKg = nextProcessing.hopperInputKg;
    const cleanMatureKg = Number((hopperKg * 0.76).toFixed(1));
    const discolouredDamagedKg = Number((hopperKg * 0.11).toFixed(1));
    const foreignMaterialKg = Number((hopperKg * 0.08).toFixed(1));
    const dryPlantDebrisKg = Number(
      Math.max(0, hopperKg - cleanMatureKg - discolouredDamagedKg - foreignMaterialKg).toFixed(1)
    );

    const lintProducedKg = Number((cleanMatureKg * 0.39).toFixed(1));
    const seedsRecoveredKg = Number((cleanMatureKg * 0.57).toFixed(1));
    const ginMoteLossKg = Number(
      Math.max(0, cleanMatureKg - lintProducedKg - seedsRecoveredKg).toFixed(1)
    );

    nextProcessing = {
      ...nextProcessing,
      acceptedCottonKg: cleanMatureKg,
      rejectedCottonKg: discolouredDamagedKg,
      foreignMaterialSeparatedKg: Number((foreignMaterialKg + dryPlantDebrisKg).toFixed(1)),
      lintProducedKg,
      seedsRecoveredKg,
      ginMoteLossKg,
      storedWarehouseKg: lintProducedKg,
      balesFormedCount: Math.max(1, Math.floor(lintProducedKg / 52)),
      sortingBreakdown: {
        cleanMatureKg,
        discolouredDamagedKg,
        foreignMaterialKg,
        unharvestedImmatureKg: immatureTrackedKg,
        dryPlantDebrisKg,
      },
      stations: nextProcessing.stations.map((st) => {
        const qtyMap: Record<string, number> = {
          hopper: hopperKg,
          cleaner: Number((hopperKg - foreignMaterialKg - dryPlantDebrisKg).toFixed(1)),
          sorter: cleanMatureKg,
          gin: cleanMatureKg,
          separator: Number((lintProducedKg + seedsRecoveredKg).toFixed(1)),
          baler: lintProducedKg,
          warehouse: lintProducedKg,
        };
        return {
          ...st,
          operationalState: 'running',
          quantityAtStationKg: qtyMap[st.id] ?? st.quantityAtStationKg,
          activeBatchId: nextLots[0]?.lotId ?? st.activeBatchId,
        };
      }),
    };
  } else {
    nextProcessing = {
      ...nextProcessing,
      stations: nextProcessing.stations.map((st) => ({
        ...st,
        operationalState: 'paused',
      })),
    };
  }

  const mergedEvents =
    newEvents.length > 0 ? [...newEvents, ...operationalEvents].slice(0, 20) : operationalEvents;

  return {
    plots: nextPlots,
    plants: nextPlants,
    robots: nextRobots,
    drones: nextDrones,
    weatherStations: nextWeather,
    collectionHub: nextCollectionHub,
    harvestSchedule: nextHarvestSchedule,
    traceabilityLots: nextLots,
    droneReports: nextDroneReports,
    iotHistory: nextIotHistory,
    operationalEvents: mergedEvents,
    processing: nextProcessing,
  };
}
