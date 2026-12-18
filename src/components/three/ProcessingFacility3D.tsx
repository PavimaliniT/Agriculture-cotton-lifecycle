import React, { useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BOLL_PROCESS_STAGES, SCENE_WORLD_BOUNDS } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';

const PARCEL_OFFSETS = [0, 0.16, 0.33, 0.5, 0.66, 0.83];

export const ProcessingFacility3D: React.FC = () => {
  const processing = useEnvirobotStore((s) => s.processing);
  const processWalkthrough = useEnvirobotStore((s) => s.processWalkthrough);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const showMarkers = useEnvirobotStore((s) => s.activeLayers.hudMarkers);

  const activeProcessStationId = BOLL_PROCESS_STAGES[processWalkthrough.stageIndex]?.stationId;

  const parcelRefs = useRef<(THREE.Mesh | null)[]>([]);
  const drumRef = useRef<THREE.Mesh | null>(null);
  const balerPressRef = useRef<THREE.Mesh | null>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (processing.sortingActive) {
      parcelRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const progress = (t * 0.14 + PARCEL_OFFSETS[idx]) % 1;
        // Move along conveyor from Hopper (z=-11) to Baler/Warehouse (z=12)
        mesh.position.z = -11 + progress * 23;
      });
      if (drumRef.current) {
        drumRef.current.rotation.z += delta * 2.8;
      }
      if (balerPressRef.current) {
        balerPressRef.current.position.y = 1.45 + Math.sin(t * 2.2) * 0.25;
      }
    }
  });

  const [compX, , compZ] = SCENE_WORLD_BOUNDS.compostUnitPosition;
  const isCompostSelected = selectedEntity?.type === 'compost_unit';

  return (
    <group name="processing-and-waste-facility">
      {/* Main Industrial Concrete Slab for 7-Station Line (x = 31.5, z = -12.5..15.5) */}
      <mesh position={[31.5, 0.06, 1.5]} receiveShadow>
        <boxGeometry args={[7.2, 0.12, 29.5]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>

      {/* Continuous Conveyor Track connecting Stations 1 -> 7 */}
      <mesh position={[31.5, 0.65, 0.5]} castShadow receiveShadow>
        <boxGeometry args={[0.85, 0.14, 24]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh position={[31.5, 0.74, 0.5]}>
        <boxGeometry args={[0.68, 0.03, 23.6]} />
        <meshStandardMaterial color="#475569" roughness={0.7} />
      </mesh>

      {/* Animated Cotton Parcels Moving Along Conveyor */}
      {PARCEL_OFFSETS.map((_, idx) => (
        <mesh
          key={`parcel-${idx}`}
          ref={(el) => {
            parcelRefs.current[idx] = el;
          }}
          position={[31.5, 0.9, -11]}
          castShadow
        >
          <boxGeometry args={[0.45, 0.28, 0.55]} />
          <meshStandardMaterial color="#ffffff" roughness={0.65} />
        </mesh>
      ))}

      {/* 7 Processing Stations */}
      {processing.stations.map((station) => {
        const isSelected =
          selectedEntity?.type === 'processing_station' && selectedEntity.id === station.id;
        const isWalkthroughActive = activeProcessStationId === station.id;

        return (
          <group
            key={station.id}
            position={station.position}
            onClick={(e) => {
              e.stopPropagation();
              selectEntity({ type: 'processing_station', id: station.id });
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Selection / Active Walkthrough Ring */}
            {(isSelected || isWalkthroughActive) && (
              <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.65, 1.92, 24]} />
                <meshBasicMaterial color={isWalkthroughActive ? '#0284c7' : '#15803d'} />
              </mesh>
            )}

            {/* 1. Cotton Collection Hopper */}
            {station.id === 'hopper' && (
              <group>
                <mesh position={[0, 1.45, 0]} castShadow>
                  <cylinderGeometry args={[1.25, 0.55, 1.35, 4]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.35} />
                </mesh>
                <mesh position={[0, 1.85, 0]}>
                  <cylinderGeometry args={[0.95, 0.95, 0.3, 8]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.65} />
                </mesh>
              </group>
            )}

            {/* 2. Cleaning & Debris Separation */}
            {station.id === 'cleaner' && (
              <group>
                <mesh ref={drumRef} position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.78, 0.78, 2.0, 12]} />
                  <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} />
                </mesh>
                {/* Side Debris Collection Bin */}
                <mesh position={[-1.65, 0.55, 0]} castShadow>
                  <boxGeometry args={[1.0, 0.95, 1.2]} />
                  <meshStandardMaterial color="#78350f" roughness={0.8} />
                </mesh>
              </group>
            )}

            {/* 3. AI Quality Inspection Conveyor */}
            {station.id === 'sorter' && (
              <group>
                <mesh position={[-0.75, 1.25, 0]} castShadow>
                  <boxGeometry args={[0.14, 1.3, 0.14]} />
                  <meshStandardMaterial color="#1e293b" />
                </mesh>
                <mesh position={[0.75, 1.25, 0]} castShadow>
                  <boxGeometry args={[0.14, 1.3, 0.14]} />
                  <meshStandardMaterial color="#1e293b" />
                </mesh>
                <mesh position={[0, 1.9, 0]} castShadow>
                  <boxGeometry args={[1.7, 0.25, 0.95]} />
                  <meshStandardMaterial color="#0284c7" roughness={0.35} />
                </mesh>
                {/* Reject Bin (Discoloured / Damaged Cotton) */}
                <mesh position={[-1.65, 0.5, 0]} castShadow>
                  <boxGeometry args={[1.0, 0.85, 1.2]} />
                  <meshStandardMaterial color="#d97706" roughness={0.7} />
                </mesh>
              </group>
            )}

            {/* 4. Cotton Ginning Unit */}
            {station.id === 'gin' && (
              <group>
                <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
                  <boxGeometry args={[2.1, 1.9, 2.2]} />
                  <meshStandardMaterial color="#15803d" roughness={0.45} metalness={0.25} />
                </mesh>
                <mesh position={[0, 2.32, 0]} castShadow>
                  <boxGeometry args={[1.6, 0.3, 1.6]} />
                  <meshStandardMaterial color="#e2e8f0" />
                </mesh>
              </group>
            )}

            {/* 5. Lint & Seed Separation + Seed Recovery Silo */}
            {station.id === 'separator' && (
              <group>
                <mesh position={[-0.45, 1.7, 0]} castShadow>
                  <cylinderGeometry args={[0.5, 0.2, 1.8, 12]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.6} />
                </mesh>
                {/* Seed Recovery Silo */}
                <mesh position={[1.85, 1.55, 0]} castShadow>
                  <cylinderGeometry args={[0.85, 0.85, 2.8, 14]} />
                  <meshStandardMaterial color="#d97706" roughness={0.5} />
                </mesh>
                <mesh position={[1.85, 3.15, 0]} castShadow>
                  <coneGeometry args={[0.92, 0.55, 14]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.5} />
                </mesh>
              </group>
            )}

            {/* 6. Cotton Bale Formation */}
            {station.id === 'baler' && (
              <group>
                <mesh position={[-0.75, 1.35, 0]} castShadow>
                  <boxGeometry args={[0.25, 2.4, 1.4]} />
                  <meshStandardMaterial color="#475569" metalness={0.5} />
                </mesh>
                <mesh position={[0.75, 1.35, 0]} castShadow>
                  <boxGeometry args={[0.25, 2.4, 1.4]} />
                  <meshStandardMaterial color="#475569" metalness={0.5} />
                </mesh>
                <mesh ref={balerPressRef} position={[0, 1.5, 0]} castShadow>
                  <boxGeometry args={[1.35, 0.35, 1.2]} />
                  <meshStandardMaterial color="#0284c7" />
                </mesh>
                <mesh position={[0, 0.9, 0]} castShadow>
                  <boxGeometry args={[0.95, 0.75, 1.0]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.65} />
                </mesh>
              </group>
            )}

            {/* 7. Storage Warehouse */}
            {station.id === 'warehouse' && (
              <group>
                <mesh position={[0, 1.65, 0.3]} castShadow receiveShadow>
                  <boxGeometry args={[4.6, 3.1, 3.6]} />
                  <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
                </mesh>
                <mesh position={[0, 3.28, 0.3]} castShadow>
                  <boxGeometry args={[4.9, 0.2, 3.9]} />
                  <meshStandardMaterial color="#166534" roughness={0.5} />
                </mesh>
              </group>
            )}

            {showMarkers && (isSelected || isWalkthroughActive || station.id === 'sorter') && (
              <Html position={[0, 2.85, 0]} center zIndexRange={[10, 0]}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectEntity({ type: 'processing_station', id: station.id });
                  }}
                  className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold shadow-sm whitespace-nowrap ${
                    isSelected || isWalkthroughActive
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-200 bg-white/95 text-slate-800'
                  }`}
                >
                  {station.shortName} · {station.quantityAtStationKg.toFixed(0)} kg
                </button>
              </Html>
            )}
          </group>
        );
      })}

      {/* COMPOSTING & DISEASED RESIDUE SEGREGATION UNIT */}
      <group
        position={[compX, 0, compZ]}
        onClick={(e) => {
          e.stopPropagation();
          selectEntity({ type: 'compost_unit', id: 'compost-01' });
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[6.8, 0.12, 4.4]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
        </mesh>
        {/* Healthy Residue Shredder & Compost Bay */}
        <mesh position={[-1.5, 0.75, 0]} castShadow>
          <boxGeometry args={[2.4, 1.35, 2.6]} />
          <meshStandardMaterial color="#15803d" roughness={0.6} />
        </mesh>
        <mesh position={[-1.5, 1.5, 0]}>
          <sphereGeometry args={[0.8, 8, 6]} />
          <meshStandardMaterial color="#4a3728" roughness={0.95} />
        </mesh>
        {/* Diseased Residue Sealed Containment Bin */}
        <mesh position={[1.7, 0.75, 0]} castShadow>
          <boxGeometry args={[2.1, 1.35, 2.3]} />
          <meshStandardMaterial color="#b45309" roughness={0.5} />
        </mesh>
        <mesh position={[1.7, 1.48, 0]}>
          <boxGeometry args={[2.2, 0.14, 2.4]} />
          <meshStandardMaterial color="#dc2626" roughness={0.45} />
        </mesh>

        {isCompostSelected && (
          <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[3.9, 4.2, 4]} />
            <meshBasicMaterial color="#15803d" />
          </mesh>
        )}

        {showMarkers && (
          <Html position={[0, 2.4, 0]} center zIndexRange={[10, 0]}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                selectEntity({ type: 'compost_unit', id: 'compost-01' });
              }}
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold shadow-md whitespace-nowrap ${
                isCompostSelected
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-amber-200 bg-white/95 text-slate-800'
              }`}
            >
              ♻ Compost &amp; Residue Unit · {processing.compostedResidueKg.toFixed(1)} kg
            </button>
          </Html>
        )}
      </group>
    </group>
  );
};
