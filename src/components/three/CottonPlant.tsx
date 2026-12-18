import React from 'react';
import { CottonGrowthStage } from '../../types';

interface CottonPlantProps {
  stage: CottonGrowthStage;
  position: [number, number, number];
  rotationY?: number;
  scaleJitter?: number;
}

export const CottonPlant: React.FC<CottonPlantProps> = React.memo(
  ({ stage, position, rotationY = 0, scaleJitter = 1 }) => {
    if (stage === 'seedling') {
      return (
        <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.03, 0.28, 6]} />
            <meshStandardMaterial color="#65a30d" roughness={0.8} />
          </mesh>
          <mesh position={[0.07, 0.26, 0]} rotation={[0, 0, -0.45]}>
            <sphereGeometry args={[0.07, 6, 5]} />
            <meshStandardMaterial color="#84cc16" roughness={0.7} />
          </mesh>
          <mesh position={[-0.07, 0.26, 0]} rotation={[0, 0, 0.45]}>
            <sphereGeometry args={[0.07, 6, 5]} />
            <meshStandardMaterial color="#84cc16" roughness={0.7} />
          </mesh>
        </group>
      );
    }

    if (stage === 'vegetative') {
      return (
        <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.045, 0.5, 6]} />
            <meshStandardMaterial color="#3f6212" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow>
            <dodecahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial color="#22c55e" roughness={0.75} />
          </mesh>
          <mesh position={[0.14, 0.34, 0.09]} castShadow>
            <dodecahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color="#16a34a" roughness={0.75} />
          </mesh>
          <mesh position={[-0.13, 0.36, -0.08]} castShadow>
            <dodecahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color="#16a34a" roughness={0.75} />
          </mesh>
        </group>
      );
    }

    if (stage === 'squaring') {
      return (
        <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter}>
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.055, 0.72, 6]} />
            <meshStandardMaterial color="#4d3b2b" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.58, 0]} castShadow>
            <dodecahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial color="#15803d" roughness={0.75} />
          </mesh>
          <mesh position={[0.18, 0.52, 0.14]}>
            <dodecahedronGeometry args={[0.17, 0]} />
            <meshStandardMaterial color="#10b981" roughness={0.7} />
          </mesh>
          <mesh position={[-0.17, 0.48, -0.12]}>
            <dodecahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#16a34a" roughness={0.75} />
          </mesh>
          {/* Green floral squares (buds) */}
          <mesh position={[0.16, 0.72, 0.06]}>
            <coneGeometry args={[0.055, 0.11, 4]} />
            <meshStandardMaterial color="#a3e635" roughness={0.6} />
          </mesh>
          <mesh position={[-0.12, 0.7, -0.08]}>
            <coneGeometry args={[0.05, 0.1, 4]} />
            <meshStandardMaterial color="#a3e635" roughness={0.6} />
          </mesh>
        </group>
      );
    }

    if (stage === 'flowering') {
      return (
        <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.06, 0.84, 6]} />
            <meshStandardMaterial color="#57412e" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.66, 0]} castShadow>
            <dodecahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial color="#166534" roughness={0.78} />
          </mesh>
          <mesh position={[0.2, 0.58, 0.15]}>
            <dodecahedronGeometry args={[0.19, 0]} />
            <meshStandardMaterial color="#15803d" roughness={0.78} />
          </mesh>
          <mesh position={[-0.19, 0.56, -0.14]}>
            <dodecahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color="#15803d" roughness={0.78} />
          </mesh>
          {/* Cotton blossoms (cream & soft pink) */}
          <mesh position={[0.18, 0.84, 0.08]}>
            <sphereGeometry args={[0.07, 7, 6]} />
            <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={0.15} />
          </mesh>
          <mesh position={[-0.15, 0.8, -0.1]}>
            <sphereGeometry args={[0.065, 7, 6]} />
            <meshStandardMaterial color="#fbcfe8" emissive="#f9a8d4" emissiveIntensity={0.15} />
          </mesh>
          <mesh position={[0.02, 0.88, -0.15]}>
            <sphereGeometry args={[0.06, 7, 6]} />
            <meshStandardMaterial color="#fef9c3" />
          </mesh>
        </group>
      );
    }

    // stage === 'boll_open' (Harvest-ready white cotton bolls)
    return (
      <group position={position} rotation={[0, rotationY, 0]} scale={scaleJitter}>
        <mesh position={[0, 0.44, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.065, 0.88, 6]} />
          <meshStandardMaterial color="#6b4f35" roughness={0.9} />
        </mesh>
        {/* Mature bronze-green foliage */}
        <mesh position={[0, 0.64, 0]} castShadow>
          <dodecahedronGeometry args={[0.31, 0]} />
          <meshStandardMaterial color="#365314" roughness={0.82} />
        </mesh>
        <mesh position={[0.18, 0.54, 0.12]}>
          <dodecahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#3f6212" roughness={0.82} />
        </mesh>
        {/* Fluffy Open White Cotton Bolls */}
        {[
          [0.16, 0.86, 0.09],
          [-0.17, 0.82, -0.07],
          [0.04, 0.92, -0.14],
          [-0.08, 0.78, 0.18],
          [0.2, 0.68, -0.12],
        ].map(([bx, by, bz], idx) => (
          <mesh key={idx} position={[bx, by, bz]} castShadow>
            <dodecahedronGeometry args={[0.095, 1]} />
            <meshStandardMaterial
              color="#f8fafc"
              emissive="#e2e8f0"
              emissiveIntensity={0.14}
              roughness={0.55}
            />
          </mesh>
        ))}
      </group>
    );
  }
);

CottonPlant.displayName = 'CottonPlant';
