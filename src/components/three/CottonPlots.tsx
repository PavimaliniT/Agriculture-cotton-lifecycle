import React, { useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { GROWTH_STAGE_META } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { CottonPlot } from '../../types';
import { CottonPlant } from './CottonPlant';

interface SinglePlotProps {
  plot: CottonPlot;
}

const SinglePlot: React.FC<SinglePlotProps> = ({ plot }) => {
  const [hovered, setHovered] = useState(false);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectedPlantId = useEnvirobotStore((s) => s.selectedPlantId);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const selectPlant = useEnvirobotStore((s) => s.selectPlant);
  const activeLayers = useEnvirobotStore((s) => s.activeLayers);
  const allPlants = useEnvirobotStore((s) => s.plants);
  const robots = useEnvirobotStore((s) => s.robots);
  const harvestSchedule = useEnvirobotStore((s) => s.harvestSchedule);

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

  const soilColor = useMemo(() => {
    if (activeLayers.moistureHeatmap) {
      if (plot.soil.moisturePct >= 48) return '#0e7490';
      if (plot.soil.moisturePct >= 38) return '#047857';
      return '#b45309';
    }
    if (plot.soil.soilType === 'Black Vertisol') return '#29221d';
    if (plot.soil.soilType === 'Alluvial Loam') return '#3b2e23';
    return '#4b3a29';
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
      {/* Raised Soil Bed */}
      <mesh position={[0, 0.07, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, 0.14, depth]} />
        <meshStandardMaterial color={soilColor} roughness={0.95} />
      </mesh>

      {/* Furrowed Soil Ridges */}
      {[-3.1, -1.03, 1.03, 3.1].map((rx, idx) => (
        <mesh key={idx} position={[rx, 0.145, 0]} receiveShadow>
          <boxGeometry args={[0.9, 0.04, depth - 0.8]} />
          <meshStandardMaterial color="#1f1916" roughness={0.98} />
        </mesh>
      ))}

      {/* Sub-zone Drone/CV Intelligence Overlay Tiles (Maturity / NDVI / Stress) */}
      {showDroneOverlay &&
        plotPlants.map((plant) => {
          let overlayColor = '#10b981';
          if (activeLayers.stressOverlay) {
            overlayColor =
              plant.anomaly === 'none'
                ? '#064e3b'
                : plant.anomaly === 'moisture_stress' || plant.anomaly === 'nitrogen_deficit'
                  ? '#f59e0b'
                  : '#f43f5e';
          } else if (activeLayers.maturityOverlay) {
            overlayColor =
              plant.maturityPct >= 80
                ? '#f8fafc'
                : plant.maturityPct >= 55
                  ? '#06b6d4'
                  : '#22c55e';
          } else if (activeLayers.vegetationNdvi) {
            overlayColor =
              plot.ndvi >= 0.75 ? '#10b981' : plot.ndvi >= 0.6 ? '#84cc16' : '#f59e0b';
          }

          return (
            <mesh
              key={`ov-${plant.id}`}
              position={[plant.position[0], 0.168, plant.position[2]]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[1.95, 1.75]} />
              <meshBasicMaterial color={overlayColor} transparent opacity={0.34} />
            </mesh>
          );
        })}

      {/* Drip Irrigation Lateral Lines */}
      {activeLayers.irrigation &&
        [-3.1, -1.03, 1.03, 3.1].map((rx, idx) => (
          <mesh key={`drip-${idx}`} position={[rx + 0.38, 0.16, 0]}>
            <boxGeometry args={[0.04, 0.03, depth - 0.9]} />
            <meshStandardMaterial
              color={isIrrigating ? '#38bdf8' : '#1e3a5f'}
              emissive={isIrrigating ? '#0ea5e9' : '#000000'}
              emissiveIntensity={isIrrigating ? 0.85 : 0}
            />
          </mesh>
        ))}

      {/* Selection / Stage Perimeter Indicator */}
      {(isSelected || hovered || activeLayers.growthStages) && (
        <mesh position={[0, 0.155, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(width, depth) * 0.52, Math.max(width, depth) * 0.54, 4]} />
          <meshBasicMaterial
            color={isSelected ? '#34d399' : hovered ? '#38bdf8' : stageMeta.color}
            transparent
            opacity={isSelected ? 0.95 : hovered ? 0.7 : 0.25}
          />
        </mesh>
      )}

      {/* Selection Corner Brackets */}
      {(isSelected || hovered) && (
        <lineSegments position={[0, 0.18, 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(width + 0.25, 0.08, depth + 0.25)]} />
          <lineBasicMaterial color={isSelected ? '#10b981' : '#38bdf8'} />
        </lineSegments>
      )}

      {/* Synchronized Plant-Level 3D Cotton Plants */}
      {plotPlants.map((plant) => (
        <CottonPlant
          key={plant.id}
          plant={plant}
          isSelected={selectedEntity?.type === 'plant' && selectedPlantId === plant.id}
          isTargetedByRobot={targetedPlantIds.has(plant.id)}
          showStressPin={activeLayers.stressOverlay || plot.status !== 'optimal'}
          onSelect={() => selectPlant(plant.id)}
        />
      ))}

      {/* Floating 3D Telemetry Marker */}
      {activeLayers.hudMarkers && (
        <Html position={[0, 2.2, 0]} center distanceFactor={26} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              selectEntity({ type: 'plot', id: plot.id });
            }}
            className={`group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium backdrop-blur-md transition-all whitespace-nowrap ${
              isSelected
                ? 'border-emerald-400 bg-emerald-950/90 text-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.5)]'
                : 'border-slate-700/80 bg-slate-950/80 text-slate-200 hover:border-cyan-400/70'
            }`}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: stageMeta.color }} />
            <span className="font-mono font-semibold">{plot.code}</span>
            <span className="text-slate-400">·</span>
            <span>{stageMeta.shortLabel}</span>
            <span className="font-mono text-cyan-300">{plot.soil.moisturePct}%</span>
            {isHarvestingPlot && (
              <span className="rounded bg-emerald-500/30 px-1 font-mono text-[9px] text-emerald-200">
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
