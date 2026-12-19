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
  ProcessWalkthroughState,
  SimulationParams,
  WeatherStation,
} from '../types';

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

const SOLID_OBSTACLES: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [
  { minX: -26.8, maxX: -19.2, minZ: -15.2, maxZ: -6.8 }, // Solar Charging Dock
  { minX: -26.8, maxX: -17.5, minZ: 6.5, maxZ: 18.5 }, // Water Reservoir & Pump House
  { minX: -30.2, maxX: -24.8, minZ: -7.0, maxZ: -2.0 }, // Service Shed
  { minX: 18.5, maxX: 27.5, minZ: 6.0, maxZ: 16.0 }, // Collection Hub
  { minX: 17.2, maxX: 25.0, minZ: -19.0, maxZ: -11.0 }, // Drone Launch Port
  { minX: 27.5, maxX: 35.8, minZ: -13.5, maxZ: 16.5 }, // 7-Station Processing Facility
  { minX: 19.2, maxX: 26.8, minZ: 19.0, maxZ: 24.0 }, // Compost & Residue Unit
];

export function clampRobotPositionWithObstacles(
  nextX: number,
  nextZ: number,
  prevX: number,
  prevZ: number,
  otherRobots: { id: string; position: [number, number, number] }[] = [],
  selfId?: string
): { x: number; z: number; blocked: boolean } {
  const cx = clamp(nextX, -26.5, 26.5);
  const cz = clamp(nextZ, -21.5, 21.5);
  const hitBorder = cx !== nextX || cz !== nextZ;

  const hitsObstacle = SOLID_OBSTACLES.some(
    (b) => cx >= b.minX && cx <= b.maxX && cz >= b.minZ && cz <= b.maxZ
  );

  const hitsPeerRobot = otherRobots.some(
    (other) => other.id !== selfId && Math.hypot(cx - other.position[0], cz - other.position[2]) < 1.35
  );

  if (hitsObstacle || hitsPeerRobot) {
    return { x: prevX, z: prevZ, blocked: true };
  }
  return { x: cx, z: cz, blocked: hitBorder };
}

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
  processWalkthrough: ProcessWalkthroughState;
  activeRobotId: string;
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
  processWalkthrough: ProcessWalkthroughState;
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
    processWalkthrough,
    activeRobotId,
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

  let nextPlants = plants;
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
  let nextWalkthrough: ProcessWalkthroughState = { ...processWalkthrough };
  const newEvents: OperationalEvent[] = [];

  const speedFactor =
    params.fleetAutonomyLevel === 'aggressive'
      ? 1.35
      : params.fleetAutonomyLevel === 'conservative'
        ? 0.78
        : 1.0;

  const nextRobots = robots.map((robot) => {
    // Detailed Individual-Boll Robotic Picking Sequence (Scanning -> Aligning -> Extending -> Opening -> Gripping -> Detach -> Retract -> Transfer -> Release)
    if (robot.pickingSequenceActive && !robot.pickingSequencePaused) {
      const targetPlant =
        nextPlants.find((pl) => pl.id === robot.targetPlantId) ??
        nextPlants.find((pl) => pl.openBolls > 0);
      const targetPlot = targetPlant
        ? nextPlots.find((p) => p.id === targetPlant.plotId)
        : undefined;

      if (targetPlant && targetPlot) {
        const dockX = targetPlot.position[0] + targetPlant.position[0] + 0.58;
        const dockZ = targetPlot.position[2] + targetPlant.position[2];
        const dx = dockX - robot.position[0];
        const dz = dockZ - robot.position[2];
        const dist = Math.hypot(dx, dz);

        if (dist > 0.25) {
          const step = Math.min(dist, 2.4 * dtSec);
          const nx = robot.position[0] + (dx / dist) * step;
          const nz = robot.position[2] + (dz / dist) * step;
          const checked = clampRobotPositionWithObstacles(
            nx,
            nz,
            robot.position[0],
            robot.position[2],
            robots,
            robot.id
          );
          return {
            ...robot,
            state: 'navigating' as const,
            armPhase: 'idle' as const,
            armExtensionPct: 0,
            gripperOpenPct: 0.4,
            position: [checked.x, 0, checked.z] as [number, number, number],
            headingRad: Math.atan2(dx, dz),
            speedMs: 1.8,
            movementStatus: `Approaching ${targetPlant.plotId.toUpperCase()} Plant (${dist.toFixed(1)}m)`,
          };
        }

        const prevProg = robot.pickingStepProgress ?? 0;
        const prog = clamp(prevProg + dtSec * 16, 0, 100);
        const boll =
          targetPlant.bolls.find((b) => b.id === robot.targetBollId && b.eligible) ??
          targetPlant.bolls.find((b) => b.eligible);

        if (prog < 12) {
          return {
            ...robot,
            state: 'scanning_plant' as const,
            speedMs: 0,
            armPhase: 'scanning' as const,
            armYawRad: -0.35,
            armHeight: 0.45,
            armExtensionPct: 0.15,
            gripperOpenPct: 0.85,
            pickingStepProgress: prog,
            movementStatus: `1. Scanning Canopy (${boll?.id ?? 'Inspecting'})`,
          };
        }
        if (prog < 26) {
          return {
            ...robot,
            state: 'selective_picking' as const,
            speedMs: 0,
            armPhase: 'aligning' as const,
            armYawRad: 0,
            armHeight: 0.35,
            armExtensionPct: 0.45,
            gripperOpenPct: 0.9,
            pickingStepProgress: prog,
            movementStatus: `2. Aligning Arm to Boll ${boll?.id ?? ''}`,
          };
        }
        if (prog < 40) {
          return {
            ...robot,
            armPhase: 'extending' as const,
            armHeight: 0.28,
            armExtensionPct: 1,
            gripperOpenPct: 1,
            pickingStepProgress: prog,
            movementStatus: '3. Extending Arm & Opening Gripper Jaws',
          };
        }
        if (prog < 54) {
          return {
            ...robot,
            armPhase: 'gripping' as const,
            armHeight: 0.26,
            armExtensionPct: 1,
            gripperOpenPct: 0.08,
            pickingStepProgress: prog,
            movementStatus: '4. Closing Gripper Around Selected Mature Boll',
          };
        }
        if (prog < 68) {
          const justDetached = prevProg < 54;
          if (justDetached && boll) {
            nextPlants = nextPlants.map((pl) =>
              pl.id === targetPlant.id
                ? {
                    ...pl,
                    openBolls: Math.max(0, pl.openBolls - 1),
                    pickedBolls: pl.pickedBolls + 1,
                    driedBolls: pl.driedBolls + 1,
                    lastScannedAt: clockLabel,
                    bolls: pl.bolls.map((b) =>
                      b.id === boll.id
                        ? {
                            ...b,
                            category: 'empty_harvested' as const,
                            estimatedQuality: 'Harvested' as const,
                            eligible: false,
                            revisitScheduled: false,
                            reason: `Picked by ${robot.callsign} at ${clockLabel} — empty shell scar remaining.`,
                          }
                        : b
                    ),
                  }
                : pl
            );
          }
          return {
            ...robot,
            armPhase: 'detaching' as const,
            armHeight: 0.45,
            armExtensionPct: 0.72,
            gripperOpenPct: 0.05,
            gripperHoldingBoll: true,
            pickingStepProgress: prog,
            movementStatus: '5. Detaching Boll (Immature Bolls Preserved)',
          };
        }
        if (prog < 84) {
          return {
            ...robot,
            armPhase: 'transferring' as const,
            armYawRad: 1.85,
            armHeight: 0.92,
            armExtensionPct: 0.25,
            gripperOpenPct: 0.05,
            gripperHoldingBoll: true,
            pickingStepProgress: prog,
            movementStatus: '6. Retracting & Moving Boll to Rear Hopper',
          };
        }
        if (prog < 99) {
          const justReleased = prevProg < 84;
          const pickedKg = 4.2;
          if (justReleased) {
            nextProcessing.totalHarvestedKg = Number((nextProcessing.totalHarvestedKg + pickedKg).toFixed(1));
            nextPlots = nextPlots.map((p) =>
              p.id === targetPlot.id
                ? { ...p, harvestedKg: Number((p.harvestedKg + pickedKg).toFixed(1)) }
                : p
            );
            newEvents.unshift({
              id: `evt-pick-${Date.now()}-${robot.id}`,
              timestamp: clockLabel,
              category: 'robotics',
              title: `${robot.callsign} Picked ${boll?.id ?? 'Mature Boll'}`,
              detail: `+4.2 kg clean lint transferred to hopper; immature bolls retained.`,
              plotCode: targetPlot.code,
            });
          }
          return {
            ...robot,
            armPhase: 'releasing' as const,
            armYawRad: 1.85,
            armHeight: 0.85,
            armExtensionPct: 0.2,
            gripperOpenPct: 0.9,
            gripperHoldingBoll: false,
            payloadKg: justReleased
              ? Number(clamp(robot.payloadKg + pickedKg, 0, robot.payloadMaxKg).toFixed(1))
              : robot.payloadKg,
            bollsPickedSession: justReleased ? robot.bollsPickedSession + 1 : robot.bollsPickedSession,
            pickingStepProgress: prog,
            movementStatus: '7. Cotton Released into Hopper & Verified',
          };
        }

        // Completed picking sequence -> return arm to rest, then either stop (Manual) or advance to next boll/plant (Demo Harvest)
        const continueDemo =
          (robot.operatingMode === 'demo_harvest' || nextProcessing.harvestingActive) &&
          !robot.demoPaused;

        if (continueDemo) {
          const shouldTransfer = robot.payloadKg >= 12.6;
          if (shouldTransfer) {
            return {
              ...robot,
              state: 'returning_to_hub' as const,
              armPhase: 'idle' as const,
              armYawRad: 0,
              armHeight: 0.5,
              armExtensionPct: 0,
              gripperOpenPct: 0.5,
              gripperHoldingBoll: false,
              pickingSequenceActive: false,
              pickingStepProgress: 0,
              targetBollId: null,
              speedMs: 2.6,
              currentTaskLabel: `Transferring ${robot.payloadKg.toFixed(1)} kg Harvested Cotton → Conveyor Hopper`,
              movementStatus: 'Driving to Collection & Conveyor Feed',
            };
          }

          // Pick next eligible boll on same plant, or move to next eligible plant in assigned plot
          const nextEligibleOnSame = targetPlant.bolls.find(
            (b) => b.eligible && b.id !== robot.targetBollId
          );
          if (nextEligibleOnSame) {
            return {
              ...robot,
              state: 'scanning_plant' as const,
              armPhase: 'idle' as const,
              armYawRad: 0,
              armHeight: 0.5,
              armExtensionPct: 0,
              gripperOpenPct: 0.5,
              gripperHoldingBoll: false,
              pickingSequenceActive: true,
              pickingStepProgress: 0,
              targetBollId: nextEligibleOnSame.id,
              movementStatus: `Selecting Next Boll ${nextEligibleOnSame.id}`,
            };
          }

          const plotCandidates = getSerpentineWaypoints(
            nextPlants,
            robot.assignedPlotId ?? targetPlant.plotId
          ).filter((pl) => pl.openBolls > 0 && pl.id !== targetPlant.id);
          const anyCandidates =
            plotCandidates.length > 0
              ? plotCandidates
              : nextPlants.filter((pl) => pl.openBolls > 0 && pl.id !== targetPlant.id);
          const nextPlant = anyCandidates[0];
          const nextBoll = nextPlant?.bolls.find((b) => b.eligible);
          if (nextPlant && nextBoll) {
            return {
              ...robot,
              state: 'navigating' as const,
              armPhase: 'idle' as const,
              armYawRad: 0,
              armHeight: 0.5,
              armExtensionPct: 0,
              gripperOpenPct: 0.5,
              gripperHoldingBoll: false,
              pickingSequenceActive: true,
              pickingStepProgress: 0,
              targetPlantId: nextPlant.id,
              targetBollId: nextBoll.id,
              waypointIndex: robot.waypointIndex + 1,
              taskProgressPct: Math.min(100, robot.taskProgressPct + 12),
              currentTaskLabel: `Moving to ${nextPlant.plotId.toUpperCase()} R${nextPlant.row + 1}C${nextPlant.col + 1}`,
              movementStatus: `Approaching Next Cotton Plant (${nextBoll.id})`,
            };
          }
        }

        return {
          ...robot,
          state: 'active' as const,
          armPhase: 'idle' as const,
          armYawRad: 0,
          armHeight: 0.5,
          armExtensionPct: 0,
          gripperOpenPct: 0.5,
          gripperHoldingBoll: false,
          pickingSequenceActive: false,
          pickingSequencePaused: false,
          pickingStepProgress: 0,
          targetBollId: null,
          movementStatus: 'Collection Verified · Ready',
        };
      }
    }

    // Preserve direct manual drive movements without overwriting position or locking speedMs
    if (robot.manualOverrideActive) {
      return robot;
    }

    // Smoothly travel toward Charging Station when explicitly commanded
    if (robot.state === 'returning_to_charge') {
      const dockPos: [number, number, number] = [-21.5, 0, -11];
      const dx = dockPos[0] - robot.position[0];
      const dz = dockPos[2] - robot.position[2];
      const dist = Math.hypot(dx, dz);
      if (dist < 0.7) {
        return {
          ...robot,
          state: 'charging' as const,
          speedMs: 0,
          moveTarget: null,
          currentTaskLabel: 'Docked at Solar Charging Station',
          movementStatus: 'Docked (Charging)',
        };
      }
      const step = Math.min(dist, 3.2 * speedFactor * dtSec);
      const nx = robot.position[0] + (dx / dist) * step;
      const nz = robot.position[2] + (dz / dist) * step;
      return {
        ...robot,
        position: [nx, 0, nz] as [number, number, number],
        headingRad: Math.atan2(dx, dz),
        speedMs: 2.6,
        movementStatus: `Returning to Charger (${dist.toFixed(1)}m)`,
      };
    }

    // Smoothly travel toward an explicit user-selected coordinate (plant or farm zone)
    if (robot.moveTarget && robot.state === 'navigating') {
      const [tx, , tz] = robot.moveTarget;
      const dx = tx - robot.position[0];
      const dz = tz - robot.position[2];
      const dist = Math.hypot(dx, dz);
      if (dist < 0.45) {
        return {
          ...robot,
          moveTarget: null,
          speedMs: 0,
          state: 'active' as const,
          movementStatus: 'Arrived at Target Destination',
        };
      }
      const step = Math.min(dist, 2.8 * speedFactor * dtSec);
      const nx = robot.position[0] + (dx / dist) * step;
      const nz = robot.position[2] + (dz / dist) * step;
      const checked = clampRobotPositionWithObstacles(
        nx,
        nz,
        robot.position[0],
        robot.position[2],
        robots,
        robot.id
      );
      return {
        ...robot,
        position: [checked.x, 0, checked.z] as [number, number, number],
        headingRad: Math.atan2(dx, dz),
        speedMs: checked.blocked ? 0 : 2.2,
        batteryPct: Number(clamp(robot.batteryPct - 0.015 * effectiveDt, 12, 100).toFixed(1)),
        movementStatus: checked.blocked
          ? 'Obstacle Avoidance Hold'
          : `Navigating to Target (${dist.toFixed(1)}m)`,
      };
    }

    if (robot.state === 'charging') {
      const nextBattery = clamp(robot.batteryPct + 0.45 * effectiveDt, 0, 100);
      return {
        ...robot,
        batteryPct: Number(nextBattery.toFixed(1)),
        speedMs: 0,
        machineHealth: {
          ...robot.machineHealth,
          motorTempC: Number(clamp(robot.machineHealth.motorTempC - 0.1 * effectiveDt, 32, 65).toFixed(1)),
        },
      };
    }

    // Returning to Collection Hub to weigh & transfer harvested cotton into the Conveyor Feeding Hopper (works in any mode)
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
          currentTaskLabel: 'Transferring Harvested Cotton to Conveyor Hopper',
          movementStatus: 'Offloading into Feeder Hopper',
          speedMs: 0,
        };
      }
      const step = Math.min(dist, 4.2 * speedFactor * dtSec);
      const nx = robot.position[0] + (dx / dist) * step;
      const nz = robot.position[2] + (dz / dist) * step;
      return {
        ...robot,
        position: [nx, 0, nz] as [number, number, number],
        headingRad: Math.atan2(dx, dz),
        speedMs: 2.8,
        movementStatus: `Returning to Conveyor Hopper (${dist.toFixed(1)}m)`,
        batteryPct: Number(clamp(robot.batteryPct - 0.02 * effectiveDt, 12, 100).toFixed(1)),
      };
    }

    if (robot.state === 'offloading') {
      const assignedPlot = nextPlots.find((p) => p.id === robot.assignedPlotId);
      const offloadKg = Number(Math.max(0, robot.payloadKg).toFixed(1));
      if (offloadKg > 0) {
        nextCollectionHub = {
          ...nextCollectionHub,
          currentLoadKg: Math.min(
            nextCollectionHub.capacityKg,
            Number((nextCollectionHub.currentLoadKg + offloadKg).toFixed(1))
          ),
          activeLots: nextCollectionHub.activeLots + 1,
        };

        nextProcessing.conveyorPendingInputKg = Number(
          (nextProcessing.conveyorPendingInputKg + offloadKg).toFixed(1)
        );
        nextProcessing.hopperInputKg = Number(
          (nextProcessing.hopperInputKg + offloadKg).toFixed(1)
        );

        const lotNum = 893 + nextLots.length;
        const plotCode = assignedPlot?.code ?? 'A1';
        const newLot: CottonBatchLot = {
          lotId: `LOT-EC-2026-0${lotNum}`,
          baleCode: `BALE-${plotCode}-0${45 + nextLots.length}`,
          sourcePlotId: robot.assignedPlotId ?? 'plot-a1',
          sourcePlotCode: plotCode,
          harvestedByRobot: robot.callsign,
          collectionHubId: nextCollectionHub.id,
          weightKg: offloadKg,
          lintKg: Number((offloadKg * 0.87 * 0.39 * 0.874).toFixed(1)),
          seedKg: Number((offloadKg * 0.87 * 0.57).toFixed(1)),
          rejectedKg: Number((offloadKg * 0.13).toFixed(1)),
          cleaningStatus: 'Completed',
          ginningStatus: 'Queued',
          warehouseBay: `Bay W-0${(nextLots.length % 4) + 1}`,
          stapleLengthMm: 31.6,
          micronaire: 4.1,
          strengthGtex: 32.2,
          trashContentPct: 1.3,
          qualityGrade: 'Premium Grade A+',
          harvestDate: '2026-12-19',
          status: 'Collected',
          custodyChain: [
            { stage: 'CV Selective Picking', timestamp: `2026-12-19 ${clockLabel}`, location: `Plot ${plotCode}`, operator: robot.callsign, verified: true },
            { stage: 'Transferred to Conveyor Feeder Hopper', timestamp: `2026-12-19 ${clockLabel}`, location: 'Stage 1 Hopper', operator: 'Collection Hub', verified: true },
          ],
        };
        nextLots = [newLot, ...nextLots.slice(0, 7)];

        newEvents.unshift({
          id: `evt-${Date.now()}-${robot.id}`,
          timestamp: clockLabel,
          category: 'traceability',
          title: `${offloadKg} kg Transferred to Conveyor (${newLot.lotId})`,
          detail: `${robot.callsign} delivered Plot ${plotCode} seed-cotton to Stage 1 Feeding Hopper.`,
          plotCode,
        });
      }

      if (robot.operatingMode === 'demo_harvest' && !robot.demoPaused) {
        const nextPlant = nextPlants.find(
          (pl) => pl.plotId === robot.assignedPlotId && pl.openBolls > 0
        ) ?? nextPlants.find((pl) => pl.openBolls > 0);
        const nextBoll = nextPlant?.bolls.find((b) => b.eligible);
        return {
          ...robot,
          state: 'navigating' as const,
          payloadKg: 0,
          tasksCompletedToday: robot.tasksCompletedToday + (offloadKg > 0 ? 1 : 0),
          pickingSequenceActive: Boolean(nextPlant && nextBoll),
          pickingStepProgress: 0,
          targetPlantId: nextPlant?.id ?? robot.targetPlantId,
          targetBollId: nextBoll?.id ?? null,
          currentTaskLabel: `Returning to Crop Rows (${offloadKg} kg delivered)`,
          movementStatus: offloadKg > 0 ? `Transferred ${offloadKg} kg · Returning` : 'Returning to Plot',
          speedMs: 2.0,
        };
      }

      return {
        ...robot,
        state: 'active' as const,
        operatingMode: 'manual' as const,
        payloadKg: 0,
        tasksCompletedToday: robot.tasksCompletedToday + (offloadKg > 0 ? 1 : 0),
        currentTaskLabel: `Delivered ${offloadKg} kg to Conveyor Feeding Hopper`,
        movementStatus: offloadKg > 0 ? `Transferred ${offloadKg} kg → Hopper` : 'Hopper Empty',
        speedMs: 0,
      };
    }

    if (robot.state === 'idle' || robot.state === 'active' || robot.demoPaused) {
      return robot;
    }

    // Demonstration / Autonomous Harvester Mode: Launch full 7-step picking sequence on eligible plants
    if (
      robot.role === 'harvester' &&
      (robot.operatingMode === 'demo_harvest' || nextProcessing.harvestingActive)
    ) {
      const assignedPlotId = robot.assignedPlotId ?? 'plot-a1';
      const preferredPlant =
        nextPlants.find((pl) => pl.id === robot.targetPlantId && pl.openBolls > 0) ??
        nextPlants.find((pl) => pl.plotId === assignedPlotId && pl.openBolls > 0) ??
        nextPlants.find((pl) => pl.openBolls > 0);
      const targetBoll = preferredPlant?.bolls.find((b) => b.eligible);

      if (preferredPlant && targetBoll) {
        return {
          ...robot,
          operatingMode: 'demo_harvest' as const,
          pickingSequenceActive: true,
          pickingSequencePaused: false,
          pickingStepProgress: 0,
          targetPlantId: preferredPlant.id,
          targetBollId: targetBoll.id,
          state: 'navigating' as const,
          speedMs: 1.8,
          currentTaskLabel: `Demo Harvesting ${preferredPlant.plotId.toUpperCase()} (${targetBoll.id})`,
          movementStatus: `Approaching ${targetBoll.id}`,
        };
      }
    }

    // Patrol behavior when robot is explicitly patrolling OR automated harvesting is active
    const canPatrol =
      robot.state === 'patrolling' || nextProcessing.harvestingActive;
    if (!canPatrol) {
      return robot;
    }

    const angularSpeed = 0.34 * speedFactor * (robot.role === 'weeder' ? 1.25 : 1.0);
    const t = elapsedSec * angularSpeed + robot.phaseOffset;
    const rx = robot.patrolRadius[0];
    const rz = robot.patrolRadius[1];
    const rawX = robot.patrolCenter[0] + Math.sin(t) * rx;
    const rawZ = robot.patrolCenter[2] + Math.sin(t * 2) * (rz * 0.52);

    const dx = Math.cos(t) * rx * angularSpeed;
    const dz = Math.cos(t * 2) * rz * angularSpeed;
    const headingRad = Math.atan2(dx, dz);
    const checked = clampRobotPositionWithObstacles(
      rawX,
      rawZ,
      robot.position[0],
      robot.position[2],
      robots,
      robot.id
    );

    return {
      ...robot,
      position: [checked.x, 0, checked.z] as [number, number, number],
      headingRad,
      speedMs: Number((1.35 * speedFactor).toFixed(2)),
      movementStatus: `Patrolling Plot (${robot.role})`,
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

  // Synchronize 8-Stage Cotton Cleaning, Conditioning, Ginning & Baling Mass Balance
  const immatureTrackedKg = Number(
    (nextPlants.reduce((acc, pl) => acc + pl.unopenedBolls, 0) * 0.45).toFixed(1)
  );
  nextProcessing.sortingBreakdown.unharvestedImmatureKg = immatureTrackedKg;

  const hasConveyorInput = nextProcessing.conveyorPendingInputKg > 0;
  const anyMachineRunning =
    hasConveyorInput &&
    (nextProcessing.processingStatus === 'running' ||
      nextProcessing.stations.some((st) => st.operationalState === 'running'));

  if (anyMachineRunning) {
    const hopperKg = nextProcessing.conveyorPendingInputKg;
    const coarseWasteKg = Number((hopperKg * 0.08).toFixed(1));
    const preCleanOutKg = Number(Math.max(0, hopperKg - coarseWasteKg).toFixed(1));
    const fineWasteKg = Number((hopperKg * 0.05).toFixed(1));
    const fineCleanOutKg = Number(Math.max(0, preCleanOutKg - fineWasteKg).toFixed(1));

    const ginLintRawKg = Number((fineCleanOutKg * 0.39).toFixed(1));
    const seedsRecoveredKg = Number((fineCleanOutKg * 0.57).toFixed(1));
    const ginMoteLossKg = Number(
      Math.max(0, fineCleanOutKg - ginLintRawKg - seedsRecoveredKg).toFixed(1)
    );
    const lintCleanerWasteKg = Number((ginLintRawKg * 0.126).toFixed(1));
    const lintProducedKg = Number(Math.max(0, ginLintRawKg - lintCleanerWasteKg).toFixed(1));
    const balesFormedCount = lintProducedKg > 0 ? Math.max(1, Math.floor(lintProducedKg / 20)) : 0;
    const finishedBaleWeightKg =
      balesFormedCount > 0 ? Number((lintProducedKg / balesFormedCount).toFixed(1)) : 0;

    const condMoisturePct = Number((8.2 + Math.sin(elapsedSec * 0.45) * 0.15).toFixed(1));
    const storageMoisturePct = Number((7.6 + Math.cos(elapsedSec * 0.3) * 0.1).toFixed(1));

    let nextStageIndex = nextProcessing.activeStageIndex;
    let nextStageProgress = nextProcessing.stageProgressPct;
    if (nextProcessing.processingStatus === 'running') {
      nextStageProgress += dtSec * 16;
      if (nextStageProgress >= 100) {
        nextStageProgress = 0;
        nextStageIndex = (nextStageIndex + 1) % 7;
      }
    }

    nextProcessing = {
      ...nextProcessing,
      sortingActive: nextProcessing.processingStatus === 'running',
      activeStageIndex: nextStageIndex,
      stageProgressPct: Number(clamp(nextStageProgress, 0, 100).toFixed(1)),
      acceptedCottonKg: fineCleanOutKg,
      rejectedCottonKg: lintCleanerWasteKg,
      foreignMaterialSeparatedKg: Number((coarseWasteKg + fineWasteKg).toFixed(1)),
      lintProducedKg,
      seedsRecoveredKg,
      ginMoteLossKg,
      storedWarehouseKg: lintProducedKg,
      balesFormedCount,
      finishedBaleWeightKg,
      sortingBreakdown: {
        cleanMatureKg: fineCleanOutKg,
        discolouredDamagedKg: lintCleanerWasteKg,
        foreignMaterialKg: coarseWasteKg,
        unharvestedImmatureKg: immatureTrackedKg,
        dryPlantDebrisKg: fineWasteKg,
      },
      stations: nextProcessing.stations.map((st) => {
        if (st.id === 'hopper') {
          return {
            ...st,
            inputKg: hopperKg,
            outputKg: hopperKg,
            impuritiesRemovedKg: 0,
            moisturePct: 11.4,
            quantityAtStationKg: hopperKg,
            activeBatchId: nextLots[0]?.lotId ?? st.activeBatchId,
          };
        }
        if (st.id === 'pre_cleaner') {
          return {
            ...st,
            inputKg: hopperKg,
            outputKg: preCleanOutKg,
            impuritiesRemovedKg: coarseWasteKg,
            moisturePct: 11.1,
            quantityAtStationKg: preCleanOutKg,
            activeBatchId: nextLots[0]?.lotId ?? st.activeBatchId,
          };
        }
        if (st.id === 'fine_cleaner') {
          return {
            ...st,
            inputKg: preCleanOutKg,
            outputKg: fineCleanOutKg,
            impuritiesRemovedKg: fineWasteKg,
            moisturePct: 10.6,
            quantityAtStationKg: fineCleanOutKg,
            activeBatchId: nextLots[0]?.lotId ?? st.activeBatchId,
          };
        }
        if (st.id === 'conditioning') {
          return {
            ...st,
            inputKg: fineCleanOutKg,
            outputKg: fineCleanOutKg,
            impuritiesRemovedKg: 0,
            moisturePct: condMoisturePct,
            quantityAtStationKg: fineCleanOutKg,
            activeBatchId: nextLots[0]?.lotId ?? st.activeBatchId,
          };
        }
        if (st.id === 'gin') {
          return {
            ...st,
            inputKg: fineCleanOutKg,
            outputKg: ginLintRawKg,
            cottonSeedsKg: seedsRecoveredKg,
            impuritiesRemovedKg: ginMoteLossKg,
            moisturePct: 7.9,
            quantityAtStationKg: Number((ginLintRawKg + seedsRecoveredKg).toFixed(1)),
            activeBatchId: nextLots[0]?.lotId ?? st.activeBatchId,
          };
        }
        if (st.id === 'lint_cleaner') {
          return {
            ...st,
            inputKg: ginLintRawKg,
            outputKg: lintProducedKg,
            impuritiesRemovedKg: lintCleanerWasteKg,
            moisturePct: 7.7,
            quantityAtStationKg: lintProducedKg,
            activeBatchId: nextLots[0]?.lotId ?? st.activeBatchId,
          };
        }
        if (st.id === 'baler') {
          return {
            ...st,
            inputKg: lintProducedKg,
            outputKg: lintProducedKg,
            impuritiesRemovedKg: 0,
            moisturePct: storageMoisturePct,
            quantityAtStationKg: lintProducedKg,
            activeBatchId: nextLots[0]?.lotId ?? st.activeBatchId,
          };
        }
        return {
          ...st,
          inputKg: lintProducedKg,
          outputKg: lintProducedKg,
          impuritiesRemovedKg: 0,
          moisturePct: storageMoisturePct,
          quantityAtStationKg: lintProducedKg,
          activeBatchId: nextLots[0]?.lotId ?? st.activeBatchId,
        };
      }),
    };
  }

  // 15-Step Guided Ecosystem Walkthrough (Deliberate, Slow & Synchronized with State)
  let finalRobots = nextRobots;
  if (nextWalkthrough.isPlaying && !nextWalkthrough.isPaused) {
    const prevPct = nextWalkthrough.stageProgressPct;
    const speed = nextWalkthrough.speedMultiplier || 0.5;
    const nextPct = clamp(prevPct + dtSec * 14 * speed, 0, 100);
    nextWalkthrough.stageProgressPct = Number(nextPct.toFixed(1));

    const demoRobot = finalRobots.find((r) => r.id === activeRobotId) ?? finalRobots[0];
    const targetPlant =
      nextPlants.find((pl) => pl.id === demoRobot?.targetPlantId) ??
      nextPlants.find((pl) => pl.openBolls > 0) ??
      nextPlants[0];
    const targetPlot = targetPlant
      ? nextPlots.find((p) => p.id === targetPlant.plotId)
      : nextPlots[0];

    const stepIdx = nextWalkthrough.stageIndex;
    if (stepIdx === 0) {
      nextWalkthrough.subActionLabel = 'Step 1 · Surveying 6 plots, roads, solar bay & factory';
    } else if (stepIdx === 1) {
      nextWalkthrough.subActionLabel = 'Step 2 · Streaming soil moisture probes & aerial drone NDVI/thermal maps';
    } else if (stepIdx === 2) {
      nextWalkthrough.subActionLabel = `Step 3 · Inspecting plant ${targetPlant?.id.slice(-5).toUpperCase() ?? 'A1'} & locating individual bolls`;
    } else if (stepIdx === 3) {
      const eligible = targetPlant?.bolls.find((b) => b.eligible);
      nextWalkthrough.targetBollLabel = eligible?.id ?? nextWalkthrough.targetBollLabel;
      nextWalkthrough.subActionLabel = `Step 4 · AI selects mature boll ${eligible?.id ?? ''} (${eligible?.confidencePct ?? 96.8}% conf.)`;
    } else if (stepIdx === 4 && demoRobot && targetPlant && targetPlot) {
      const destX = targetPlot.position[0] + targetPlant.position[0] + 0.55;
      const destZ = targetPlot.position[2] + targetPlant.position[2];
      const dx = destX - demoRobot.position[0];
      const dz = destZ - demoRobot.position[2];
      const dist = Math.hypot(dx, dz);
      const step = Math.min(dist, dtSec * 2.2);
      const nx = dist > 0.05 ? demoRobot.position[0] + (dx / dist) * step : destX;
      const nz = dist > 0.05 ? demoRobot.position[2] + (dz / dist) * step : destZ;
      finalRobots = finalRobots.map((r) =>
        r.id === demoRobot.id
          ? {
              ...r,
              position: [nx, 0, nz],
              headingRad: dist > 0.08 ? Math.atan2(dx, dz) : r.headingRad,
              speedMs: dist > 0.1 ? 1.8 : 0,
              movementStatus: dist > 0.1 ? 'Approaching Target Plant' : 'Aligned Beside Plant',
              armPhase: 'idle',
            }
          : r
      );
      nextWalkthrough.subActionLabel =
        dist > 0.1
          ? `Step 5 · Navigating along row lane (${dist.toFixed(1)}m away)`
          : 'Step 5 · Rover aligned beside target cotton plant';
    } else if (stepIdx === 5 && demoRobot && targetPlant) {
      if (nextPct < 25) {
        nextWalkthrough.subActionLabel = 'Step 6 (1/4) · Rotating & extending arm toward selected boll';
        finalRobots = finalRobots.map((r) =>
          r.id === demoRobot.id
            ? { ...r, armHeight: 0.32, armYawRad: 0, armExtensionPct: 0.85, gripperOpenPct: 1, armPhase: 'extending' }
            : r
        );
      } else if (nextPct < 55) {
        nextWalkthrough.subActionLabel = 'Step 6 (2/4) · Closing gripper jaws around mature boll';
        finalRobots = finalRobots.map((r) =>
          r.id === demoRobot.id
            ? { ...r, armHeight: 0.28, armExtensionPct: 1, gripperOpenPct: 0.08, armPhase: 'gripping' }
            : r
        );
      } else if (nextPct < 80) {
        nextWalkthrough.subActionLabel = 'Step 6 (3/4) · Detaching mature boll cleanly';
        const justPicked = prevPct < 55;
        if (justPicked && targetPlant.openBolls > 0) {
          const pickedBoll = targetPlant.bolls.find((b) => b.eligible);
          nextPlants = nextPlants.map((pl) =>
            pl.id === targetPlant.id
              ? {
                  ...pl,
                  openBolls: Math.max(0, pl.openBolls - 1),
                  pickedBolls: pl.pickedBolls + 1,
                  driedBolls: pl.driedBolls + 1,
                  bolls: pickedBoll
                    ? pl.bolls.map((b) =>
                        b.id === pickedBoll.id
                          ? { ...b, category: 'empty_harvested' as const, eligible: false, estimatedQuality: 'Harvested' as const }
                          : b
                      )
                    : pl.bolls,
                }
              : pl
          );
        }
        finalRobots = finalRobots.map((r) =>
          r.id === demoRobot.id
            ? { ...r, armHeight: 0.55, armExtensionPct: 0.65, gripperHoldingBoll: true, armPhase: 'detaching' }
            : r
        );
      } else {
        const justDeposited = prevPct < 80;
        nextWalkthrough.subActionLabel = 'Step 6 (4/4) · Transferring cotton into rear collection hopper';
        if (justDeposited) {
          const pickedKg = 4.2;
          nextProcessing.totalHarvestedKg = Number((nextProcessing.totalHarvestedKg + pickedKg).toFixed(1));
        }
        finalRobots = finalRobots.map((r) =>
          r.id === demoRobot.id
            ? {
                ...r,
                armHeight: 0.88,
                armYawRad: 1.85,
                armExtensionPct: 0.25,
                gripperOpenPct: 0.85,
                gripperHoldingBoll: false,
                payloadKg: justDeposited ? Number((r.payloadKg + 4.2).toFixed(1)) : r.payloadKg,
                bollsPickedSession: justDeposited ? r.bollsPickedSession + 1 : r.bollsPickedSession,
                armPhase: 'idle',
              }
            : r
        );
      }
    } else if (stepIdx === 6) {
      nextWalkthrough.subActionLabel = 'Step 7 · Unopened green bolls preserved & scheduled for +4d revisit';
    } else if (stepIdx >= 7 && stepIdx <= 13) {
      const factoryIdx = Math.min(7, stepIdx - 7);
      nextProcessing.activeStageIndex = factoryIdx;
      nextProcessing.selectedStationId = nextProcessing.stations[factoryIdx]?.id ?? 'hopper';
      nextProcessing.sortingActive = true;
      nextProcessing.processingStatus = 'running';
      nextProcessing.stageProgressPct = nextPct;
      nextWalkthrough.subActionLabel =
        nextProcessing.stations[factoryIdx]?.explanation ?? `Factory Stage ${factoryIdx + 1}`;
    } else if (stepIdx === 14) {
      nextWalkthrough.subActionLabel = 'Step 15 · All farm plots, robot yields & factory batches synchronized';
    }

    if (nextPct >= 100) {
      if (nextWalkthrough.stageIndex < 14) {
        nextWalkthrough.stageIndex += 1;
        nextWalkthrough.stageProgressPct = 0;
      } else {
        nextWalkthrough.isPlaying = false;
        nextWalkthrough.isPaused = false;
        nextWalkthrough.stageProgressPct = 100;
        nextWalkthrough.subActionLabel = 'Complete 15-Step Walkthrough Finished · All Systems Operational';
      }
    }
  }

  const mergedEvents =
    newEvents.length > 0 ? [...newEvents, ...operationalEvents].slice(0, 20) : operationalEvents;

  return {
    plots: nextPlots,
    plants: nextPlants,
    robots: finalRobots,
    drones: nextDrones,
    weatherStations: nextWeather,
    collectionHub: nextCollectionHub,
    harvestSchedule: nextHarvestSchedule,
    traceabilityLots: nextLots,
    droneReports: nextDroneReports,
    iotHistory: nextIotHistory,
    operationalEvents: mergedEvents,
    processing: nextProcessing,
    processWalkthrough: nextWalkthrough,
  };
}
