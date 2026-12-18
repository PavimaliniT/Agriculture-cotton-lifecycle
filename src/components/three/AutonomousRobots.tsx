import React, { useRef } from 'react';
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
  const armRef = useRef<THREE.Group | null>(null);
  const wheelRefs = useRef<(THREE.Mesh | null)[]>([]);
  const targetVec = useRef(new THREE.Vector3(...robot.position));

  const accent = ROLE_COLORS[robot.role];
  const isPicking = robot.state === 'selective_picking';
  const isScanning = robot.state === 'scanning_plant' || isPicking;
  const hopperFill = Math.max(
    0.08,
    Math.min(1, robot.payloadKg / Math.max(1, robot.payloadMaxKg))
  );

  useFrame((state, delta) => {
    targetVec.current.set(...robot.position);

    if (groupRef.current) {
      groupRef.current.position.lerp(targetVec.current, Math.min(1, delta * 10));

      // Shortest-angle yaw interpolation
      let diff = robot.headingRad - groupRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      groupRef.current.rotation.y += diff * Math.min(1, delta * 10);
    }

    if (robot.speedMs > 0.05) {
      wheelRefs.current.forEach((w) => {
        if (w) w.rotation.x += delta * robot.speedMs * 4.5;
      });
    }

    if (armRef.current) {
      if (isPicking) {
        armRef.current.rotation.z = -0.45 + Math.sin(state.clock.elapsedTime * 7) * 0.14;
      } else {
        armRef.current.rotation.z = THREE.MathUtils.lerp(armRef.current.rotation.z, -0.1, delta * 6);
      }
    }
  });

  return (
    <>
      {showPaths && robot.state !== 'charging' && robot.state !== 'idle' && (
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
        position={robot.position}
        rotation={[0, robot.headingRad, 0]}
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
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.92, 0.36, 1.35]} />
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
        </mesh>

        {/* Top Sensor Deck & Accent Strip */}
        <mesh position={[0, 0.66, 0]} castShadow>
          <boxGeometry args={[0.78, 0.1, 1.1]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={robot.state === 'idle' ? 0.1 : 0.5}
          />
        </mesh>

        {/* Front LiDAR Puck */}
        <mesh position={[0, 0.78, 0.44]}>
          <cylinderGeometry args={[0.1, 0.1, 0.12, 12]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={0.6} />
        </mesh>

        {robot.role === 'harvester' && (
          <>
            <mesh position={[0, 0.38, 0.78]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.18, 0.18, 0.95, 10]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.7} />
            </mesh>

            {/* Articulated Selective Picking Arm */}
            <group ref={armRef} position={[-0.36, 0.72, 0.42]}>
              <mesh position={[-0.18, 0.14, 0.12]} rotation={[0.3, 0, 0.6]}>
                <boxGeometry args={[0.08, 0.48, 0.08]} />
                <meshStandardMaterial color="#38bdf8" metalness={0.6} />
              </mesh>
              {isPicking && (
                <mesh position={[-0.34, 0.28, 0.22]}>
                  <sphereGeometry args={[0.075, 8, 8]} />
                  <meshBasicMaterial color="#34d399" />
                </mesh>
              )}
            </group>

            {isScanning && (
              <mesh position={[-0.55, 0.62, 0.25]} rotation={[0, 0, Math.PI / 2.4]}>
                <coneGeometry args={[0.28, 0.75, 12, 1, true]} />
                <meshBasicMaterial
                  color={isPicking ? '#10b981' : '#06b6d4'}
                  transparent
                  opacity={0.35}
                  depthWrite={false}
                />
              </mesh>
            )}

            <mesh position={[0, 0.85, -0.22]} castShadow>
              <boxGeometry args={[0.76, 0.36, 0.7]} />
              <meshStandardMaterial color="#334155" wireframe />
            </mesh>
            <mesh position={[0, 0.68 + hopperFill * 0.18, -0.22]} castShadow>
              <boxGeometry args={[0.72, Math.max(0.05, hopperFill * 0.35), 0.66]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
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

        {[
          [-0.52, 0.22, 0.45],
          [0.52, 0.22, 0.45],
          [-0.52, 0.22, -0.45],
          [0.52, 0.22, -0.45],
        ].map(([wx, wy, wz], i) => (
          <mesh
            key={i}
            ref={(el) => {
              wheelRefs.current[i] = el;
            }}
            position={[wx, wy, wz]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.22, 0.22, 0.18, 12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
        ))}

        {isSelected && (
          <mesh position={[0, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.0, 1.18, 24]} />
            <meshBasicMaterial color="#34d399" />
          </mesh>
        )}

        {showMarkers && (
          <Html position={[0, 1.65, 0]} center distanceFactor={24}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className={`rounded-md border px-2 py-0.5 text-[10px] font-mono backdrop-blur-md whitespace-nowrap ${
                isSelected
                  ? 'border-emerald-400 bg-emerald-950/90 text-emerald-200'
                  : 'border-slate-700/80 bg-slate-950/85 text-slate-200'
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
