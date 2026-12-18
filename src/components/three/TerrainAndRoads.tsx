import React from 'react';
import { SCENE_WORLD_BOUNDS } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';

const WINDBREAK_X = [-32, -25, -18, -11, -4, 4, 11, 18, 25, 32];

export const TerrainAndRoads: React.FC = () => {
  const showIrrigation = useEnvirobotStore((s) => s.activeLayers.irrigation);

  return (
    <group name="terrain-and-roads">
      {/* Main Estate Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[SCENE_WORLD_BOUNDS.terrainWidth, SCENE_WORLD_BOUNDS.terrainDepth]} />
        <meshStandardMaterial color="#131c17" roughness={0.95} metalness={0.05} />
      </mesh>

      {/* Outer Dark Apron */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial color="#050a0f" roughness={1} />
      </mesh>

      {/* Subtle Tactical Grid Overlay */}
      <gridHelper args={[72, 36, '#134e4a', '#0c2329']} position={[0, -0.02, 0]} />

      {/* Main East-West Autonomous Rover Spine (z = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
        <planeGeometry args={[56, 3.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[54, 0.14]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.45} />
      </mesh>

      {/* Autonomous Roadway Solar Guide Bollards */}
      {[-20, -10, 0, 10, 20].map((x) => (
        <React.Fragment key={`bollard-${x}`}>
          <mesh position={[x, 0.18, -1.85]}>
            <cylinderGeometry args={[0.06, 0.08, 0.36, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[x, 0.38, -1.85]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
          <mesh position={[x, 0.18, 1.85]}>
            <cylinderGeometry args={[0.06, 0.08, 0.36, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[x, 0.38, 1.85]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
        </React.Fragment>
      ))}

      {/* North-South Service Corridors */}
      {[-17, -5.5, 5.5, 17].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.004, 0]} receiveShadow>
          <planeGeometry args={[1.5, 38]} />
          <meshStandardMaterial color="#1a2433" roughness={0.88} />
        </mesh>
      ))}

      {/* Perimeter Fence Posts & Ecological Windbreak Trees */}
      {WINDBREAK_X.map((x, idx) => (
        <React.Fragment key={`fence-${x}`}>
          <mesh position={[x, 0.45, -24]} castShadow>
            <boxGeometry args={[0.16, 0.9, 0.16]} />
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[x, 0.45, 24]} castShadow>
            <boxGeometry args={[0.16, 0.9, 0.16]} />
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
          </mesh>
          {idx % 2 === 0 && (
            <>
              <group position={[x, 0, -25.8]}>
                <mesh position={[0, 0.7, 0]} castShadow>
                  <cylinderGeometry args={[0.12, 0.18, 1.4, 6]} />
                  <meshStandardMaterial color="#4a3728" roughness={0.9} />
                </mesh>
                <mesh position={[0, 2.0, 0]} castShadow>
                  <coneGeometry args={[0.95, 2.2, 7]} />
                  <meshStandardMaterial color="#14532d" roughness={0.85} />
                </mesh>
              </group>
              <group position={[x, 0, 25.8]}>
                <mesh position={[0, 0.7, 0]} castShadow>
                  <cylinderGeometry args={[0.12, 0.18, 1.4, 6]} />
                  <meshStandardMaterial color="#4a3728" roughness={0.9} />
                </mesh>
                <mesh position={[0, 2.0, 0]} castShadow>
                  <coneGeometry args={[0.95, 2.2, 7]} />
                  <meshStandardMaterial color="#166534" roughness={0.85} />
                </mesh>
              </group>
            </>
          )}
        </React.Fragment>
      ))}

      {/* Main Irrigation Supply Trunk from Reservoir (-22, 14) along West & Central Corridors */}
      {showIrrigation && (
        <group>
          <mesh position={[-17.9, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 30, 10]} />
            <meshStandardMaterial color="#0284c7" emissive="#0369a1" emissiveIntensity={0.35} metalness={0.4} />
          </mesh>
          <mesh position={[-3, 0.12, -3.1]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, 30, 10]} />
            <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[-3, 0.12, 3.1]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, 30, 10]} />
            <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.4} />
          </mesh>
        </group>
      )}
    </group>
  );
};
