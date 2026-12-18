import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CottonPlantRecord } from '../../types';

interface CottonPlantProps {
  plant: CottonPlantRecord;
  isSelected: boolean;
  isTargetedByRobot: boolean;
  highlightTargetBoll?: boolean;
  showStressPin: boolean;
  onSelect: () => void;
}

// Shared GPU geometries & materials for crisp performance across 144+ plants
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

const LEAF_GEO = new THREE.ConeGeometry(0.14, 0.24, 5);
const LINT_PUFF_GEO = new THREE.DodecahedronGeometry(0.068, 1);
const CARPEL_GEO = new THREE.ConeGeometry(0.075, 0.08, 4);
const UNOPENED_GEO = new THREE.SphereGeometry(0.066, 8, 7);

const OPEN_BOLL_SLOTS: [number, number, number][] = [
  [0.19, 0.92, 0.1],
  [-0.2, 0.86, -0.09],
  [0.05, 1.02, -0.15],
  [-0.1, 0.8, 0.21],
  [0.22, 0.72, -0.13],
];

const UNOPENED_BOLL_SLOTS: [number, number, number][] = [
  [-0.19, 0.68, 0.12],
  [0.12, 0.75, 0.19],
  [0.0, 0.78, -0.2],
  [0.21, 0.6, 0.0],
];

const BRANCH_CONFIG: { pos: [number, number, number]; rot: [number, number, number]; len: number }[] = [
  { pos: [0.13, 0.48, 0.06], rot: [0.2, 0.3, -0.78], len: 0.34 },
  { pos: [-0.14, 0.56, -0.05], rot: [-0.2, 0.4, 0.8], len: 0.34 },
  { pos: [0.06, 0.68, -0.13], rot: [-0.75, 0.2, -0.2], len: 0.3 },
  { pos: [-0.07, 0.74, 0.12], rot: [0.72, -0.2, 0.2], len: 0.28 },
];

const OpenCottonBoll: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {/* Dried 4-point brown bract/carpel cup */}
    <mesh position={[0, -0.045, 0]} geometry={CARPEL_GEO} material={BOLL_CARPEL_MAT} />
    {/* 4-locule fluffy white cotton lint cluster */}
    <mesh position={[0.032, 0.02, 0.02]} geometry={LINT_PUFF_GEO} material={COTTON_LINT_MAT} castShadow />
    <mesh position={[-0.032, 0.018, -0.02]} geometry={LINT_PUFF_GEO} material={COTTON_LINT_WARM_MAT} castShadow />
    <mesh position={[0.01, 0.025, -0.034]} geometry={LINT_PUFF_GEO} material={COTTON_LINT_MAT} castShadow />
    <mesh position={[-0.015, 0.042, 0.024]} geometry={LINT_PUFF_GEO} material={COTTON_LINT_WARM_MAT} />
  </group>
);

const CottonFlower: React.FC<{ position: [number, number, number]; pink?: boolean }> = ({
  position,
  pink = false,
}) => (
  <group position={position}>
    {[0, 1.25, 2.5, 3.75, 5.0].map((ang, i) => (
      <mesh
        key={i}
        position={[Math.cos(ang) * 0.045, 0, Math.sin(ang) * 0.045]}
        rotation={[0.5, -ang, 0]}
        material={pink ? FLOWER_PINK_MAT : FLOWER_CREAM_MAT}
        castShadow
      >
        <sphereGeometry args={[0.04, 6, 5]} />
      </mesh>
    ))}
    <mesh position={[0, 0.015, 0]} material={FLOWER_CENTER_MAT}>
      <sphereGeometry args={[0.025, 6, 6]} />
    </mesh>
  </group>
);

export const CottonPlant: React.FC<CottonPlantProps> = React.memo(
  ({
    plant,
    isSelected,
    isTargetedByRobot,
    highlightTargetBoll = false,
    showStressPin,
    onSelect,
  }) => {
    const {
      stage,
      position,
      rotationY,
      scaleJitter,
      openBolls,
      unopenedBolls,
      damagedBolls,
      driedBolls,
      isDeadPlant,
      residueStatus,
      anomaly,
    } = plant;
    const swayRef = useRef<THREE.Group | null>(null);

    const windPhase = useMemo(
      () => position[0] * 0.45 + position[2] * 0.32 + rotationY,
      [position, rotationY]
    );

    useFrame((state) => {
      if (!swayRef.current) return;
      const t = state.clock.elapsedTime * 1.45 + windPhase;
      const amp = stage === 'seedling' ? 0.035 : 0.022;
      swayRef.current.rotation.z = Math.sin(t) * amp;
      swayRef.current.rotation.x = Math.cos(t * 0.8) * (amp * 0.65);
    });

    const handleClick = (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelect();
    };

    const selectionRing = (isSelected || isTargetedByRobot) && (
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.3, 0.4, 18]} />
        <meshBasicMaterial color={isSelected ? '#15803d' : '#0284c7'} />
      </mesh>
    );

    const anomalyBeacon = showStressPin && anomaly !== 'none' && (
      <mesh position={[0, 1.32, 0]}>
        <octahedronGeometry args={[0.085, 0]} />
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

    // Cleared dead plant stub after shredding/disposal
    if (
      isDeadPlant &&
      (residueStatus === 'shredded_composted' || residueStatus === 'segregated_disposed')
    ) {
      return (
        <group position={position} rotation={[0, rotationY, 0]} onClick={handleClick}>
          {selectionRing}
          <mesh position={[0, 0.04, 0]} material={STEM_MAT_WOODY}>
            <cylinderGeometry args={[0.025, 0.035, 0.08, 6]} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.2, 0.25, 14]} />
            <meshBasicMaterial
              color={residueStatus === 'shredded_composted' ? '#15803d' : '#64748b'}
            />
          </mesh>
        </group>
      );
    }

    // Dead or exhausted cotton plant marked on the 3D farm
    if (isDeadPlant) {
      const isDiseased = residueStatus === 'dead_diseased_marked';
      return (
        <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter} onClick={handleClick}>
          <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.26, 0.35, 16]} />
            <meshBasicMaterial color={isDiseased ? '#dc2626' : '#d97706'} />
          </mesh>
          <mesh position={[0, 0.4, 0]} rotation={[0.08, 0, 0.06]} material={STEM_MAT_WOODY} castShadow>
            <cylinderGeometry args={[0.022, 0.048, 0.8, 6]} />
          </mesh>
          {BRANCH_CONFIG.slice(0, 3).map((br, idx) => (
            <group key={idx}>
              <mesh position={br.pos} rotation={br.rot} material={STEM_MAT_WOODY}>
                <cylinderGeometry args={[0.01, 0.018, br.len, 5]} />
              </mesh>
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
          <group ref={swayRef}>
            <mesh position={[0, 0.14, 0]} material={STEM_MAT_GREEN} castShadow>
              <cylinderGeometry args={[0.018, 0.028, 0.28, 6]} />
            </mesh>
            <mesh position={[0.08, 0.25, 0]} rotation={[0, 0, -1.1]} scale={[1, 0.4, 0.7]} geometry={LEAF_GEO} material={LEAF_MAT_YOUNG} castShadow />
            <mesh position={[-0.08, 0.25, 0]} rotation={[0, 0, 1.1]} scale={[1, 0.4, 0.7]} geometry={LEAF_GEO} material={LEAF_MAT_YOUNG} castShadow />
            <mesh position={[0, 0.28, 0.06]} rotation={[0.9, 0, 0]} scale={[0.8, 0.35, 0.6]} geometry={LEAF_GEO} material={LEAF_MAT_LUSH} />
          </group>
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
        <group ref={swayRef}>
          {/* Main Tapered Woody Stem */}
          <mesh position={[0, stemHeight / 2, 0]} material={stage === 'vegetative' ? STEM_MAT_GREEN : STEM_MAT_WOODY} castShadow>
            <cylinderGeometry args={[0.026, 0.056, stemHeight, 7]} />
          </mesh>

          {/* Lateral Fruiting Branches & Lobed Cotton Leaves */}
          {BRANCH_CONFIG.slice(0, branchCount).map((br, bIdx) => (
            <group key={bIdx}>
              <mesh position={br.pos} rotation={br.rot} material={STEM_MAT_WOODY} castShadow>
                <cylinderGeometry args={[0.012, 0.02, br.len, 5]} />
              </mesh>
              <mesh
                position={[br.pos[0] * 1.65, br.pos[1] + 0.06, br.pos[2] * 1.65]}
                rotation={[br.rot[0] * 0.6, bIdx * 1.2, br.rot[2] * 0.7]}
                scale={[1.1, 0.22, 1.0]}
                geometry={LEAF_GEO}
                material={leafMat}
                castShadow
              />
            </group>
          ))}

          {/* Upper Crown Leaves */}
          <mesh position={[0.14, stemHeight * 0.88, -0.1]} rotation={[-0.4, 0.5, -0.6]} scale={[1.05, 0.2, 0.95]} geometry={LEAF_GEO} material={leafMat} castShadow />
          <mesh position={[-0.14, stemHeight * 0.9, 0.1]} rotation={[0.4, -0.5, 0.6]} scale={[1.05, 0.2, 0.95]} geometry={LEAF_GEO} material={leafMat} castShadow />
          <mesh position={[0, stemHeight * 0.72, 0]} material={leafMat} castShadow>
            <dodecahedronGeometry args={[stage === 'vegetative' ? 0.2 : 0.25, 0]} />
          </mesh>

          {/* Squaring Floral Bracts */}
          {stage === 'squaring' &&
            UNOPENED_BOLL_SLOTS.slice(0, unopenedBolls).map(([bx, by, bz], idx) => (
              <mesh key={idx} position={[bx, by, bz]} material={SQUARE_BUD_MAT} castShadow>
                <coneGeometry args={[0.055, 0.12, 5]} />
              </mesh>
            ))}

          {/* Flowering Blossoms & Developing Green Bolls */}
          {stage === 'flowering' && (
            <>
              <CottonFlower position={[0.19, 0.88, 0.09]} />
              <CottonFlower position={[-0.16, 0.83, -0.11]} pink />
              <CottonFlower position={[0.04, 0.96, -0.14]} />
              {UNOPENED_BOLL_SLOTS.slice(0, unopenedBolls).map(([bx, by, bz], idx) => (
                <mesh
                  key={idx}
                  position={[bx, by, bz]}
                  scale={[1, 1.25, 1]}
                  geometry={UNOPENED_GEO}
                  material={UNOPENED_BOLL_MAT}
                  castShadow
                />
              ))}
            </>
          )}

          {/* Harvest-Ready Open White Cotton Bolls + Retained Immature Bolls */}
          {stage === 'boll_open' && (
            <>
              {OPEN_BOLL_SLOTS.slice(0, openBolls).map(([bx, by, bz], idx) => (
                <group key={`open-${idx}`}>
                  <OpenCottonBoll position={[bx, by, bz]} />
                  {highlightTargetBoll && idx === 0 && (
                    <mesh position={[bx, by, bz]}>
                      <sphereGeometry args={[0.16, 12, 10]} />
                      <meshBasicMaterial color="#0ea5e9" wireframe transparent opacity={0.85} />
                    </mesh>
                  )}
                </group>
              ))}
              {UNOPENED_BOLL_SLOTS.slice(0, unopenedBolls).map(([bx, by, bz], idx) => (
                <mesh
                  key={`unopen-${idx}`}
                  position={[bx, by, bz]}
                  scale={[1, 1.25, 1]}
                  geometry={UNOPENED_GEO}
                  material={UNOPENED_BOLL_MAT}
                  castShadow
                />
              ))}
              {damagedBolls > 0 && (
                <mesh
                  position={[-0.16, 0.58, -0.14]}
                  geometry={UNOPENED_GEO}
                  material={DAMAGED_BOLL_MAT}
                  castShadow
                />
              )}
              {driedBolls > 0 && (
                <mesh
                  position={[0.15, 0.52, 0.14]}
                  geometry={CARPEL_GEO}
                  material={DRIED_BOLL_MAT}
                  castShadow
                />
              )}
            </>
          )}
        </group>
      </group>
    );
  }
);

CottonPlant.displayName = 'CottonPlant';
