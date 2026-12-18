import { CottonPlot, CottonPlantRecord, PlantAnomalyType } from '../types';

/**
 * Generates deterministic 4x6 plant-level records inside each cotton plot
 * so 3D plant meshes, CV detections, and selective picking share one source of truth.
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
          maturityPct = 66 + (seed % 14);
        } else {
          // boll_open: mix of mature open bolls + immature bolls left for revisit!
          openBolls = 3 + (seed % 3);
          unopenedBolls = 1 + (seed % 2);
          maturityPct = 84 + (seed % 14);
        }

        let anomaly: PlantAnomalyType = 'none';
        if (plot.code === 'A3' && (seed % 5 === 0)) {
          anomaly = seed % 2 === 0 ? 'moisture_stress' : 'bollworm_risk';
        } else if (plot.code === 'A2' && seed % 9 === 0) {
          anomaly = 'alternaria_leaf_spot';
        } else if (plot.code === 'B1' && seed % 11 === 0) {
          anomaly = 'nitrogen_deficit';
        }

        records.push({
          id: `${plot.id}-r${r}-c${c}`,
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
          pickedBolls: 0,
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
