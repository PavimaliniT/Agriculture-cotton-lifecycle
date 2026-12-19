import React, { useEffect, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { AutonomousRobot } from '../../types';

const ROLE_COLORS: Record<AutonomousRobot['role'], string> = {
  harvester: '#10b981',
  weeder: '#06b6d4',
  sprayer: '#f59e0b',
  scout: '#a855f7',
};

// Shared static geometries & materials (no per-frame / per-render allocation)
const CHASSIS_GEO = new THREE.BoxGeometry(0.92, 0.36, 1.35);
const DECK_GEO = new THREE.BoxGeometry(0.78, 0.1, 1.1);
const LIDAR_GEO = new THREE.CylinderGeometry(0.1, 0.1, 0.12, 10);
const WHEEL_GEO = new THREE.CylinderGeometry(0.22, 0.22, 0.18, 12);
const WHEEL_HUB_GEO = new THREE.BoxGeometry(0.2, 0.06, 0.32);
const SELECTION_RING_GEO = new THREE.RingGeometry(1.0, 1.18, 24);
const HOPPER_FRAME_GEO = new THREE.BoxGeometry(0.76, 0.38, 0.7);
const ARM_LINK_GEO = new THREE.BoxGeometry(0.08, 0.44, 0.08);
const JAW_GEO = new THREE.BoxGeometry(0.035, 0.12, 0.06);
const BOLL_PUFF_GEO = new THREE.IcosahedronGeometry(0.068, 1);

const CHASSIS_MAT = new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.25, roughness: 0.4 });
const WHEEL_MAT = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.9 });
const HUB_MAT = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.6 });
const LIDAR_MAT = new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0ea5e9', emissiveIntensity: 0.55 });
const ARM_MAT = new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.5, roughness: 0.35 });
const FOREARM_MAT = new THREE.MeshStandardMaterial({ color: '#38bdf8', metalness: 0.45, roughness: 0.35 });
const GRIPPER_MAT = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65 });
const COTTON_BALL_MAT = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 });
const HOPPER_WIRE_MAT = new THREE.MeshStandardMaterial({ color: '#334155', wireframe: true });

interface RobotActorProps {
  robot: AutonomousRobot;
  isSelected: boolean;
  showMarkers: boolean;
  showPaths: boolean;
  onSelect: () => void;
}

const RobotActor: React.FC<RobotActorProps> = ({
  robot,
  isSelected,
  showMarkers,
  showPaths,
  onSelect,
}) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const armBaseRef = useRef<THREE.Group | null>(null);
  const forearmRef = useRef<THREE.Group | null>(null);
  const leftJawRef = useRef<THREE.Mesh | null>(null);
  const rightJawRef = useRef<THREE.Mesh | null>(null);
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const initializedRef = useRef(false);
  const targetVec = useRef(new THREE.Vector3(...robot.position));

  const accent = ROLE_COLORS[robot.role];
  const isPicking = robot.state === 'selective_picking' || robot.armPhase !== 'idle';
  const isScanning = robot.state === 'scanning_plant' || robot.armPhase === 'scanning';
  const hopperFill = Math.max(
    0.08,
    Math.min(1, robot.payloadKg / Math.max(1, robot.payloadMaxKg))
  );

  // Set initial transform once on mount — NEVER pass position/rotation props on <group> or React re-renders overwrite useFrame!
  useEffect(() => {
    if (!initializedRef.current && groupRef.current) {
      groupRef.current.position.set(...robot.position);
      groupRef.current.rotation.set(0, robot.headingRad, 0);
      initializedRef.current = true;
    }
  }, []);

  useFrame((_, delta) => {
    targetVec.current.set(...robot.position);
    const alpha = Math.min(1, delta * 12);

    if (groupRef.current) {
      groupRef.current.position.lerp(targetVec.current, alpha);

      let diff = robot.headingRad - groupRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      groupRef.current.rotation.y += diff * alpha;
    }

    // Rotate wheels smoothly while moving
    if (robot.speedMs > 0.05) {
      wheelRefs.current.forEach((w) => {
        if (w) w.rotation.x += delta * robot.speedMs * 5.2;
      });
    }

    // Rotate & articulate robotic arm toward selected boll or rear hopper
    if (armBaseRef.current) {
      const targetYaw = robot.armYawRad ?? 0;
      armBaseRef.current.rotation.y = THREE.MathUtils.lerp(
        armBaseRef.current.rotation.y,
        targetYaw,
        Math.min(1, delta * 8)
      );
      const targetTilt = THREE.MathUtils.lerp(-0.92, 0.28, robot.armHeight);
      armBaseRef.current.rotation.z = THREE.MathUtils.lerp(
        armBaseRef.current.rotation.z,
        targetTilt,
        Math.min(1, delta * 8)
      );
    }

    if (forearmRef.current) {
      const ext = robot.armExtensionPct ?? 0;
      const targetDist = 0.22 + ext * 0.42;
      forearmRef.current.position.x = THREE.MathUtils.lerp(
        forearmRef.current.position.x,
        -targetDist,
        Math.min(1, delta * 9)
      );
    }

    // Open / close gripper jaws visibly
    const openAmt = 0.03 + (robot.gripperOpenPct ?? 0.5) * 0.065;
    if (leftJawRef.current) {
      leftJawRef.current.position.z = THREE.MathUtils.lerp(
        leftJawRef.current.position.z,
        openAmt,
        Math.min(1, delta * 12)
      );
    }
    if (rightJawRef.current) {
      rightJawRef.current.position.z = THREE.MathUtils.lerp(
        rightJawRef.current.position.z,
        -openAmt,
        Math.min(1, delta * 12)
      );
    }
  });

  return (
    <>
      {showPaths && robot.state === 'patrolling' && (
        <mesh
          position={[robot.patrolCenter[0], 0.165, robot.patrolCenter[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[robot.patrolRadius[0] * 0.95, robot.patrolRadius[0] * 1.0, 32]} />
          <meshBasicMaterial color={accent} transparent opacity={0.22} />
        </mesh>
      )}

      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Main Chassis */}
        <mesh geometry={CHASSIS_GEO} material={CHASSIS_MAT} position={[0, 0.45, 0]} castShadow />

        {/* Top Sensor Deck & Accent Strip */}
        <mesh geometry={DECK_GEO} position={[0, 0.66, 0]} castShadow>
          <meshStandardMaterial color={accent} roughness={0.4} />
        </mesh>

        {/* Front LiDAR Puck */}
        <mesh geometry={LIDAR_GEO} material={LIDAR_MAT} position={[0, 0.78, 0.44]} />

        {robot.role === 'harvester' && (
          <>
            <mesh position={[0, 0.38, 0.78]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.18, 0.18, 0.95, 10]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.7} />
            </mesh>

            {/* Articulated Multi-Joint Picking Arm, Extending Forearm & Moving Jaws */}
            <group ref={armBaseRef} position={[-0.36, 0.72, 0.38]}>
              <mesh
                geometry={ARM_LINK_GEO}
                material={ARM_MAT}
                position={[-0.14, 0.16, 0]}
                rotation={[0, 0, 0.62]}
                castShadow
              />

              {/* Extending Forearm + Gripper Wrist */}
              <group ref={forearmRef} position={[-0.24, 0.28, 0]}>
                <mesh
                  geometry={ARM_LINK_GEO}
                  material={FOREARM_MAT}
                  position={[0, 0, 0]}
                  rotation={[0, 0, 1.3]}
                  scale={[0.8, 0.75, 0.8]}
                />

                {/* Animated Opening / Closing Jaws */}
                <mesh
                  ref={leftJawRef}
                  geometry={JAW_GEO}
                  material={GRIPPER_MAT}
                  position={[-0.18, -0.04, 0.05]}
                />
                <mesh
                  ref={rightJawRef}
                  geometry={JAW_GEO}
                  material={GRIPPER_MAT}
                  position={[-0.18, -0.04, -0.05]}
                />

                {/* Fluffy Multi-Puff Harvested Cotton Boll Inside Gripper */}
                {robot.gripperHoldingBoll && (
                  <group position={[-0.2, -0.04, 0]}>
                    <mesh geometry={BOLL_PUFF_GEO} material={COTTON_BALL_MAT} position={[0, 0.02, 0]} />
                    <mesh geometry={BOLL_PUFF_GEO} material={COTTON_BALL_MAT} position={[0.04, -0.01, 0.03]} scale={0.85} />
                    <mesh geometry={BOLL_PUFF_GEO} material={COTTON_BALL_MAT} position={[-0.03, 0, -0.03]} scale={0.88} />
                  </group>
                )}
              </group>
            </group>

            {(isScanning || isPicking) && (
              <mesh position={[-0.6, 0.65, 0.3]} rotation={[0, 0, Math.PI / 2.4]}>
                <coneGeometry args={[0.3, 0.82, 12, 1, true]} />
                <meshBasicMaterial
                  color={isPicking ? '#10b981' : '#06b6d4'}
                  transparent
                  opacity={0.32}
                  depthWrite={false}
                />
              </mesh>
            )}

            {/* Rear Hopper Cage + Fluffy Accumulated White Cotton Load */}
            <mesh geometry={HOPPER_FRAME_GEO} material={HOPPER_WIRE_MAT} position={[0, 0.86, -0.22]} />
            <mesh position={[0, 0.68 + hopperFill * 0.18, -0.22]}>
              <boxGeometry args={[0.7, Math.max(0.05, hopperFill * 0.34), 0.64]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.75} />
            </mesh>
            {robot.bollsPickedSession > 0 && (
              <group position={[0, 0.88, -0.22]}>
                <mesh geometry={BOLL_PUFF_GEO} material={COTTON_BALL_MAT} position={[-0.14, 0, -0.1]} scale={1.3} />
                <mesh geometry={BOLL_PUFF_GEO} material={COTTON_BALL_MAT} position={[0.14, 0.02, 0.08]} scale={1.25} />
                <mesh geometry={BOLL_PUFF_GEO} material={COTTON_BALL_MAT} position={[0, 0.04, 0]} scale={1.4} />
              </group>
            )}
          </>
        )}

        {robot.role === 'weeder' && (
          <mesh position={[0, 0.84, 0.35]}>
            <cylinderGeometry args={[0.14, 0.18, 0.28, 10]} />
            <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.4} />
          </mesh>
        )}

        {robot.role === 'sprayer' && (
          <>
            <mesh position={[-0.3, 0.82, -0.1]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.7, 10]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.4} />
            </mesh>
            <mesh position={[0.3, 0.82, -0.1]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.7, 10]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.4} />
            </mesh>
          </>
        )}

        {/* 4 Rotating Drive Wheels with Visible Tread Hubs */}
        {[
          [-0.52, 0.22, 0.45],
          [0.52, 0.22, 0.45],
          [-0.52, 0.22, -0.45],
          [0.52, 0.22, -0.45],
        ].map(([wx, wy, wz], i) => (
          <group
            key={i}
            ref={(el) => {
              wheelRefs.current[i] = el;
            }}
            position={[wx, wy, wz]}
          >
            <mesh
              geometry={WHEEL_GEO}
              material={WHEEL_MAT}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            />
            <mesh geometry={WHEEL_HUB_GEO} material={HUB_MAT} />
          </group>
        ))}

        {isSelected && (
          <mesh geometry={SELECTION_RING_GEO} position={[0, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <meshBasicMaterial color="#059669" />
          </mesh>
        )}

        {showMarkers && (
          <Html position={[0, 1.68, 0]} center zIndexRange={[10, 0]}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold shadow-md whitespace-nowrap ${
                isSelected
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 bg-white/95 text-slate-800'
              }`}
            >
              🤖 {robot.callsign} · {robot.state.replace(/_/g, ' ')} · {Math.round(robot.batteryPct)}%
            </button>
          </Html>
        )}
      </group>
    </>
  );
};

export const AutonomousRobots: React.FC = () => {
  const robots = useEnvirobotStore((s) => s.robots);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const showMarkers = useEnvirobotStore((s) => s.activeLayers.hudMarkers);
  const showPaths = useEnvirobotStore((s) => s.activeLayers.robotPaths);

  return (
    <group name="autonomous-robots">
      {robots.map((robot) => (
        <RobotActor
          key={robot.id}
          robot={robot}
          isSelected={selectedEntity?.type === 'robot' && selectedEntity.id === robot.id}
          showMarkers={showMarkers}
          showPaths={showPaths}
          onSelect={() => selectEntity({ type: 'robot', id: robot.id })}
        />
      ))}
    </group>
  );
};
