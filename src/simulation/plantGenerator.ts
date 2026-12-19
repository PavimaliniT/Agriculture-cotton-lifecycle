import {
  CottonBollRecord,
  CottonPlot,
  CottonPlantRecord,
  PlantAnomalyType,
  PlantResidueStatus,
} from '../types';

const OPEN_POSITIONS: [number, number, number][] = [
  [0.19, 0.92, 0.1],
  [-0.2, 0.86, -0.09],
  [0.05, 1.02, -0.15],
  [-0.1, 0.8, 0.21],
  [0.22, 0.72, -0.13],
];

const UNOPENED_POSITIONS: [number, number, number][] = [
  [-0.19, 0.68, 0.12],
  [0.12, 0.75, 0.19],
  [0.0, 0.78, -0.2],
  [0.21, 0.6, 0.0],
];

function buildBollsForPlant(
  plantId: string,
  plotCode: string,
  row: number,
  col: number,
  seed: number,
  openBolls: number,
  unopenedBolls: number,
  damagedBolls: number,
  driedBolls: number,
  stage: CottonPlantRecord['stage']
): CottonBollRecord[] {
  const bolls: CottonBollRecord[] = [];
  let bNum = 1;
  const makeId = () =>
    `${plotCode}-R${row + 1}C${col + 1}-B${String(bNum++).padStart(2, '0')}`;

  for (let i = 0; i < openBolls && i < OPEN_POSITIONS.length; i++) {
    const isPartial = stage === 'boll_open' && i === openBolls - 1 && (seed + i) % 3 === 0 && openBolls >= 3;
    const mat = isPartial ? 72 + ((seed + i) % 10) : 90 + ((seed + i * 3) % 9);
    const conf = Number((92.4 + ((seed + i * 7) % 65) * 0.1).toFixed(1));
    bolls.push({
      id: makeId(),
      plantId,
      localPosition: OPEN_POSITIONS[i],
      category: isPartial ? 'partially_opened' : 'mature_open',
      maturityPct: mat,
      confidencePct: conf,
      estimatedQuality: isPartial ? 'Grade A' : 'Premium Grade A+',
      eligible: !isPartial || mat >= 76,
      reason: isPartial
        ? mat >= 76
          ? 'Partially opened boll passes 76% maturity threshold — eligible for gentle pick.'
          : 'Partially opened (<76% maturity) — hold 2 days for full lint expansion.'
        : 'Mature open white boll (>90% dry fluff) — optimal for selective picking.',
      revisitScheduled: isPartial && mat < 76,
    });
  }

  for (let i = 0; i < unopenedBolls && i < UNOPENED_POSITIONS.length; i++) {
    bolls.push({
      id: makeId(),
      plantId,
      localPosition: UNOPENED_POSITIONS[i],
      category: 'immature_unopened',
      maturityPct: 38 + ((seed + i * 5) % 24),
      confidencePct: 95.8,
      estimatedQuality: 'Hold / Monitor',
      eligible: false,
      reason: 'Closed green immature boll — leave intact on plant & schedule 4-day revisit.',
      revisitScheduled: true,
    });
  }

  if (damagedBolls > 0) {
    bolls.push({
      id: makeId(),
      plantId,
      localPosition: [-0.16, 0.58, -0.14],
      category: 'damaged_rotten',
      maturityPct: 44,
      confidencePct: 94.1,
      estimatedQuality: 'Reject',
      eligible: false,
      reason: 'Discoloured / bollworm-damaged tissue — rejected from premium lint harvest.',
      revisitScheduled: false,
    });
  }

  if (driedBolls > 0 && stage === 'boll_open') {
    bolls.push({
      id: makeId(),
      plantId,
      localPosition: [0.15, 0.52, 0.14],
      category: 'empty_harvested',
      maturityPct: 100,
      confidencePct: 98.0,
      estimatedQuality: 'Harvested',
      eligible: false,
      reason: 'Empty dried carpel shell / prior harvest scar — skip duplicate pick.',
      revisitScheduled: false,
    });
  }

  return bolls;
}

/**
 * Generates deterministic 4x6 plant-level records inside each cotton plot
 * including mature open bolls, immature bolls, damaged/dried bolls, and
 * dead/exhausted plants for residue management.
 */
export function generatePlantsForPlots(plots: CottonPlot[]): CottonPlantRecord[] {
  const records: CottonPlantRecord[] = [];
  const rows = 4;
  const cols = 6;

  for (const plot of plots) {
    const [width, depth] = plot.size;
    const plotHash = plot.code.charCodeAt(0) * 17 + plot.code.charCodeAt(1) * 31;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const seed = (plotHash + r * 11 + c * 19) % 100;
        const px = -width / 2 + 1.4 + (r * (width - 2.8)) / (rows - 1);
        const pz = -depth / 2 + 1.4 + (c * (depth - 2.8)) / (cols - 1);

        let openBolls = 0;
        let unopenedBolls = 0;
        let damagedBolls = 0;
        let driedBolls = 0;
        let maturityPct = 15;

        if (plot.growthStage === 'seedling') {
          maturityPct = 10 + (seed % 8);
        } else if (plot.growthStage === 'vegetative') {
          maturityPct = 28 + (seed % 12);
        } else if (plot.growthStage === 'squaring') {
          unopenedBolls = 1 + (seed % 3);
          maturityPct = 46 + (seed % 14);
        } else if (plot.growthStage === 'flowering') {
          openBolls = seed % 10 > 7 ? 1 : 0;
          unopenedBolls = 3 + (seed % 3);
          damagedBolls = seed % 9 === 0 ? 1 : 0;
          maturityPct = 66 + (seed % 14);
        } else {
          openBolls = 3 + (seed % 3);
          unopenedBolls = 1 + (seed % 2);
          damagedBolls = seed % 4 === 0 ? 1 : 0;
          driedBolls = seed % 5 === 0 ? 1 : 0;
          maturityPct = 84 + (seed % 14);
        }

        let anomaly: PlantAnomalyType = 'none';
        if (plot.code === 'A3' && seed % 5 === 0) {
          anomaly = seed % 2 === 0 ? 'moisture_stress' : 'bollworm_risk';
        } else if (plot.code === 'A2' && seed % 9 === 0) {
          anomaly = 'alternaria_leaf_spot';
        } else if (plot.code === 'B1' && seed % 11 === 0) {
          anomaly = 'nitrogen_deficit';
        }

        // Deterministic dead/exhausted plants for field cleanup & segregation
        const isDeadHealthy =
          (plot.code === 'A1' && ((r === 0 && c === 5) || (r === 3 && c === 4))) ||
          (plot.code === 'B3' && ((r === 0 && c === 4) || (r === 2 && c === 5)));
        const isDeadDiseased =
          (plot.code === 'A3' && r === 1 && c === 2) ||
          (plot.code === 'A2' && r === 2 && c === 3);

        const isDeadPlant = isDeadHealthy || isDeadDiseased;
        let residueStatus: PlantResidueStatus = 'none';
        let residueMassKg = 0;

        if (isDeadHealthy) {
          residueStatus = 'dead_healthy_marked';
          openBolls = 0;
          unopenedBolls = 0;
          damagedBolls = 0;
          driedBolls = 2;
          residueMassKg = 1.8;
        } else if (isDeadDiseased) {
          residueStatus = 'dead_diseased_marked';
          openBolls = 0;
          unopenedBolls = 0;
          damagedBolls = 2;
          driedBolls = 1;
          anomaly = plot.code === 'A3' ? 'bollworm_risk' : 'alternaria_leaf_spot';
          residueMassKg = 1.6;
        }

        const plantId = `${plot.id}-r${r}-c${c}`;
        const bolls = buildBollsForPlant(
          plantId,
          plot.code,
          r,
          c,
          seed,
          openBolls,
          unopenedBolls,
          damagedBolls,
          driedBolls,
          plot.growthStage
        );

        records.push({
          id: plantId,
          plotId: plot.id,
          row: r,
          col: c,
          position: [
            px + ((seed % 7) - 3) * 0.025,
            0.14,
            pz + ((seed % 5) - 2) * 0.03,
          ],
          rotationY: (idx * 0.72) % (Math.PI * 2),
          scaleJitter: 0.92 + (seed % 4) * 0.04,
          stage: plot.growthStage,
          openBolls,
          unopenedBolls,
          damagedBolls,
          driedBolls,
          pickedBolls: 0,
          bolls,
          isDeadPlant,
          residueStatus,
          residueMassKg,
          maturityPct,
          cvConfidencePct: Number((91.5 + (seed % 80) * 0.09).toFixed(1)),
          anomaly,
          lastScannedAt: plot.growthStage === 'boll_open' ? '09:30:12' : null,
        });
      }
    }
  }

  return records;
}
