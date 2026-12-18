import React from 'react';
import { Html } from '@react-three/drei';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { AutonomousRobot } from '../../types';

const ROLE_COLORS: Record<AutonomousRobot['role'], string> = {
  harvester: '#10b981',
  weeder: '#06b6d4',
  sprayer: '#f59e0b',
  scout: '#a855f7',
};

export const AutonomousRobots: React.FC = () => {
  const robots = useEnvirobotStore((s) => s.robots);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const showMarkers = useEnvirobotStore((s) => s.activeLayers.hudMarkers);
  const showPaths = useEnvirobotStore((s) => s.activeLayers.robotPaths);

  return (
    <group name="autonomous-robots">
      {robots.map((robot) => {
        const isSelected = selectedEntity?.type === 'robot' && selectedEntity.id === robot.id;
        const accent = ROLE_COLORS[robot.role];
        const isPicking = robot.state === 'selective_picking';
        const isScanning = robot.state === 'scanning_plant' || isPicking;
        const hopperFill = Math.max(0.08, Math.min(1, robot.payloadKg / Math.max(1, robot.payloadMaxKg)));

        return (
          <React.Fragment key={robot.id}>
            {/* Patrol Corridor Indicator */}
            {showPaths && robot.state !== 'charging' && robot.state !== 'idle' && (
              <mesh
                position={[robot.patrolCenter[0], 0.165, robot.patrolCenter[2]]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <ringGeometry args={[robot.patrolRadius[0] * 0.95, robot.patrolRadius[0] * 1.0, 32]} />
                <meshBasicMaterial color={accent} transparent opacity={0.22} />
              </mesh>
            )}

            {/* Robot 3D Assembly */}
            <group
              position={robot.position}
              rotation={[0, robot.headingRad, 0]}
              onClick={(e) => {
                e.stopPropagation();
                selectEntity({ type: 'robot', id: robot.id });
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
                  emissiveIntensity={robot.state === 'idle' ? 0.1 : 0.45}
                />
              </mesh>

              {/* Harvester Selective Picking Arm, CV Scanner & Dynamic Cotton Hopper */}
              {robot.role === 'harvester' && (
                <>
                  {/* Front Picking Drum */}
                  <mesh position={[0, 0.38, 0.78]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.18, 0.18, 0.95, 10]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.7} />
                  </mesh>

                  {/* Articulated Selective Picking Arm */}
                  <group position={[-0.36, 0.72, 0.42]} rotation={[0, 0, isPicking ? -0.45 : -0.1]}>
                    <mesh position={[-0.18, 0.14, 0.12]} rotation={[0.3, 0, 0.6]}>
                      <boxGeometry args={[0.08, 0.48, 0.08]} />
                      <meshStandardMaterial color="#38bdf8" metalness={0.6} />
                    </mesh>
                    {isPicking && (
                      <mesh position={[-0.34, 0.28, 0.22]}>
                        <sphereGeometry args={[0.07, 8, 8]} />
                        <meshBasicMaterial color="#34d399" />
                      </mesh>
                    )}
                  </group>

                  {/* CV Vision Detection Beam toward cotton row */}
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

                  {/* Rear Cotton Hopper Frame + Dynamic White Lint Fill */}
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

              {/* 4 Rugged All-Terrain Wheels */}
              {[
                [-0.52, 0.22, 0.45],
                [0.52, 0.22, 0.45],
                [-0.52, 0.22, -0.45],
                [0.52, 0.22, -0.45],
              ].map(([wx, wy, wz], i) => (
                <mesh key={i} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.22, 0.22, 0.18, 12]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.9} />
                </mesh>
              ))}

              {/* Selection Ring */}
              {isSelected && (
                <mesh position={[0, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[1.0, 1.18, 24]} />
                  <meshBasicMaterial color="#34d399" />
                </mesh>
              )}

              {/* Floating Telemetry Tag */}
              {showMarkers && (
                <Html position={[0, 1.65, 0]} center distanceFactor={24}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectEntity({ type: 'robot', id: robot.id });
                    }}
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-mono backdrop-blur-md whitespace-nowrap ${
                      isSelected
                        ? 'border-emerald-400 bg-emerald-950/90 text-emerald-200'
                        : 'border-slate-700/80 bg-slate-950/85 text-slate-200'
                    }`}
                  >
                    🤖 {robot.callsign} · {robot.state.replace('_', ' ')} · {Math.round(robot.batteryPct)}%
                  </button>
                </Html>
              )}
            </group>
          </React.Fragment>
        );
      })}
    </group>
  );
};
