import React from 'react';
import * as THREE from 'three';
import { CottonBollRecord, CottonPlantRecord } from '../../types';

interface CottonPlantProps {
  plant: CottonPlantRecord;
  isSelected: boolean;
  isTargetedByRobot: boolean;
  highlightTargetBoll?: boolean;
  selectedBollId?: string | null;
  showStressPin: boolean;
  onSelect: () => void;
  onSelectBoll?: (bollId: string) => void;
}

// Shared GPU geometries & materials across all 144 plants (zero per-plant buffer allocation)
const STEM_MAT_GREEN = new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: 0.82 });
const STEM_MAT_WOODY = new THREE.MeshStandardMaterial({ color: '#6b4c35', roughness: 0.88 });
const LEAF_MAT_YOUNG = new THREE.MeshStandardMaterial({
  color: '#65a30d',
  roughness: 0.68,
  side: THREE.DoubleSide,
});
const LEAF_MAT_LUSH = new THREE.MeshStandardMaterial({
  color: '#2e7d32',
  roughness: 0.72,
  side: THREE.DoubleSide,
});
const LEAF_MAT_MATURE = new THREE.MeshStandardMaterial({
  color: '#4a7023',
  roughness: 0.76,
  side: THREE.DoubleSide,
});
const BOLL_CARPEL_MAT = new THREE.MeshStandardMaterial({ color: '#5d4037', roughness: 0.9 });
const COTTON_LINT_MAT = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62 });
const COTTON_LINT_WARM_MAT = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.65 });
const UNOPENED_BOLL_MAT = new THREE.MeshStandardMaterial({ color: '#7cb342', roughness: 0.68 });
const PARTIAL_HUSK_MAT = new THREE.MeshStandardMaterial({ color: '#65a30d', roughness: 0.75 });
const SQUARE_BUD_MAT = new THREE.MeshStandardMaterial({ color: '#9ccc65', roughness: 0.64 });
const FLOWER_CREAM_MAT = new THREE.MeshStandardMaterial({ color: '#fffbeb', roughness: 0.5 });
const FLOWER_PINK_MAT = new THREE.MeshStandardMaterial({ color: '#fbcfe8', roughness: 0.52 });
const FLOWER_CENTER_MAT = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.5 });
const DAMAGED_BOLL_MAT = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.92 });
const DRIED_BOLL_MAT = new THREE.MeshStandardMaterial({ color: '#a16207', roughness: 0.95 });
const DEAD_LEAF_MAT = new THREE.MeshStandardMaterial({
  color: '#6b4c2e',
  roughness: 0.95,
  side: THREE.DoubleSide,
});
const RING_SEL_MAT = new THREE.MeshBasicMaterial({ color: '#15803d' });
const RING_TGT_MAT = new THREE.MeshBasicMaterial({ color: '#0284c7' });
const RING_DEAD_WARN_MAT = new THREE.MeshBasicMaterial({ color: '#d97706' });
const RING_DEAD_ERR_MAT = new THREE.MeshBasicMaterial({ color: '#dc2626' });
const BOLL_WIRE_SEL_MAT = new THREE.MeshBasicMaterial({
  color: '#0ea5e9',
  wireframe: true,
  transparent: true,
  opacity: 0.88,
});

const LEAF_GEO = new THREE.ConeGeometry(0.14, 0.24, 5);
const LINT_PUFF_GEO = new THREE.DodecahedronGeometry(0.068, 1);
const SMALL_LINT_PUFF_GEO = new THREE.DodecahedronGeometry(0.048, 0);
const CARPEL_GEO = new THREE.ConeGeometry(0.075, 0.08, 4);
const UNOPENED_GEO = new THREE.SphereGeometry(0.066, 8, 7);
const SEEDLING_STEM_GEO = new THREE.CylinderGeometry(0.018, 0.028, 0.28, 6);
const MAIN_STEM_GEO = new THREE.CylinderGeometry(0.026, 0.056, 1, 7);
const DEAD_STUB_GEO = new THREE.CylinderGeometry(0.025, 0.035, 0.08, 6);
const DEAD_STEM_GEO = new THREE.CylinderGeometry(0.022, 0.048, 0.8, 6);
const BRANCH_GEO = new THREE.CylinderGeometry(0.012, 0.02, 0.32, 5);
const CANOPY_CORE_GEO = new THREE.DodecahedronGeometry(0.24, 0);
const FLOWER_PETAL_GEO = new THREE.SphereGeometry(0.04, 6, 5);
const FLOWER_CENTER_GEO = new THREE.SphereGeometry(0.025, 6, 6);
const BUD_GEO = new THREE.ConeGeometry(0.055, 0.12, 5);
const BEACON_GEO = new THREE.OctahedronGeometry(0.085, 0);
const SEL_RING_GEO = new THREE.RingGeometry(0.3, 0.4, 18);
const SMALL_RING_GEO = new THREE.RingGeometry(0.2, 0.25, 14);
const BOLL_WIRE_GEO = new THREE.SphereGeometry(0.15, 10, 8);

const FLOWER_ANGLES = [0, 1.25, 2.5, 3.75, 5.0];

const BRANCH_CONFIG: { pos: [number, number, number]; rot: [number, number, number] }[] = [
  { pos: [0.13, 0.48, 0.06], rot: [0.2, 0.3, -0.78] },
  { pos: [-0.14, 0.56, -0.05], rot: [-0.2, 0.4, 0.8] },
  { pos: [0.06, 0.68, -0.13], rot: [-0.75, 0.2, -0.2] },
  { pos: [-0.07, 0.74, 0.12], rot: [0.72, -0.2, 0.2] },
];

const IndividualBollMesh: React.FC<{
  boll: CottonBollRecord;
  isHighlighted: boolean;
  onSelectBoll?: (bollId: string) => void;
}> = ({ boll, isHighlighted, onSelectBoll }) => {
  const handleBollClick = (e: { stopPropagation: () => void }) => {
    if (onSelectBoll) {
      e.stopPropagation();
      onSelectBoll(boll.id);
    }
  };

  return (
    <group position={boll.localPosition} onClick={handleBollClick}>
      {boll.category === 'mature_open' && (
        <>
          <mesh position={[0, -0.045, 0]} geometry={CARPEL_GEO} material={BOLL_CARPEL_MAT} />
          <mesh position={[0.032, 0.02, 0.02]} geometry={LINT_PUFF_GEO} material={COTTON_LINT_MAT} />
          <mesh position={[-0.032, 0.018, -0.02]} geometry={LINT_PUFF_GEO} material={COTTON_LINT_WARM_MAT} />
          <mesh position={[0.01, 0.025, -0.034]} geometry={LINT_PUFF_GEO} material={COTTON_LINT_MAT} />
          <mesh position={[-0.015, 0.042, 0.024]} geometry={LINT_PUFF_GEO} material={COTTON_LINT_WARM_MAT} />
        </>
      )}

      {boll.category === 'partially_opened' && (
        <>
          <mesh position={[0, -0.02, 0]} geometry={UNOPENED_GEO} material={PARTIAL_HUSK_MAT} scale={[0.92, 0.88, 0.92]} />
          <mesh position={[0.015, 0.04, 0.01]} geometry={SMALL_LINT_PUFF_GEO} material={COTTON_LINT_MAT} />
          <mesh position={[-0.018, 0.035, -0.01]} geometry={SMALL_LINT_PUFF_GEO} material={COTTON_LINT_WARM_MAT} />
        </>
      )}

      {boll.category === 'immature_unopened' && (
        <mesh scale={[1, 1.25, 1]} geometry={UNOPENED_GEO} material={UNOPENED_BOLL_MAT} />
      )}

      {boll.category === 'damaged_rotten' && (
        <mesh geometry={UNOPENED_GEO} material={DAMAGED_BOLL_MAT} />
      )}

      {boll.category === 'empty_harvested' && (
        <mesh geometry={CARPEL_GEO} material={DRIED_BOLL_MAT} rotation={[Math.PI, 0, 0]} />
      )}

      {isHighlighted && (
        <mesh geometry={BOLL_WIRE_GEO} material={BOLL_WIRE_SEL_MAT} />
      )}
    </group>
  );
};

const CottonFlower: React.FC<{ position: [number, number, number]; pink?: boolean }> = ({
  position,
  pink = false,
}) => (
  <group position={position}>
    {FLOWER_ANGLES.map((ang, i) => (
      <mesh
        key={i}
        position={[Math.cos(ang) * 0.045, 0, Math.sin(ang) * 0.045]}
        rotation={[0.5, -ang, 0]}
        geometry={FLOWER_PETAL_GEO}
        material={pink ? FLOWER_PINK_MAT : FLOWER_CREAM_MAT}
      />
    ))}
    <mesh position={[0, 0.015, 0]} geometry={FLOWER_CENTER_GEO} material={FLOWER_CENTER_MAT} />
  </group>
);

export const CottonPlant: React.FC<CottonPlantProps> = React.memo(
  ({
    plant,
    isSelected,
    isTargetedByRobot,
    highlightTargetBoll = false,
    selectedBollId = null,
    showStressPin,
    onSelect,
    onSelectBoll,
  }) => {
    const {
      stage,
      position,
      rotationY,
      scaleJitter,
      bolls,
      unopenedBolls,
      damagedBolls,
      driedBolls,
      isDeadPlant,
      residueStatus,
      anomaly,
    } = plant;

    const handleClick = (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelect();
    };

    const selectionRing = (isSelected || isTargetedByRobot) && (
      <mesh
        position={[0, 0.03, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        geometry={SEL_RING_GEO}
        material={isSelected ? RING_SEL_MAT : RING_TGT_MAT}
      />
    );

    const anomalyBeacon = showStressPin && anomaly !== 'none' && (
      <mesh position={[0, 1.32, 0]} geometry={BEACON_GEO}>
        <meshStandardMaterial
          color={anomaly === 'moisture_stress' || anomaly === 'nitrogen_deficit' ? '#d97706' : '#dc2626'}
          roughness={0.4}
        />
      </mesh>
    );

    const leafMat =
      stage === 'seedling' || stage === 'vegetative'
        ? LEAF_MAT_YOUNG
        : stage === 'boll_open'
          ? LEAF_MAT_MATURE
          : LEAF_MAT_LUSH;

    if (
      isDeadPlant &&
      (residueStatus === 'shredded_composted' || residueStatus === 'segregated_disposed')
    ) {
      return (
        <group position={position} rotation={[0, rotationY, 0]} onClick={handleClick}>
          {selectionRing}
          <mesh position={[0, 0.04, 0]} geometry={DEAD_STUB_GEO} material={STEM_MAT_WOODY} />
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={SMALL_RING_GEO}>
            <meshBasicMaterial
              color={residueStatus === 'shredded_composted' ? '#15803d' : '#64748b'}
            />
          </mesh>
        </group>
      );
    }

    if (isDeadPlant) {
      const isDiseased = residueStatus === 'dead_diseased_marked';
      return (
        <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter} onClick={handleClick}>
          <mesh
            position={[0, 0.03, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            geometry={SEL_RING_GEO}
            material={isDiseased ? RING_DEAD_ERR_MAT : RING_DEAD_WARN_MAT}
          />
          <mesh
            position={[0, 0.4, 0]}
            rotation={[0.08, 0, 0.06]}
            geometry={DEAD_STEM_GEO}
            material={STEM_MAT_WOODY}
          />
          {BRANCH_CONFIG.slice(0, 3).map((br, idx) => (
            <group key={idx}>
              <mesh position={br.pos} rotation={br.rot} geometry={BRANCH_GEO} material={STEM_MAT_WOODY} />
              <mesh
                position={[br.pos[0] * 1.5, br.pos[1] - 0.04, br.pos[2] * 1.5]}
                rotation={[0.9, idx * 1.1, 0.5]}
                scale={[0.85, 0.2, 0.85]}
                geometry={LEAF_GEO}
                material={DEAD_LEAF_MAT}
              />
            </group>
          ))}
          {damagedBolls > 0 && (
            <mesh position={[0.14, 0.65, 0.08]} geometry={UNOPENED_GEO} material={DAMAGED_BOLL_MAT} />
          )}
          {driedBolls > 0 && (
            <mesh position={[-0.14, 0.62, -0.06]} geometry={CARPEL_GEO} material={DRIED_BOLL_MAT} />
          )}
        </group>
      );
    }

    if (stage === 'seedling') {
      return (
        <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter} onClick={handleClick}>
          {selectionRing}
          {anomalyBeacon}
          <mesh position={[0, 0.14, 0]} geometry={SEEDLING_STEM_GEO} material={STEM_MAT_GREEN} />
          <mesh position={[0.08, 0.25, 0]} rotation={[0, 0, -1.1]} scale={[1, 0.4, 0.7]} geometry={LEAF_GEO} material={LEAF_MAT_YOUNG} />
          <mesh position={[-0.08, 0.25, 0]} rotation={[0, 0, 1.1]} scale={[1, 0.4, 0.7]} geometry={LEAF_GEO} material={LEAF_MAT_YOUNG} />
          <mesh position={[0, 0.28, 0.06]} rotation={[0.9, 0, 0]} scale={[0.8, 0.35, 0.6]} geometry={LEAF_GEO} material={LEAF_MAT_LUSH} />
        </group>
      );
    }

    const stemHeight =
      stage === 'vegetative' ? 0.56 : stage === 'squaring' ? 0.78 : stage === 'flowering' ? 0.92 : 0.98;
    const branchCount = stage === 'vegetative' ? 2 : 4;

    return (
      <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter} onClick={handleClick}>
        {selectionRing}
        {anomalyBeacon}
        <mesh
          position={[0, stemHeight / 2, 0]}
          scale={[1, stemHeight, 1]}
          geometry={MAIN_STEM_GEO}
          material={stage === 'vegetative' ? STEM_MAT_GREEN : STEM_MAT_WOODY}
        />

        {BRANCH_CONFIG.slice(0, branchCount).map((br, bIdx) => (
          <group key={bIdx}>
            <mesh position={br.pos} rotation={br.rot} geometry={BRANCH_GEO} material={STEM_MAT_WOODY} />
            <mesh
              position={[br.pos[0] * 1.65, br.pos[1] + 0.06, br.pos[2] * 1.65]}
              rotation={[br.rot[0] * 0.6, bIdx * 1.2, br.rot[2] * 0.7]}
              scale={[1.1, 0.22, 1.0]}
              geometry={LEAF_GEO}
              material={leafMat}
            />
          </group>
        ))}

        <mesh position={[0.14, stemHeight * 0.88, -0.1]} rotation={[-0.4, 0.5, -0.6]} scale={[1.05, 0.2, 0.95]} geometry={LEAF_GEO} material={leafMat} />
        <mesh position={[-0.14, stemHeight * 0.9, 0.1]} rotation={[0.4, -0.5, 0.6]} scale={[1.05, 0.2, 0.95]} geometry={LEAF_GEO} material={leafMat} />
        <mesh
          position={[0, stemHeight * 0.72, 0]}
          scale={stage === 'vegetative' ? 0.82 : 1.02}
          geometry={CANOPY_CORE_GEO}
          material={leafMat}
        />

        {stage === 'squaring' &&
          bolls.slice(0, Math.max(unopenedBolls, bolls.length)).map((boll) => (
            <mesh key={boll.id} position={boll.localPosition} geometry={BUD_GEO} material={SQUARE_BUD_MAT} />
          ))}

        {stage === 'flowering' && (
          <>
            <CottonFlower position={[0.19, 0.88, 0.09]} />
            <CottonFlower position={[-0.16, 0.83, -0.11]} pink />
            <CottonFlower position={[0.04, 0.96, -0.14]} />
            {bolls.map((boll) => (
              <IndividualBollMesh
                key={boll.id}
                boll={boll}
                isHighlighted={selectedBollId === boll.id}
                onSelectBoll={onSelectBoll}
              />
            ))}
          </>
        )}

        {stage === 'boll_open' &&
          bolls.map((boll, idx) => (
            <IndividualBollMesh
              key={boll.id}
              boll={boll}
              isHighlighted={
                selectedBollId === boll.id || (highlightTargetBoll && idx === 0 && boll.eligible)
              }
              onSelectBoll={onSelectBoll}
            />
          ))}
      </group>
    );
  },
  (prev, next) =>
    prev.plant.openBolls === next.plant.openBolls &&
    prev.plant.unopenedBolls === next.plant.unopenedBolls &&
    prev.plant.damagedBolls === next.plant.damagedBolls &&
    prev.plant.driedBolls === next.plant.driedBolls &&
    prev.plant.pickedBolls === next.plant.pickedBolls &&
    prev.plant.residueStatus === next.plant.residueStatus &&
    prev.isSelected === next.isSelected &&
    prev.isTargetedByRobot === next.isTargetedByRobot &&
    prev.highlightTargetBoll === next.highlightTargetBoll &&
    prev.selectedBollId === next.selectedBollId &&
    prev.showStressPin === next.showStressPin
);

CottonPlant.displayName = 'CottonPlant';
