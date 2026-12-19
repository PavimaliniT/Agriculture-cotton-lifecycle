import React, { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BOLL_PROCESS_STAGES, SCENE_WORLD_BOUNDS } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';

// Shared static geometries & materials
const PUFF_GEO = new THREE.IcosahedronGeometry(0.11, 1);
const SMALL_PUFF_GEO = new THREE.IcosahedronGeometry(0.08, 1);
const SEED_GEO = new THREE.SphereGeometry(0.042, 7, 6);
const LEAF_GEO = new THREE.DodecahedronGeometry(0.055, 0);
const STEM_GEO = new THREE.CylinderGeometry(0.013, 0.016, 0.13, 5);
const ROLLER_GEO = new THREE.CylinderGeometry(0.095, 0.095, 0.84, 8);
const SLAT_GEO = new THREE.BoxGeometry(0.68, 0.028, 0.14);
const ARROW_SHAFT_GEO = new THREE.BoxGeometry(0.1, 0.03, 0.55);
const ARROW_HEAD_GEO = new THREE.ConeGeometry(0.14, 0.24, 4);

const MAT_RAW_COTTON = new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.92 });
const MAT_CLEAN_COTTON = new THREE.MeshStandardMaterial({ color: '#fafaf9', roughness: 0.84 });
const MAT_PURE_LINT = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.76 });
const MAT_SEED = new THREE.MeshStandardMaterial({ color: '#5c3d24', roughness: 0.78 });
const MAT_LEAF = new THREE.MeshStandardMaterial({ color: '#854d0e', roughness: 0.9 });
const MAT_STEM = new THREE.MeshStandardMaterial({ color: '#713f12', roughness: 0.92 });
const MAT_ROLLER = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.75, roughness: 0.25 });
const MAT_SLAT = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.65 });
const MAT_ARROW_FLOW = new THREE.MeshBasicMaterial({ color: '#059669' });
const MAT_ARROW_WASTE = new THREE.MeshBasicMaterial({ color: '#d97706' });
const MAT_ARROW_SEED = new THREE.MeshBasicMaterial({ color: '#b45309' });

type CottonClusterVariant = 'raw' | 'cleaned' | 'lint';

const CLUSTER_PUFF_OFFSETS: [number, number, number, number][] = [
  [0, 0.02, 0, 1.05],
  [0.09, 0.0, 0.05, 0.9],
  [-0.09, 0.01, 0.04, 0.92],
  [0.05, 0.04, -0.08, 0.85],
  [-0.06, -0.01, -0.07, 0.88],
  [0.01, 0.09, 0.01, 0.82],
];

const CottonClusterGroup: React.FC<{ variant: CottonClusterVariant; scale?: number }> = ({
  variant,
  scale = 1,
}) => {
  const mat =
    variant === 'raw'
      ? MAT_RAW_COTTON
      : variant === 'cleaned'
        ? MAT_CLEAN_COTTON
        : MAT_PURE_LINT;

  return (
    <group scale={scale}>
      {CLUSTER_PUFF_OFFSETS.map(([ox, oy, oz, s], idx) => (
        <mesh
          key={idx}
          geometry={idx >= 4 ? SMALL_PUFF_GEO : PUFF_GEO}
          material={mat}
          position={[ox, oy, oz]}
          scale={s}
        />
      ))}

      {variant === 'lint' && (
        <mesh geometry={PUFF_GEO} material={mat} position={[0, 0.06, -0.04]} scale={0.9} />
      )}

      {(variant === 'raw' || variant === 'cleaned') && (
        <>
          <mesh geometry={SEED_GEO} material={MAT_SEED} position={[0.07, 0.05, 0.07]} scale={[0.9, 1.35, 0.9]} />
          <mesh geometry={SEED_GEO} material={MAT_SEED} position={[-0.07, 0.04, -0.04]} scale={[0.9, 1.35, 0.9]} />
        </>
      )}

      {variant === 'raw' && (
        <>
          <mesh geometry={LEAF_GEO} material={MAT_LEAF} position={[0.04, 0.09, -0.04]} rotation={[0.4, 0.8, 0.2]} scale={[1.25, 0.3, 1.05]} />
          <mesh geometry={LEAF_GEO} material={MAT_LEAF} position={[-0.08, 0.07, 0.06]} rotation={[-0.3, 0.2, 0.5]} scale={[1.15, 0.28, 0.95]} />
          <mesh geometry={STEM_GEO} material={MAT_STEM} position={[0.02, 0.08, 0.08]} rotation={[0.8, 0.3, 1.1]} />
        </>
      )}
    </group>
  );
};

function makeNumberBadgeTexture(num: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#065f46';
    ctx.beginPath();
    ctx.arc(64, 64, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), 64, 68);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const StationNumberPlaque: React.FC<{ num: number; position: [number, number, number] }> = ({
  num,
  position,
}) => {
  const texture = useMemo(() => makeNumberBadgeTexture(num), [num]);
  return (
    <sprite position={position} scale={[0.58, 0.58, 0.58]}>
      <spriteMaterial map={texture} transparent />
    </sprite>
  );
};

const FlowArrowMarker: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  kind?: 'cotton' | 'waste' | 'seed';
}> = ({ position, rotationY = 0, kind = 'cotton' }) => {
  const mat =
    kind === 'waste' ? MAT_ARROW_WASTE : kind === 'seed' ? MAT_ARROW_SEED : MAT_ARROW_FLOW;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={ARROW_SHAFT_GEO} material={mat} position={[0, 0, -0.15]} />
      <mesh geometry={ARROW_HEAD_GEO} material={mat} position={[0, 0.01, 0.22]} rotation={[Math.PI / 2, Math.PI / 4, 0]} />
    </group>
  );
};

const BELT_MIN_Z = -13.6;
const BELT_MAX_Z = 10.8;
const BELT_LEN = BELT_MAX_Z - BELT_MIN_Z; // 24.4 m
const BELT_SLAT_COUNT = 24;
const ROLLER_Z_LIST = [-13.5, -10.5, -7.5, -4.5, -1.5, 1.5, 4.5, 7.5, 10.5];

const STAGE1_Z = [-13.5, -12.1, -10.8, -9.8]; // Raw cotton entering feeder -> pre-cleaner
const STAGE2_Z = [-9.2, -7.8, -6.2, -4.8, -3.2, -1.7, -0.2, 1.3]; // Cleaned cotton -> conditioner -> gin
const STAGE3_Z = [2.9, 4.4, 5.9, 7.4, 8.9, 10.1]; // Separated lint -> lint cleaner -> baler

export const ProcessingFacility3D: React.FC = () => {
  const processing = useEnvirobotStore((s) => s.processing);
  const processWalkthrough = useEnvirobotStore((s) => s.processWalkthrough);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const showMarkers = useEnvirobotStore((s) => s.activeLayers.hudMarkers);

  const walkthroughStationId = BOLL_PROCESS_STAGES[processWalkthrough.stageIndex]?.stationId;
  const activeStageStationId = processing.stations[processing.activeStageIndex]?.id;

  const hasMaterial = processing.conveyorPendingInputKg > 0;
  const isConveyorRunning = processing.processingStatus === 'running' && hasMaterial;

  // Accumulated paused/resumable conveyor phase (never jumps when Pause -> Resume is clicked)
  const conveyorTimeRef = useRef(0);

  const beltSlatRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rollerRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rawClusterRefs = useRef<(THREE.Group | null)[]>([]);
  const cleanClusterRefs = useRef<(THREE.Group | null)[]>([]);
  const lintClusterRefs = useRef<(THREE.Group | null)[]>([]);
  const debrisDropRefs = useRef<(THREE.Group | null)[]>([]);
  const seedChuteRefs = useRef<(THREE.Mesh | null)[]>([]);
  const airRingRefs = useRef<(THREE.Mesh | null)[]>([]);

  const hopperAugerRef = useRef<THREE.Mesh | null>(null);
  const preCleanerCylindersRef = useRef<(THREE.Mesh | null)[]>([]);
  const fineCleanerCylindersRef = useRef<(THREE.Mesh | null)[]>([]);
  const ginSawRef = useRef<THREE.Group | null>(null);
  const lintCleanerRollRef = useRef<THREE.Mesh | null>(null);
  const balerRamRef = useRef<THREE.Mesh | null>(null);
  const balerChargeRef = useRef<THREE.Group | null>(null);
  const formingBaleRef = useRef<THREE.Group | null>(null);

  const stationStateMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    processing.stations.forEach((st) => {
      map[st.id] =
        hasMaterial &&
        (processing.processingStatus === 'running' || st.operationalState === 'running');
    });
    return map;
  }, [processing.stations, processing.processingStatus, hasMaterial]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (processing.processingStatus === 'stopped' || !hasMaterial) {
      if (!hasMaterial) conveyorTimeRef.current = 0;
    }

    if (isConveyorRunning) {
      conveyorTimeRef.current += dt;
    }

    const t = conveyorTimeRef.current;
    const beltSpeedMps = 2.6;

    // Move visible conveyor cleats/slats + rotate conveyor rollers continuously in sync!
    beltSlatRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const zOffset = ((idx / BELT_SLAT_COUNT) * BELT_LEN + t * beltSpeedMps) % BELT_LEN;
      mesh.position.z = BELT_MIN_Z + zOffset;
    });

    if (isConveyorRunning) {
      rollerRefs.current.forEach((roller) => {
        if (roller) roller.rotation.x += dt * beltSpeedMps * 8.5;
      });
    }

    // Move fluffy raw, cleaned & separated lint clusters synchronously with belt only when material is present
    if (hasMaterial) {
      rawClusterRefs.current.forEach((grp, idx) => {
        if (!grp) return;
        const prog = (t * 0.25 + idx / STAGE1_Z.length) % 1;
        const z = -13.5 + prog * 4.0;
        const dropY = prog < 0.22 ? 1.52 - (prog / 0.22) * 0.62 : 0.9;
        grp.position.set(31.5 + Math.sin(idx * 2.1) * 0.14, dropY, z);
      });

      cleanClusterRefs.current.forEach((grp, idx) => {
        if (!grp) return;
        const prog = (t * 0.13 + idx / STAGE2_Z.length) % 1;
        const z = -9.5 + prog * 12.0;
        grp.position.set(31.5 + Math.cos(idx * 1.7) * 0.12, 0.9, z);
      });

      lintClusterRefs.current.forEach((grp, idx) => {
        if (!grp) return;
        const prog = (t * 0.18 + idx / STAGE3_Z.length) % 1;
        const z = 2.6 + prog * 7.8;
        const y = prog < 0.2 ? 1.48 - (prog / 0.2) * 0.54 : 0.94;
        grp.position.set(31.5 + Math.sin(idx * 1.9) * 0.1, y, z);
      });

      // Leaves & stems separating downward at Pre-Cleaner, Fine Cleaner, Lint Cleaner
      const wasteZPositions = [-9.5, -5.5, 6.5];
      debrisDropRefs.current.forEach((grp, idx) => {
        if (!grp) return;
        const dropProg = (t * 0.55 + idx * 0.33) % 1;
        grp.position.set(
          31.05 - dropProg * 1.05,
          1.15 - dropProg * 0.62,
          wasteZPositions[idx] + Math.sin(t * 4 + idx) * 0.06
        );
      });

      // Separate cottonseeds tumbling down the +X seed recovery chute at Station 5
      seedChuteRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const prog = (t * 0.45 + idx * 0.2) % 1;
        mesh.position.set(
          32.2 + prog * 1.45,
          1.15 - prog * 0.58,
          2.5 + Math.sin(idx * 3.1) * 0.12
        );
      });
    }

    // Machine-specific mechanical animations
    if (stationStateMap['conditioning']) {
      airRingRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const flow = (t * 0.65 + idx * 0.5) % 1;
        mesh.position.y = 1.92 - flow * 0.95;
        mesh.scale.setScalar(0.85 + flow * 0.3);
      });
    }

    if (stationStateMap['hopper'] && hopperAugerRef.current) {
      hopperAugerRef.current.rotation.y += dt * 2.6;
    }
    if (stationStateMap['pre_cleaner']) {
      preCleanerCylindersRef.current.forEach((cyl, i) => {
        if (cyl) cyl.rotation.y += dt * (i % 2 === 0 ? 3.8 : -3.8);
      });
    }
    if (stationStateMap['fine_cleaner']) {
      fineCleanerCylindersRef.current.forEach((cyl, i) => {
        if (cyl) cyl.rotation.y += dt * (i % 2 === 0 ? 4.6 : -4.6);
      });
    }
    if (stationStateMap['gin'] && ginSawRef.current) {
      ginSawRef.current.rotation.x += dt * 5.6;
    }
    if (stationStateMap['lint_cleaner'] && lintCleanerRollRef.current) {
      lintCleanerRollRef.current.rotation.z += dt * 4.8;
    }
    if (stationStateMap['baler']) {
      const cycle = (Math.sin(t * 1.8) + 1) * 0.5;
      if (balerRamRef.current) {
        balerRamRef.current.position.y = 1.95 - cycle * 0.62;
      }
      if (balerChargeRef.current) {
        balerChargeRef.current.scale.y = 1.25 - cycle * 0.52;
      }
      if (formingBaleRef.current) {
        formingBaleRef.current.position.z = 11.3 + cycle * 1.2;
      }
    }
  });

  const [compX, , compZ] = SCENE_WORLD_BOUNDS.compostUnitPosition;
  const isCompostSelected = selectedEntity?.type === 'compost_unit';

  return (
    <group name="phase-2c-cotton-processing-factory">
      {/* Factory Floor Concrete Pad (x=31.5, z=-15.5..17.5) */}
      <mesh position={[31.5, 0.06, 0.8]} receiveShadow>
        <boxGeometry args={[8.8, 0.12, 34.5]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>
      <mesh position={[27.2, 0.13, 0.8]}>
        <boxGeometry args={[0.14, 0.04, 34.2]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>
      <mesh position={[35.8, 0.13, 0.8]}>
        <boxGeometry args={[0.14, 0.04, 34.2]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>

      {/* Main Continuous Conveyor Bed Frame (Stations 1 -> 7) */}
      <mesh position={[31.5, 0.64, -1.4]} castShadow receiveShadow>
        <boxGeometry args={[0.96, 0.14, BELT_LEN + 0.6]} />
        <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[31.5, 0.72, -1.4]}>
        <boxGeometry args={[0.72, 0.03, BELT_LEN]} />
        <meshStandardMaterial color="#1e293b" roughness={0.78} />
      </mesh>

      {/* Rotating Conveyor Drive & Idler Rollers */}
      {ROLLER_Z_LIST.map((rz, idx) => (
        <mesh
          key={`roller-${rz}`}
          ref={(el) => {
            rollerRefs.current[idx] = el;
          }}
          geometry={ROLLER_GEO}
          material={MAT_ROLLER}
          position={[31.5, 0.65, rz]}
          rotation={[0, 0, Math.PI / 2]}
        />
      ))}

      {/* Scrolling Conveyor Belt Slats / Cleats */}
      {Array.from({ length: BELT_SLAT_COUNT }).map((_, idx) => (
        <mesh
          key={`slat-${idx}`}
          ref={(el) => {
            beltSlatRefs.current[idx] = el;
          }}
          geometry={SLAT_GEO}
          material={MAT_SLAT}
          position={[31.5, 0.75, BELT_MIN_Z + (idx / BELT_SLAT_COUNT) * BELT_LEN]}
        />
      ))}

      {/* Conveyor Support Legs */}
      {[-12, -7.5, -3.5, 0.5, 4.5, 8.5].map((legZ) => (
        <mesh key={`leg-${legZ}`} position={[31.5, 0.34, legZ]}>
          <boxGeometry args={[0.8, 0.56, 0.12]} />
          <meshStandardMaterial color="#475569" metalness={0.4} />
        </mesh>
      ))}

      {/* Directional Flow Arrows Between Processing Stations */}
      {[-11.5, -7.5, -3.5, 0.5, 4.5, 8.5, 12.5].map((arrowZ) => (
        <FlowArrowMarker key={`flow-${arrowZ}`} position={[32.45, 0.15, arrowZ]} />
      ))}

      {/* Cotton, Waste & Seed Streams ONLY appear after harvested cotton (or demo input) is loaded! */}
      {hasMaterial && (
        <>
          {STAGE1_Z.map((z, idx) => (
            <group
              key={`raw-cluster-${idx}`}
              ref={(el) => {
                rawClusterRefs.current[idx] = el;
              }}
              position={[31.5, 0.9, z]}
            >
              <CottonClusterGroup variant="raw" scale={1.1} />
            </group>
          ))}

          {STAGE2_Z.map((z, idx) => (
            <group
              key={`clean-cluster-${idx}`}
              ref={(el) => {
                cleanClusterRefs.current[idx] = el;
              }}
              position={[31.5, 0.9, z]}
            >
              <CottonClusterGroup variant="cleaned" scale={1.08} />
            </group>
          ))}

          {STAGE3_Z.map((z, idx) => (
            <group
              key={`lint-cluster-${idx}`}
              ref={(el) => {
                lintClusterRefs.current[idx] = el;
              }}
              position={[31.5, 0.94, z]}
            >
              <CottonClusterGroup variant="lint" scale={1.12} />
            </group>
          ))}

          {[-9.5, -5.5, 6.5].map((wasteZ, idx) => (
            <group
              key={`debris-drop-${idx}`}
              ref={(el) => {
                debrisDropRefs.current[idx] = el;
              }}
              position={[30.2, 0.75, wasteZ]}
            >
              <mesh geometry={LEAF_GEO} material={MAT_LEAF} position={[0.05, 0.04, 0.04]} scale={[1.4, 0.35, 1.2]} />
              <mesh geometry={LEAF_GEO} material={MAT_LEAF} position={[-0.06, 0, -0.05]} rotation={[0.5, 0.7, 0.2]} scale={[1.3, 0.32, 1.1]} />
              <mesh geometry={STEM_GEO} material={MAT_STEM} position={[0, 0.02, 0.02]} rotation={[0.8, 0.2, 1.0]} />
            </group>
          ))}

          {[0, 1, 2, 3, 4].map((idx) => (
            <mesh
              key={`seed-flow-${idx}`}
              ref={(el) => {
                seedChuteRefs.current[idx] = el;
              }}
              geometry={SEED_GEO}
              material={MAT_SEED}
              position={[32.55 + idx * 0.22, 1.02 - idx * 0.09, 2.5]}
              scale={[1.15, 1.5, 1.15]}
            />
          ))}
        </>
      )}

      {/* 8 Interactive Processing & Storage Stations */}
      {processing.stations.map((station) => {
        const isSelected =
          (selectedEntity?.type === 'processing_station' && selectedEntity.id === station.id) ||
          processing.selectedStationId === station.id;
        const isActiveStage =
          walkthroughStationId === station.id ||
          (isConveyorRunning && activeStageStationId === station.id);
        const isStationRunning = stationStateMap[station.id];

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
            {(isSelected || isActiveStage) && (
              <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.65, 1.95, 28]} />
                <meshBasicMaterial color={isActiveStage ? '#0284c7' : '#059669'} />
              </mesh>
            )}

            <StationNumberPlaque num={station.stationNumber} position={[0, 2.95, 0]} />

            {/* STAGE 1: COTTON FEEDING HOPPER */}
            {station.id === 'hopper' && (
              <group>
                {[
                  [-0.95, 0.75, -0.75],
                  [0.95, 0.75, -0.75],
                  [-0.95, 0.75, 0.75],
                  [0.95, 0.75, 0.75],
                ].map((pos, i) => (
                  <mesh key={i} position={pos as [number, number, number]}>
                    <boxGeometry args={[0.12, 1.5, 0.12]} />
                    <meshStandardMaterial color="#475569" metalness={0.5} />
                  </mesh>
                ))}
                <mesh position={[0, 1.75, 0]} castShadow>
                  <cylinderGeometry args={[1.35, 0.55, 1.35, 4]} />
                  <meshStandardMaterial color="#64748b" metalness={0.55} roughness={0.35} />
                </mesh>
                <mesh ref={hopperAugerRef} position={[0, 2.38, 0]}>
                  <cylinderGeometry args={[0.12, 0.12, 1.6, 8]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.7} />
                </mesh>
                {/* Raw cotton inside hopper appears strictly once cotton has been transferred */}
                {hasMaterial &&
                  [
                    [-0.3, 2.25, -0.2],
                    [0.32, 2.28, 0.18],
                    [0, 2.35, 0],
                    [-0.22, 2.24, 0.28],
                    [0.25, 2.22, -0.26],
                  ].map((p, i) => (
                    <group key={i} position={p as [number, number, number]}>
                      <CottonClusterGroup variant="raw" scale={1.35} />
                    </group>
                  ))}
                <mesh position={[0, 1.0, 0.55]} rotation={[0.35, 0, 0]}>
                  <boxGeometry args={[0.78, 0.12, 0.85]} />
                  <meshStandardMaterial color="#475569" metalness={0.5} />
                </mesh>
              </group>
            )}

            {/* STAGE 2: COARSE CLEANING */}
            {station.id === 'pre_cleaner' && (
              <group>
                <mesh position={[0, 1.35, 0]} castShadow>
                  <boxGeometry args={[1.95, 1.55, 2.2]} />
                  <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.4} transparent opacity={0.35} />
                </mesh>
                {[
                  [-0.92, 1.35, -1.04],
                  [0.92, 1.35, -1.04],
                  [-0.92, 1.35, 1.04],
                  [0.92, 1.35, 1.04],
                ].map((pos, i) => (
                  <mesh key={i} position={pos as [number, number, number]}>
                    <boxGeometry args={[0.14, 1.65, 0.14]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.6} />
                  </mesh>
                ))}
                {[-0.55, 0, 0.55].map((cz, i) => (
                  <mesh
                    key={i}
                    ref={(el) => {
                      preCleanerCylindersRef.current[i] = el;
                    }}
                    position={[0, 1.48, cz]}
                    rotation={[0, 0, Math.PI / 2]}
                  >
                    <cylinderGeometry args={[0.26, 0.26, 1.55, 10]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
                  </mesh>
                ))}
                {[-0.4, -0.15, 0.1, 0.35].map((gz, i) => (
                  <mesh key={`grid-${i}`} position={[0, 1.08, gz]}>
                    <boxGeometry args={[1.6, 0.04, 0.05]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
                  </mesh>
                ))}
                <mesh position={[-1.05, 0.95, 0]} rotation={[0, 0, 0.65]}>
                  <boxGeometry args={[0.9, 0.08, 0.85]} />
                  <meshStandardMaterial color="#92400e" roughness={0.7} />
                </mesh>
                <FlowArrowMarker position={[-1.2, 0.2, 0]} rotationY={-Math.PI / 2} kind="waste" />
                <mesh position={[-1.95, 0.48, 0]} castShadow>
                  <boxGeometry args={[1.05, 0.82, 1.25]} />
                  <meshStandardMaterial color="#78350f" roughness={0.8} />
                </mesh>
                {hasMaterial && (
                  <mesh position={[-1.95, 0.92, 0]} scale={[1.2, 0.45, 1.2]}>
                    <dodecahedronGeometry args={[0.35, 0]} />
                    <meshStandardMaterial color="#854d0e" roughness={0.95} />
                  </mesh>
                )}
              </group>
            )}

            {/* STAGE 3: FINE CLEANING */}
            {station.id === 'fine_cleaner' && (
              <group>
                <mesh position={[0, 1.38, 0]} castShadow>
                  <boxGeometry args={[1.85, 1.5, 2.05]} />
                  <meshStandardMaterial color="#0369a1" metalness={0.35} roughness={0.35} transparent opacity={0.32} />
                </mesh>
                <mesh position={[0, 2.15, 0]}>
                  <boxGeometry args={[1.95, 0.14, 2.12]} />
                  <meshStandardMaterial color="#0284c7" roughness={0.4} />
                </mesh>
                {[-0.4, 0.4].map((rz, i) => (
                  <mesh
                    key={i}
                    ref={(el) => {
                      fineCleanerCylindersRef.current[i] = el;
                    }}
                    position={[0, 1.45, rz]}
                    rotation={[0, 0, Math.PI / 2]}
                  >
                    <cylinderGeometry args={[0.32, 0.32, 1.45, 14]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.25} />
                  </mesh>
                ))}
                <mesh position={[0, 1.05, 0]}>
                  <boxGeometry args={[1.45, 0.05, 1.6]} />
                  <meshStandardMaterial color="#64748b" wireframe />
                </mesh>
                <FlowArrowMarker position={[-1.2, 0.2, 0]} rotationY={-Math.PI / 2} kind="waste" />
                <mesh position={[-1.95, 0.45, 0]} castShadow>
                  <boxGeometry args={[1.0, 0.78, 1.2]} />
                  <meshStandardMaterial color="#b45309" roughness={0.75} />
                </mesh>
                {hasMaterial && (
                  <mesh position={[-1.95, 0.86, 0]} scale={[1.1, 0.35, 1.1]}>
                    <dodecahedronGeometry args={[0.3, 0]} />
                    <meshStandardMaterial color="#a16207" roughness={0.9} />
                  </mesh>
                )}
              </group>
            )}

            {/* STAGE 4: MOISTURE CONDITIONING */}
            {station.id === 'conditioning' && (
              <group>
                <mesh position={[0, 1.45, 0]}>
                  <boxGeometry args={[2.0, 1.65, 2.2]} />
                  <meshStandardMaterial color="#bae6fd" transparent opacity={0.28} roughness={0.2} />
                </mesh>
                <mesh position={[0, 2.34, 0]} castShadow>
                  <boxGeometry args={[2.1, 0.2, 2.3]} />
                  <meshStandardMaterial color="#475569" metalness={0.5} />
                </mesh>
                {[-0.55, 0.55].map((dz, i) => (
                  <mesh key={i} position={[0.75, 2.05, dz]} rotation={[0, 0, Math.PI / 6]}>
                    <cylinderGeometry args={[0.18, 0.18, 0.95, 10]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.6} />
                  </mesh>
                ))}
                {[0, 1].map((idx) => (
                  <mesh
                    key={idx}
                    ref={(el) => {
                      airRingRefs.current[idx] = el;
                    }}
                    position={[0, 1.5 - idx * 0.3, 0]}
                    rotation={[Math.PI / 2, 0, 0]}
                  >
                    <torusGeometry args={[0.55, 0.035, 6, 18]} />
                    <meshBasicMaterial color={isStationRunning ? '#38bdf8' : '#94a3b8'} />
                  </mesh>
                ))}
                <mesh position={[1.05, 1.45, 0]}>
                  <boxGeometry args={[0.12, 0.55, 0.95]} />
                  <meshStandardMaterial color="#0f172a" />
                </mesh>
              </group>
            )}

            {/* STAGE 5: GINNING */}
            {station.id === 'gin' && (
              <group>
                <mesh position={[0, 1.45, 0]}>
                  <boxGeometry args={[2.15, 1.85, 2.25]} />
                  <meshStandardMaterial color="#dcfce7" transparent opacity={0.26} roughness={0.2} />
                </mesh>
                <mesh position={[0, 2.42, 0]} castShadow>
                  <boxGeometry args={[2.22, 0.18, 2.32]} />
                  <meshStandardMaterial color="#15803d" roughness={0.45} />
                </mesh>
                <group ref={ginSawRef} position={[0, 1.42, 0]}>
                  <mesh rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.08, 0.08, 1.7, 10]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.8} />
                  </mesh>
                  {[-0.6, -0.35, -0.1, 0.15, 0.4, 0.65].map((sx, idx) => (
                    <mesh key={idx} position={[sx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                      <cylinderGeometry args={[0.42, 0.42, 0.04, 16]} />
                      <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
                    </mesh>
                  ))}
                </group>
                {[-0.5, -0.25, 0, 0.25, 0.5].map((rx, idx) => (
                  <mesh key={idx} position={[rx, 1.25, -0.38]} rotation={[0.45, 0, 0]}>
                    <boxGeometry args={[0.05, 0.72, 0.05]} />
                    <meshStandardMaterial color="#475569" metalness={0.7} />
                  </mesh>
                ))}
                <mesh position={[0, 1.52, 1.25]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.32, 0.36, 0.9, 10]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.5} transparent opacity={0.5} />
                </mesh>
                <mesh position={[1.55, 0.95, 0]} rotation={[0, 0, -0.45]}>
                  <boxGeometry args={[1.65, 0.1, 0.68]} />
                  <meshStandardMaterial color="#b45309" metalness={0.35} />
                </mesh>
                <FlowArrowMarker position={[1.55, 0.2, 0]} rotationY={Math.PI / 2} kind="seed" />
                <mesh position={[2.65, 0.85, 0]} castShadow>
                  <cylinderGeometry args={[0.78, 0.72, 1.55, 14]} />
                  <meshStandardMaterial color="#d97706" roughness={0.5} />
                </mesh>
                {hasMaterial && (
                  <mesh position={[2.65, 1.55, 0]} scale={[1, 0.45, 1]}>
                    <sphereGeometry args={[0.65, 10, 8]} />
                    <meshStandardMaterial color="#5c3d24" roughness={0.88} />
                  </mesh>
                )}
              </group>
            )}

            {/* STAGE 6: LINT CLEANING */}
            {station.id === 'lint_cleaner' && (
              <group>
                <mesh position={[0, 1.4, 0]}>
                  <boxGeometry args={[1.85, 1.55, 2.0]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.3} roughness={0.25} />
                </mesh>
                <mesh position={[0, 2.22, 0]} castShadow>
                  <boxGeometry args={[1.95, 0.16, 2.1]} />
                  <meshStandardMaterial color="#0f766e" roughness={0.4} />
                </mesh>
                <mesh ref={lintCleanerRollRef} position={[0, 1.42, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.45, 0.45, 1.4, 14]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.5} />
                </mesh>
                <FlowArrowMarker position={[-1.2, 0.2, 0]} rotationY={-Math.PI / 2} kind="waste" />
                <mesh position={[-1.95, 0.44, 0]} castShadow>
                  <boxGeometry args={[0.95, 0.76, 1.15]} />
                  <meshStandardMaterial color="#a16207" roughness={0.75} />
                </mesh>
              </group>
            )}

            {/* STAGE 7: BALE FORMATION */}
            {station.id === 'baler' && (
              <group>
                <mesh position={[-0.85, 1.45, 0]} castShadow>
                  <boxGeometry args={[0.24, 2.65, 1.55]} />
                  <meshStandardMaterial color="#334155" metalness={0.55} />
                </mesh>
                <mesh position={[0.85, 1.45, 0]} castShadow>
                  <boxGeometry args={[0.24, 2.65, 1.55]} />
                  <meshStandardMaterial color="#334155" metalness={0.55} />
                </mesh>
                <mesh position={[0, 2.7, 0]} castShadow>
                  <boxGeometry args={[2.0, 0.24, 1.65]} />
                  <meshStandardMaterial color="#1e293b" metalness={0.6} />
                </mesh>
                <mesh ref={balerRamRef} position={[0, 1.95, 0]} castShadow>
                  <boxGeometry args={[1.38, 0.34, 1.25]} />
                  <meshStandardMaterial color="#0284c7" roughness={0.35} />
                </mesh>
                {hasMaterial && (
                  <>
                    <group ref={balerChargeRef} position={[0, 1.05, 0]}>
                      <mesh position={[0, 0, 0]}>
                        <boxGeometry args={[1.18, 0.65, 1.05]} />
                        <meshStandardMaterial color="#ffffff" roughness={0.78} />
                      </mesh>
                      {[-0.32, 0, 0.32].map((bx, i) => (
                        <mesh key={i} position={[bx, 0, 0]}>
                          <boxGeometry args={[0.04, 0.67, 1.08]} />
                          <meshStandardMaterial color="#0f172a" />
                        </mesh>
                      ))}
                    </group>
                    <group ref={formingBaleRef} position={[0, 0.72, 1.5]}>
                      <mesh>
                        <boxGeometry args={[0.92, 0.68, 0.98]} />
                        <meshStandardMaterial color="#ffffff" roughness={0.75} />
                      </mesh>
                      <mesh position={[0, 0, 0.5]}>
                        <boxGeometry args={[0.42, 0.22, 0.02]} />
                        <meshStandardMaterial color="#059669" />
                      </mesh>
                    </group>
                  </>
                )}
              </group>
            )}

            {/* OUTPUT BAY: COMPLETED COTTON BALES */}
            {station.id === 'storage' && (
              <group>
                <mesh position={[0, 3.25, 0.3]} castShadow>
                  <boxGeometry args={[5.2, 0.22, 4.2]} />
                  <meshStandardMaterial color="#166534" roughness={0.5} />
                </mesh>
                {[
                  [-2.35, 1.62, -1.6],
                  [2.35, 1.62, -1.6],
                  [-2.35, 1.62, 2.2],
                  [2.35, 1.62, 2.2],
                ].map((pos, i) => (
                  <mesh key={i} position={pos as [number, number, number]}>
                    <boxGeometry args={[0.18, 3.15, 0.18]} />
                    <meshStandardMaterial color="#475569" metalness={0.5} />
                  </mesh>
                ))}
                <mesh position={[0, 1.55, 0.8]}>
                  <boxGeometry args={[4.4, 0.08, 1.8]} />
                  <meshStandardMaterial color="#64748b" metalness={0.6} />
                </mesh>
                {hasMaterial &&
                  [
                    [-1.25, 0.48, 0.8],
                    [0, 0.48, 0.8],
                    [1.25, 0.48, 0.8],
                  ]
                    .slice(0, Math.max(1, Math.min(3, processing.balesFormedCount)))
                    .map((pos, i) => (
                      <group key={i} position={pos as [number, number, number]}>
                        <mesh castShadow>
                          <boxGeometry args={[0.98, 0.72, 1.15]} />
                          <meshStandardMaterial color="#ffffff" roughness={0.78} />
                        </mesh>
                        {[-0.25, 0.25].map((sx, si) => (
                          <mesh key={si} position={[sx, 0, 0]}>
                            <boxGeometry args={[0.04, 0.74, 1.18]} />
                            <meshStandardMaterial color="#0f172a" />
                          </mesh>
                        ))}
                        <mesh position={[0, 0.05, 0.59]}>
                          <boxGeometry args={[0.45, 0.2, 0.02]} />
                          <meshStandardMaterial color="#059669" />
                        </mesh>
                      </group>
                    ))}
              </group>
            )}

            {(showMarkers || isSelected || isActiveStage) && (
              <Html position={[0, 3.55, 0]} center zIndexRange={[10, 0]}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectEntity({ type: 'processing_station', id: station.id });
                  }}
                  className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold shadow-sm whitespace-nowrap ${
                    isSelected || isActiveStage
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-200 bg-white/95 text-slate-800'
                  }`}
                >
                  {station.shortName} ·{' '}
                  {hasMaterial ? `${station.outputKg.toFixed(0)} kg` : 'Waiting'}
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
        <mesh position={[-1.5, 0.75, 0]} castShadow>
          <boxGeometry args={[2.4, 1.35, 2.6]} />
          <meshStandardMaterial color="#15803d" roughness={0.6} />
        </mesh>
        <mesh position={[-1.5, 1.5, 0]}>
          <sphereGeometry args={[0.8, 8, 6]} />
          <meshStandardMaterial color="#4a3728" roughness={0.95} />
        </mesh>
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
