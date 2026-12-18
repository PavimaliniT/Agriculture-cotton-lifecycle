import React from 'react';
import { CottonPlantRecord } from '../../types';

interface CottonPlantProps {
  plant: CottonPlantRecord;
  isSelected: boolean;
  isTargetedByRobot: boolean;
  showStressPin: boolean;
  onSelect: () => void;
}

const OPEN_BOLL_SLOTS: [number, number, number][] = [
  [0.16, 0.86, 0.09],
  [-0.17, 0.82, -0.07],
  [0.04, 0.92, -0.14],
  [-0.08, 0.78, 0.18],
  [0.2, 0.68, -0.12],
];

const UNOPENED_BOLL_SLOTS: [number, number, number][] = [
  [-0.18, 0.66, 0.1],
  [0.1, 0.72, 0.17],
  [0.0, 0.74, -0.18],
  [0.19, 0.58, 0.0],
];

export const CottonPlant: React.FC<CottonPlantProps> = React.memo(
  ({ plant, isSelected, isTargetedByRobot, showStressPin, onSelect }) => {
    const { stage, position, rotationY, scaleJitter, openBolls, unopenedBolls, anomaly } = plant;

    const handleClick = (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelect();
    };

    const selectionRing = (isSelected || isTargetedByRobot) && (
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.28, 0.37, 16]} />
        <meshBasicMaterial color={isSelected ? '#15803d' : '#0284c7'} />
      </mesh>
    );

    const anomalyBeacon = showStressPin && anomaly !== 'none' && (
      <mesh position={[0, 1.18, 0]}>
        <octahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial
          color={anomaly === 'moisture_stress' || anomaly === 'nitrogen_deficit' ? '#d97706' : '#dc2626'}
          roughness={0.4}
        />
      </mesh>
    );

    if (stage === 'seedling') {
      return (
        <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter} onClick={handleClick}>
          {selectionRing}
          {anomalyBeacon}
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.032, 0.28, 6]} />
            <meshStandardMaterial color="#65a30d" roughness={0.78} />
          </mesh>
          <mesh position={[0.075, 0.26, 0]} rotation={[0, 0, -0.45]} castShadow>
            <sphereGeometry args={[0.075, 6, 5]} />
            <meshStandardMaterial color="#84cc16" roughness={0.68} />
          </mesh>
          <mesh position={[-0.075, 0.26, 0]} rotation={[0, 0, 0.45]} castShadow>
            <sphereGeometry args={[0.075, 6, 5]} />
            <meshStandardMaterial color="#84cc16" roughness={0.68} />
          </mesh>
        </group>
      );
    }

    if (stage === 'vegetative') {
      return (
        <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter} onClick={handleClick}>
          {selectionRing}
          {anomalyBeacon}
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.048, 0.5, 6]} />
            <meshStandardMaterial color="#556b2f" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow>
            <dodecahedronGeometry args={[0.23, 0]} />
            <meshStandardMaterial color="#43a047" roughness={0.72} />
          </mesh>
          <mesh position={[0.14, 0.34, 0.09]} castShadow>
            <dodecahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial color="#2e7d32" roughness={0.72} />
          </mesh>
          <mesh position={[-0.13, 0.36, -0.08]} castShadow>
            <dodecahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial color="#2e7d32" roughness={0.72} />
          </mesh>
        </group>
      );
    }

    if (stage === 'squaring') {
      return (
        <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter} onClick={handleClick}>
          {selectionRing}
          {anomalyBeacon}
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.055, 0.72, 6]} />
            <meshStandardMaterial color="#6d4c33" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.58, 0]} castShadow>
            <dodecahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial color="#2e7d32" roughness={0.72} />
          </mesh>
          <mesh position={[0.18, 0.52, 0.14]} castShadow>
            <dodecahedronGeometry args={[0.17, 0]} />
            <meshStandardMaterial color="#388e3c" roughness={0.7} />
          </mesh>
          <mesh position={[-0.17, 0.48, -0.12]} castShadow>
            <dodecahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#43a047" roughness={0.72} />
          </mesh>
          {UNOPENED_BOLL_SLOTS.slice(0, unopenedBolls).map(([bx, by, bz], idx) => (
            <mesh key={idx} position={[bx, by, bz]} castShadow>
              <coneGeometry args={[0.058, 0.12, 5]} />
              <meshStandardMaterial color="#9ccc65" roughness={0.62} />
            </mesh>
          ))}
        </group>
      );
    }

    if (stage === 'flowering') {
      return (
        <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter} onClick={handleClick}>
          {selectionRing}
          {anomalyBeacon}
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.06, 0.84, 6]} />
            <meshStandardMaterial color="#6d4c33" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.66, 0]} castShadow>
            <dodecahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial color="#2e7d32" roughness={0.75} />
          </mesh>
          <mesh position={[0.2, 0.58, 0.15]} castShadow>
            <dodecahedronGeometry args={[0.19, 0]} />
            <meshStandardMaterial color="#388e3c" roughness={0.75} />
          </mesh>
          <mesh position={[-0.19, 0.56, -0.14]} castShadow>
            <dodecahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color="#388e3c" roughness={0.75} />
          </mesh>
          {/* Natural cream & pink cotton blossoms */}
          <mesh position={[0.18, 0.84, 0.08]} castShadow>
            <sphereGeometry args={[0.075, 7, 6]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.55} />
          </mesh>
          <mesh position={[-0.15, 0.8, -0.1]} castShadow>
            <sphereGeometry args={[0.07, 7, 6]} />
            <meshStandardMaterial color="#fbcfe8" roughness={0.55} />
          </mesh>
          {UNOPENED_BOLL_SLOTS.slice(0, unopenedBolls).map(([bx, by, bz], idx) => (
            <mesh key={idx} position={[bx, by, bz]} castShadow>
              <sphereGeometry args={[0.062, 6, 6]} />
              <meshStandardMaterial color="#7cb342" roughness={0.68} />
            </mesh>
          ))}
        </group>
      );
    }

    // stage === 'boll_open': Crisp white sunlit cotton bolls + brown open carpel calyx + green immature bolls
    return (
      <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter} onClick={handleClick}>
        {selectionRing}
        {anomalyBeacon}
        <mesh position={[0, 0.44, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.065, 0.88, 6]} />
          <meshStandardMaterial color="#6d4c33" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.64, 0]} castShadow>
          <dodecahedronGeometry args={[0.31, 0]} />
          <meshStandardMaterial color="#4a7023" roughness={0.78} />
        </mesh>
        <mesh position={[0.18, 0.54, 0.12]} castShadow>
          <dodecahedronGeometry args={[0.17, 0]} />
          <meshStandardMaterial color="#558b2f" roughness={0.78} />
        </mesh>
        {/* Mature Open White Cotton Bolls */}
        {OPEN_BOLL_SLOTS.slice(0, openBolls).map(([bx, by, bz], idx) => (
          <group key={`open-${idx}`} position={[bx, by, bz]}>
            {/* Dark brown dried carpel base */}
            <mesh position={[0, -0.045, 0]}>
              <coneGeometry args={[0.065, 0.07, 4]} />
              <meshStandardMaterial color="#5d4037" roughness={0.9} />
            </mesh>
            {/* Fluffy bright white cotton lint */}
            <mesh castShadow>
              <dodecahedronGeometry args={[0.105, 1]} />
              <meshStandardMaterial color="#ffffff" roughness={0.65} />
            </mesh>
          </group>
        ))}
        {/* Immature Unopened Green Bolls */}
        {UNOPENED_BOLL_SLOTS.slice(0, unopenedBolls).map(([bx, by, bz], idx) => (
          <mesh key={`unopen-${idx}`} position={[bx, by, bz]} castShadow>
            <sphereGeometry args={[0.065, 7, 6]} />
            <meshStandardMaterial color="#7cb342" roughness={0.72} />
          </mesh>
        ))}
      </group>
    );
  }
);

CottonPlant.displayName = 'CottonPlant';
