import React from 'react';
import { SCENE_WORLD_BOUNDS } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';

const WINDBREAK_X = [-32, -25, -18, -11, -4, 4, 11, 18, 25, 32];

export const TerrainAndRoads: React.FC = () => {
  const showIrrigation = useEnvirobotStore((s) => s.activeLayers.irrigation);

  return (
    <group name="terrain-and-roads">
      {/* Sunlit Farm Estate Ground (Natural Meadow Loam) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[SCENE_WORLD_BOUNDS.terrainWidth, SCENE_WORLD_BOUNDS.terrainDepth]} />
        <meshStandardMaterial color="#6d8f52" roughness={0.96} metalness={0.0} />
      </mesh>

      {/* Outer Surrounding Countryside Pasture */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial color="#83a467" roughness={0.98} />
      </mesh>

      {/* Subtle Field Survey Markers */}
      <gridHelper args={[72, 24, '#5a7843', '#628249']} position={[0, -0.025, 0]} />

      {/* Main East-West Gravel/Limestone Farm Road (z = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
        <planeGeometry args={[56, 3.6]} />
        <meshStandardMaterial color="#d2c9b8" roughness={0.92} />
      </mesh>
      {/* Natural Stone Road Shoulders */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -1.82]}>
        <planeGeometry args={[56, 0.14]} />
        <meshStandardMaterial color="#a89f8e" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 1.82]}>
        <planeGeometry args={[56, 0.14]} />
        <meshStandardMaterial color="#a89f8e" roughness={0.95} />
      </mesh>

      {/* Roadway Guide Posts */}
      {[-20, -10, 0, 10, 20].map((x) => (
        <React.Fragment key={`bollard-${x}`}>
          <mesh position={[x, 0.2, -1.92]} castShadow>
            <cylinderGeometry args={[0.06, 0.07, 0.4, 8]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </mesh>
          <mesh position={[x, 0.41, -1.92]}>
            <cylinderGeometry args={[0.065, 0.065, 0.06, 8]} />
            <meshStandardMaterial color="#166534" roughness={0.4} />
          </mesh>
          <mesh position={[x, 0.2, 1.92]} castShadow>
            <cylinderGeometry args={[0.06, 0.07, 0.4, 8]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </mesh>
          <mesh position={[x, 0.41, 1.92]}>
            <cylinderGeometry args={[0.065, 0.065, 0.06, 8]} />
            <meshStandardMaterial color="#166534" roughness={0.4} />
          </mesh>
        </React.Fragment>
      ))}

      {/* North-South Compacted Earth Service Lanes */}
      {[-17, -5.5, 5.5, 17].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.004, 0]} receiveShadow>
          <planeGeometry args={[1.5, 38]} />
          <meshStandardMaterial color="#c4baa8" roughness={0.92} />
        </mesh>
      ))}

      {/* Perimeter Timber Fence Posts & Sunlit Windbreak Trees */}
      {WINDBREAK_X.map((x, idx) => (
        <React.Fragment key={`fence-${x}`}>
          <mesh position={[x, 0.45, -24]} castShadow>
            <boxGeometry args={[0.16, 0.9, 0.16]} />
            <meshStandardMaterial color="#7c5d3b" roughness={0.85} />
          </mesh>
          <mesh position={[x, 0.45, 24]} castShadow>
            <boxGeometry args={[0.16, 0.9, 0.16]} />
            <meshStandardMaterial color="#7c5d3b" roughness={0.85} />
          </mesh>
          {idx % 2 === 0 && (
            <>
              <group position={[x, 0, -26.2]}>
                <mesh position={[0, 0.75, 0]} castShadow>
                  <cylinderGeometry args={[0.14, 0.2, 1.5, 6]} />
                  <meshStandardMaterial color="#6d4c33" roughness={0.9} />
                </mesh>
                <mesh position={[0, 2.15, 0]} castShadow>
                  <dodecahedronGeometry args={[1.15, 1]} />
                  <meshStandardMaterial color="#2e7d32" roughness={0.85} />
                </mesh>
              </group>
              <group position={[x, 0, 26.2]}>
                <mesh position={[0, 0.75, 0]} castShadow>
                  <cylinderGeometry args={[0.14, 0.2, 1.5, 6]} />
                  <meshStandardMaterial color="#6d4c33" roughness={0.9} />
                </mesh>
                <mesh position={[0, 2.15, 0]} castShadow>
                  <dodecahedronGeometry args={[1.15, 1]} />
                  <meshStandardMaterial color="#388e3c" roughness={0.85} />
                </mesh>
              </group>
            </>
          )}
        </React.Fragment>
      ))}

      {/* Main Pressurized Irrigation Supply Pipes (Daytime Agricultural Blue PVC) */}
      {showIrrigation && (
        <group>
          <mesh position={[-17.9, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.13, 30, 10]} />
            <meshStandardMaterial color="#0284c7" roughness={0.4} metalness={0.2} />
          </mesh>
          <mesh position={[-3, 0.12, -3.1]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 30, 10]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.4} metalness={0.2} />
          </mesh>
          <mesh position={[-3, 0.12, 3.1]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 30, 10]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.4} metalness={0.2} />
          </mesh>
        </group>
      )}
    </group>
  );
};
