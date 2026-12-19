import React, { useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { GROWTH_STAGE_META } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { CottonPlot } from '../../types';
import { CottonInstancedField } from './CottonInstancedField';
import { CottonPlant } from './CottonPlant';
import { getSoilTexture } from './proceduralTextures';

interface SinglePlotProps {
  plot: CottonPlot;
}

const SinglePlot: React.FC<SinglePlotProps> = ({ plot }) => {
  const [hovered, setHovered] = useState(false);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectedPlantId = useEnvirobotStore((s) => s.selectedPlantId);
  const selectedBollId = useEnvirobotStore((s) => s.selectedBollId);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const selectPlant = useEnvirobotStore((s) => s.selectPlant);
  const selectBoll = useEnvirobotStore((s) => s.selectBoll);
  const activeLayers = useEnvirobotStore((s) => s.activeLayers);
  const allPlants = useEnvirobotStore((s) => s.plants);
  const robots = useEnvirobotStore((s) => s.robots);
  const harvestSchedule = useEnvirobotStore((s) => s.harvestSchedule);
  const processWalkthrough = useEnvirobotStore((s) => s.processWalkthrough);

  const isHarvestingPlot = harvestSchedule.some(
    (h) => h.plotId === plot.id && h.status === 'in_progress'
  );

  const plotPlants = useMemo(
    () => allPlants.filter((pl) => pl.plotId === plot.id),
    [allPlants, plot.id]
  );

  const targetedPlantIds = useMemo(
    () => new Set(robots.map((r) => r.targetPlantId).filter(Boolean)),
    [robots]
  );

  const isSelected = selectedEntity?.type === 'plot' && selectedEntity.id === plot.id;
  const stageMeta = GROWTH_STAGE_META[plot.growthStage];
  const [width, depth] = plot.size;
  const soilTexture = useMemo(() => getSoilTexture(), []);
  const borderEdgesGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(width + 0.16, 0.06, depth + 0.16);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, [width, depth]);

  // Natural sunlit agricultural soil colors
  const soilColor = useMemo(() => {
    if (activeLayers.moistureHeatmap) {
      if (plot.soil.moisturePct >= 48) return '#0369a1';
      if (plot.soil.moisturePct >= 38) return '#15803d';
      return '#b45309';
    }
    if (plot.soil.soilType === 'Black Vertisol') return '#4b382a';
    if (plot.soil.soilType === 'Alluvial Loam') return '#6b4f35';
    return '#7d5d3f';
  }, [activeLayers.moistureHeatmap, plot.soil.moisturePct, plot.soil.soilType]);

  const isIrrigating =
    plot.irrigationMode === 'active' ||
    (plot.irrigationMode === 'auto' && plot.soil.moisturePct < plot.targetMoisturePct - 2);

  const showDroneOverlay =
    activeLayers.maturityOverlay || activeLayers.vegetationNdvi || activeLayers.stressOverlay;

  return (
    <group
      position={plot.position}
      onClick={(e) => {
        e.stopPropagation();
        selectEntity({ type: 'plot', id: plot.id });
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Raised Agricultural Soil Bed */}
      <mesh position={[0, 0.07, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, 0.14, depth]} />
        <meshStandardMaterial
          color={soilColor}
          map={activeLayers.moistureHeatmap ? null : soilTexture}
          roughness={0.94}
        />
      </mesh>

      {/* Furrowed Soil Ridges */}
      {[-3.1, -1.03, 1.03, 3.1].map((rx, idx) => (
        <mesh key={idx} position={[rx, 0.145, 0]} receiveShadow>
          <boxGeometry args={[0.92, 0.045, depth - 0.8]} />
          <meshStandardMaterial color="#3d2c1e" map={soilTexture} roughness={0.96} />
        </mesh>
      ))}

      {/* Sub-zone Intelligence Overlay Tiles (Maturity / NDVI / Stress) */}
      {showDroneOverlay &&
        plotPlants.map((plant) => {
          let overlayColor = '#16a34a';
          if (activeLayers.stressOverlay) {
            overlayColor =
              plant.anomaly === 'none'
                ? '#15803d'
                : plant.anomaly === 'moisture_stress' || plant.anomaly === 'nitrogen_deficit'
                  ? '#d97706'
                  : '#dc2626';
          } else if (activeLayers.maturityOverlay) {
            overlayColor =
              plant.maturityPct >= 80
                ? '#ffffff'
                : plant.maturityPct >= 55
                  ? '#0284c7'
                  : '#16a34a';
          } else if (activeLayers.vegetationNdvi) {
            overlayColor =
              plot.ndvi >= 0.75 ? '#15803d' : plot.ndvi >= 0.6 ? '#65a30d' : '#d97706';
          }

          return (
            <mesh
              key={`ov-${plant.id}`}
              position={[plant.position[0], 0.168, plant.position[2]]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[1.95, 1.75]} />
              <meshBasicMaterial color={overlayColor} transparent opacity={0.35} />
            </mesh>
          );
        })}

      {/* Drip Irrigation Lateral Lines */}
      {activeLayers.irrigation &&
        [-3.1, -1.03, 1.03, 3.1].map((rx, idx) => (
          <mesh key={`drip-${idx}`} position={[rx + 0.38, 0.162, 0]}>
            <boxGeometry args={[0.045, 0.03, depth - 0.9]} />
            <meshStandardMaterial
              color={isIrrigating ? '#0284c7' : '#475569'}
              roughness={0.45}
            />
          </mesh>
        ))}

      {/* Farm Plot Boundaries (Toggled via plotBoundaries OR selection) */}
      {(isSelected || hovered || activeLayers.plotBoundaries) && (
        <lineSegments position={[0, 0.16, 0]} geometry={borderEdgesGeo}>
          <lineBasicMaterial
            color={isSelected ? '#15803d' : hovered ? '#0284c7' : '#334155'}
          />
        </lineSegments>
      )}

      {/* Instanced Batch Rendering for Background Cotton Plants + Full-Detail Selected/Targeted Plants */}
      <CottonInstancedField
        plot={plot}
        plants={plotPlants.filter(
          (pl) =>
            !pl.isDeadPlant &&
            !(selectedEntity?.type === 'plant' && selectedPlantId === pl.id) &&
            !targetedPlantIds.has(pl.id)
        )}
        onSelectPlant={(plantId) => selectPlant(plantId)}
      />

      {plotPlants
        .filter(
          (pl) =>
            pl.isDeadPlant ||
            (selectedEntity?.type === 'plant' && selectedPlantId === pl.id) ||
            targetedPlantIds.has(pl.id)
        )
        .map((plant) => (
          <CottonPlant
            key={plant.id}
            plant={plant}
            isSelected={selectedEntity?.type === 'plant' && selectedPlantId === plant.id}
            isTargetedByRobot={targetedPlantIds.has(plant.id)}
            highlightTargetBoll={
              (processWalkthrough.stageIndex === 2 || processWalkthrough.stageIndex === 3) &&
              targetedPlantIds.has(plant.id)
            }
            selectedBollId={selectedPlantId === plant.id ? selectedBollId : null}
            showStressPin={activeLayers.stressOverlay || plot.status !== 'optimal'}
            onSelect={() => selectPlant(plant.id)}
            onSelectBoll={(bollId) => {
              selectPlant(plant.id);
              selectBoll(bollId);
            }}
          />
        ))}

      {/* Floating Daytime Telemetry Label */}
      {activeLayers.hudMarkers && (
        <Html position={[0, 2.25, 0]} center zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              selectEntity({ type: 'plot', id: plot.id });
            }}
            className={`group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium shadow-md transition-all whitespace-nowrap ${
              isSelected
                ? 'border-emerald-700 bg-emerald-700 text-white'
                : 'border-slate-200 bg-white/95 text-slate-800 hover:border-emerald-600'
            }`}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: stageMeta.color }} />
            <span className="font-mono font-semibold">Plot {plot.code}</span>
            <span className={isSelected ? 'text-emerald-200' : 'text-slate-400'}>·</span>
            <span>{stageMeta.shortLabel}</span>
            <span
              className={`font-mono font-semibold ${
                isSelected ? 'text-sky-100' : 'text-sky-700'
              }`}
            >
              {plot.soil.moisturePct}%
            </span>
            {isHarvestingPlot && (
              <span
                className={`rounded px-1 font-mono text-[9px] font-semibold ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                PICKING
              </span>
            )}
          </button>
        </Html>
      )}
    </group>
  );
};

export const CottonPlots: React.FC = () => {
  const plots = useEnvirobotStore((s) => s.plots);
  return (
    <group name="cotton-plots">
      {plots.map((plot) => (
        <SinglePlot key={plot.id} plot={plot} />
      ))}
    </group>
  );
};
