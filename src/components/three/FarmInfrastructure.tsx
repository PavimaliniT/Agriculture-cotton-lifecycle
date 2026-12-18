import React, { useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_WORLD_BOUNDS } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';

export const FarmInfrastructure: React.FC = () => {
  const weatherStations = useEnvirobotStore((s) => s.weatherStations);
  const chargingStation = useEnvirobotStore((s) => s.chargingStation);
  const collectionHub = useEnvirobotStore((s) => s.collectionHub);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const activeLayers = useEnvirobotStore((s) => s.activeLayers);

  const showMarkers = activeLayers.hudMarkers;
  const showIrrigation = activeLayers.irrigation;
  const showCollectionPoints = activeLayers.collectionPoints;

  const anemometerRefs = useRef<(THREE.Group | null)[]>([]);
  const radarRef = useRef<THREE.Mesh | null>(null);

  useFrame((_, delta) => {
    anemometerRefs.current.forEach((grp) => {
      if (grp) grp.rotation.y += delta * 3.5;
    });
    if (radarRef.current) {
      radarRef.current.rotation.y += delta * 1.4;
    }
  });

  const [dronePadX, , dronePadZ] = SCENE_WORLD_BOUNDS.dronePadPosition;
  const [resX, , resZ] = SCENE_WORLD_BOUNDS.reservoirPosition;

  const isChargingSelected =
    selectedEntity?.type === 'charging_station' && selectedEntity.id === chargingStation.id;
  const isHubSelected =
    selectedEntity?.type === 'collection_hub' && selectedEntity.id === collectionHub.id;

  return (
    <group name="farm-infrastructure">
      {/* 1. SOLAR ROBOT CHARGING STATION (chg-01) */}
      <group
        position={chargingStation.position}
        onClick={(e) => {
          e.stopPropagation();
          selectEntity({ type: 'charging_station', id: chargingStation.id });
        }}
      >
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[6.6, 0.12, 7.6]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
        </mesh>
        {[
          [-2.8, 1.5, -3.2],
          [2.8, 1.5, -3.2],
          [-2.8, 1.5, 3.2],
          [2.8, 1.5, 3.2],
        ].map(([px, py, pz], i) => (
          <mesh key={i} position={[px, py, pz]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 3.0, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 3.15, 0]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[6.8, 0.12, 7.8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh position={[0, 3.23, 0]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[6.3, 0.04, 7.2]} />
          <meshStandardMaterial color="#1e3a8a" metalness={0.7} roughness={0.2} />
        </mesh>
        {[-2.1, -0.7, 0.7, 2.1].map((zOff, idx) => (
          <mesh key={idx} position={[0.4, 0.13, zOff]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.35, 0.48, 16]} />
            <meshBasicMaterial color={idx === 0 ? '#15803d' : '#0284c7'} />
          </mesh>
        ))}
        <mesh position={[-2.2, 0.9, 0]} castShadow>
          <boxGeometry args={[0.9, 1.7, 2.4]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
        </mesh>
        {showMarkers && (
          <Html position={[0, 4.3, 0]} center distanceFactor={28} zIndexRange={[10, 0]}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                selectEntity({ type: 'charging_station', id: chargingStation.id });
              }}
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold shadow-md backdrop-blur-md whitespace-nowrap ${
                isChargingSelected
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 bg-white/92 text-slate-800'
              }`}
            >
              ⚡ Solar Dock · {chargingStation.solarOutputKw} kW
            </button>
          </Html>
        )}
      </group>

      {/* 2. WATER RESERVOIR & IRRIGATION PUMP HOUSE */}
      <group position={[resX, 0, resZ]}>
        <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
          <boxGeometry args={[7.2, 0.5, 8.2]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.4, 7.4]} />
          <meshStandardMaterial color="#0ea5e9" metalness={0.35} roughness={0.18} />
        </mesh>
        {[-1.5, 1.5].map((zOff, idx) => (
          <mesh key={idx} position={[4.2, 1.0, zOff]} castShadow>
            <cylinderGeometry args={[0.7, 0.7, 2.0, 14]} />
            <meshStandardMaterial color="#0284c7" metalness={0.3} roughness={0.4} />
          </mesh>
        ))}
        {showMarkers && showIrrigation && (
          <Html position={[0, 2.1, 0]} center distanceFactor={28} zIndexRange={[10, 0]}>
            <div className="rounded-full border border-sky-200 bg-white/92 px-2.5 py-0.5 text-[10px] font-semibold text-sky-900 shadow-md backdrop-blur-md whitespace-nowrap">
              💧 Irrigation Reservoir
            </div>
          </Html>
        )}
      </group>

      {/* 3. DRONE OPERATING PAD & RADAR TOWER */}
      <group position={[dronePadX, 0, dronePadZ]}>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[3.6, 3.9, 0.12, 8]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.1, 2.4, 24]} />
          <meshBasicMaterial color="#059669" />
        </mesh>
        <mesh position={[-0.7, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.35, 2.1]} />
          <meshBasicMaterial color="#059669" />
        </mesh>
        <mesh position={[0.7, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.35, 2.1]} />
          <meshBasicMaterial color="#059669" />
        </mesh>
        <mesh position={[0, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.4, 0.35]} />
          <meshBasicMaterial color="#059669" />
        </mesh>
        <mesh position={[3.2, 2.2, -2.5]} castShadow>
          <cylinderGeometry args={[0.12, 0.22, 4.4, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.5} />
        </mesh>
        <mesh ref={radarRef} position={[3.2, 4.5, -2.5]}>
          <boxGeometry args={[0.9, 0.2, 0.25]} />
          <meshStandardMaterial color="#0284c7" roughness={0.4} />
        </mesh>
        {showMarkers && (
          <Html position={[0, 2.4, 0]} center distanceFactor={28} zIndexRange={[10, 0]}>
            <div className="rounded-full border border-emerald-200 bg-white/92 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-900 shadow-md backdrop-blur-md whitespace-nowrap">
              🛸 Drone Launch Port
            </div>
          </Html>
        )}
      </group>

      {/* 4. AUTOMATED COTTON COLLECTION & TRACEABILITY HUB (hub-01) */}
      <group
        position={collectionHub.position}
        onClick={(e) => {
          e.stopPropagation();
          selectEntity({ type: 'collection_hub', id: collectionHub.id });
        }}
      >
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[8.2, 0.16, 9.2]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
        </mesh>
        {/* Main Light Agritech Warehouse */}
        <mesh position={[0.6, 1.5, -1.2]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 2.8, 5.0]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
        </mesh>
        {/* Forest Green Roof Trim */}
        <mesh position={[0.6, 2.96, -1.2]} castShadow>
          <boxGeometry args={[5.7, 0.18, 5.3]} />
          <meshStandardMaterial color={isHubSelected ? '#15803d' : '#166534'} roughness={0.5} />
        </mesh>
        {/* Stacked White Cotton Bales on Loading Bay */}
        {[
          [-1.5, 0.65, 2.6],
          [-0.1, 0.65, 2.6],
          [1.3, 0.65, 2.6],
          [-0.8, 1.55, 2.6],
          [0.6, 1.55, 2.6],
        ].map(([bx, by, bz], idx) => (
          <mesh key={idx} position={[bx, by, bz]} castShadow>
            <boxGeometry args={[1.1, 0.85, 1.3]} />
            <meshStandardMaterial color="#ffffff" roughness={0.7} />
          </mesh>
        ))}

        {showCollectionPoints && (
          <mesh position={[-1.8, 0.18, 3.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.85, 1.05, 24]} />
            <meshBasicMaterial color="#15803d" />
          </mesh>
        )}

        {showMarkers && showCollectionPoints && (
          <Html position={[0, 3.8, 0]} center distanceFactor={28} zIndexRange={[10, 0]}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                selectEntity({ type: 'collection_hub', id: collectionHub.id });
              }}
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold shadow-md backdrop-blur-md whitespace-nowrap ${
                isHubSelected
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 bg-white/92 text-slate-800'
              }`}
            >
              📦 Collection Hub · {collectionHub.currentLoadKg.toLocaleString()} kg
            </button>
          </Html>
        )}
      </group>

      {/* 5. IOT WEATHER STATIONS */}
      {weatherStations.map((ws, idx) => {
        const isWsSelected =
          selectedEntity?.type === 'weather_station' && selectedEntity.id === ws.id;
        return (
          <group
            key={ws.id}
            position={ws.position}
            onClick={(e) => {
              e.stopPropagation();
              selectEntity({ type: 'weather_station', id: ws.id });
            }}
          >
            <mesh position={[0, 0.08, 0]} receiveShadow>
              <cylinderGeometry args={[0.7, 0.8, 0.16, 12]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
            <mesh position={[0, 1.8, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.1, 3.4, 8]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0.28, 2.2, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.2, 0.45, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
            <group
              ref={(el) => {
                anemometerRefs.current[idx] = el;
              }}
              position={[0, 3.55, 0]}
            >
              <mesh>
                <boxGeometry args={[0.75, 0.04, 0.04]} />
                <meshStandardMaterial color="#0284c7" />
              </mesh>
              <mesh>
                <boxGeometry args={[0.04, 0.04, 0.75]} />
                <meshStandardMaterial color="#0284c7" />
              </mesh>
            </group>
            <mesh position={[0, 3.68, 0]}>
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshStandardMaterial color={isWsSelected ? '#15803d' : '#0284c7'} />
            </mesh>
            {showMarkers && (
              <Html position={[0, 4.3, 0]} center distanceFactor={26} zIndexRange={[10, 0]}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectEntity({ type: 'weather_station', id: ws.id });
                  }}
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold shadow-md backdrop-blur-md whitespace-nowrap ${
                    isWsSelected
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-sky-200 bg-white/92 text-sky-900'
                  }`}
                >
                  🌡 {ws.airTempC}°C · {ws.humidityPct}%
                </button>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
};
