import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_WORLD_BOUNDS } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { getGrassTerrainTexture, getGravelRoadTexture } from './proceduralTextures';

const WINDBREAK_X = [-32, -25, -18, -11, -4, 4, 11, 18, 25, 32];

const CLOUD_CLUSTERS: { base: [number, number, number]; scale: number }[] = [
  { base: [-35, 33, -38], scale: 1.4 },
  { base: [12, 36, -45], scale: 1.7 },
  { base: [42, 32, -28], scale: 1.2 },
  { base: [-22, 35, 36], scale: 1.5 },
  { base: [26, 34, 40], scale: 1.3 },
];

export const TerrainAndRoads: React.FC = () => {
  const showIrrigation = useEnvirobotStore((s) => s.activeLayers.irrigation);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);

  const grassTexture = useMemo(() => getGrassTerrainTexture(), []);
  const roadTexture = useMemo(() => getGravelRoadTexture(), []);
  const cloudsRef = useRef<THREE.Group | null>(null);

  useFrame((state) => {
    if (cloudsRef.current) {
      cloudsRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.03) * 6;
    }
  });

  const isIrrSelected = selectedEntity?.type === 'irrigation_system';

  return (
    <group name="terrain-and-roads">
      {/* Sunlit Farm Estate Ground with Natural Grass Texture */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[SCENE_WORLD_BOUNDS.terrainWidth, SCENE_WORLD_BOUNDS.terrainDepth]} />
        <meshStandardMaterial color="#8cb072" map={grassTexture} roughness={0.96} metalness={0.0} />
      </mesh>

      {/* Outer Surrounding Countryside Pasture & Rolling Edge Hills */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial color="#90b276" map={grassTexture} roughness={0.98} />
      </mesh>
      {[
        [-68, 0.8, -56, 22],
        [66, 0.9, -58, 24],
        [-70, 0.7, 54, 20],
        [72, 0.8, 52, 23],
      ].map(([hx, hy, hz, hr], idx) => (
        <mesh key={`hill-${idx}`} position={[hx, hy - 2.6, hz]} scale={[1.8, 0.25, 1.3]} receiveShadow>
          <sphereGeometry args={[hr, 14, 10]} />
          <meshStandardMaterial color="#7da262" roughness={0.95} />
        </mesh>
      ))}

      {/* Soft Drifting Daytime Clouds */}
      <group ref={cloudsRef}>
        {CLOUD_CLUSTERS.map((cl, idx) => (
          <group key={idx} position={cl.base} scale={cl.scale}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[2.8, 10, 8]} />
              <meshStandardMaterial color="#ffffff" roughness={0.95} />
            </mesh>
            <mesh position={[2.4, -0.3, 0.5]}>
              <sphereGeometry args={[2.1, 10, 8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.95} />
            </mesh>
            <mesh position={[-2.3, -0.4, -0.3]}>
              <sphereGeometry args={[2.0, 10, 8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.95} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Subtle Field Survey Markers */}
      <gridHelper args={[72, 24, '#5a7843', '#628249']} position={[0, -0.025, 0]} />

      {/* Main East-West Compacted Gravel Farm Road (z = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
        <planeGeometry args={[58, 3.6]} />
        <meshStandardMaterial color="#ded6c6" map={roadTexture} roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -1.82]}>
        <planeGeometry args={[58, 0.14]} />
        <meshStandardMaterial color="#a89f8e" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 1.82]}>
        <planeGeometry args={[58, 0.14]} />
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
          <meshStandardMaterial color="#d2c8b6" map={roadTexture} roughness={0.92} />
        </mesh>
      ))}

      {/* Continuous Horizontal Timber Fence Rails (North & South Boundaries) */}
      <mesh position={[0, 0.65, -24]} castShadow>
        <boxGeometry args={[64, 0.08, 0.06]} />
        <meshStandardMaterial color="#8c6943" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.35, -24]} castShadow>
        <boxGeometry args={[64, 0.08, 0.06]} />
        <meshStandardMaterial color="#8c6943" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.65, 24]} castShadow>
        <boxGeometry args={[64, 0.08, 0.06]} />
        <meshStandardMaterial color="#8c6943" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.35, 24]} castShadow>
        <boxGeometry args={[64, 0.08, 0.06]} />
        <meshStandardMaterial color="#8c6943" roughness={0.85} />
      </mesh>

      {/* Perimeter Timber Fence Posts, Windbreak Trees & Shrubs */}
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
          {idx % 2 === 0 ? (
            <>
              <group position={[x, 0, -26.2]}>
                <mesh position={[0, 0.85, 0]} castShadow>
                  <cylinderGeometry args={[0.15, 0.22, 1.7, 6]} />
                  <meshStandardMaterial color="#6d4c33" roughness={0.9} />
                </mesh>
                <mesh position={[0, 2.35, 0]} castShadow>
                  <dodecahedronGeometry args={[1.25, 1]} />
                  <meshStandardMaterial color="#2e7d32" roughness={0.85} />
                </mesh>
                <mesh position={[0.7, 1.85, 0.3]} castShadow>
                  <dodecahedronGeometry args={[0.75, 1]} />
                  <meshStandardMaterial color="#388e3c" roughness={0.85} />
                </mesh>
              </group>
              <group position={[x, 0, 26.2]}>
                <mesh position={[0, 0.85, 0]} castShadow>
                  <cylinderGeometry args={[0.15, 0.22, 1.7, 6]} />
                  <meshStandardMaterial color="#6d4c33" roughness={0.9} />
                </mesh>
                <mesh position={[0, 2.35, 0]} castShadow>
                  <dodecahedronGeometry args={[1.25, 1]} />
                  <meshStandardMaterial color="#388e3c" roughness={0.85} />
                </mesh>
              </group>
            </>
          ) : (
            <>
              <mesh position={[x, 0.35, -25.4]} castShadow>
                <dodecahedronGeometry args={[0.55, 0]} />
                <meshStandardMaterial color="#43a047" roughness={0.85} />
              </mesh>
              <mesh position={[x, 0.35, 25.4]} castShadow>
                <dodecahedronGeometry args={[0.55, 0]} />
                <meshStandardMaterial color="#43a047" roughness={0.85} />
              </mesh>
            </>
          )}
        </React.Fragment>
      ))}

      {/* Clickable Main Pressurized Irrigation Supply Pipes */}
      {showIrrigation && (
        <group
          onClick={(e) => {
            e.stopPropagation();
            selectEntity({ type: 'irrigation_system', id: 'irr-main' });
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <mesh position={[-17.9, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.14, 30, 10]} />
            <meshStandardMaterial
              color={isIrrSelected ? '#0369a1' : '#0284c7'}
              roughness={0.35}
              metalness={0.25}
            />
          </mesh>
          <mesh position={[-3, 0.13, -3.1]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 30, 10]} />
            <meshStandardMaterial
              color={isIrrSelected ? '#0369a1' : '#0ea5e9'}
              roughness={0.35}
              metalness={0.25}
            />
          </mesh>
          <mesh position={[-3, 0.13, 3.1]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 30, 10]} />
            <meshStandardMaterial
              color={isIrrSelected ? '#0369a1' : '#0ea5e9'}
              roughness={0.35}
              metalness={0.25}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};
