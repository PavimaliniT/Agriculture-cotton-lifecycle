import React, { useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { AutonomousDrone } from '../../types';

interface DroneActorProps {
  drone: AutonomousDrone;
  isSelected: boolean;
  showScans: boolean;
  showMarkers: boolean;
  onSelect: () => void;
}

const DroneActor: React.FC<DroneActorProps> = ({
  drone,
  isSelected,
  showScans,
  showMarkers,
  onSelect,
}) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const rotorGroupRef = useRef<THREE.Group | null>(null);
  const targetVec = useRef(new THREE.Vector3(...drone.position));

  const isScanning = drone.state === 'scanning';
  const beamColor =
    drone.role === 'thermal' ? '#f59e0b' : drone.role === 'spot_spray' ? '#10b981' : '#06b6d4';

  useFrame((_, delta) => {
    targetVec.current.set(...drone.position);
    if (groupRef.current) {
      const prevX = groupRef.current.position.x;
      const prevZ = groupRef.current.position.z;
      groupRef.current.position.lerp(targetVec.current, Math.min(1, delta * 9));
      const vx = groupRef.current.position.x - prevX;
      const vz = groupRef.current.position.z - prevZ;
      // Subtle forward/side pitch while flying
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        isScanning ? -vx * 1.4 : 0,
        delta * 5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        isScanning ? vz * 1.4 : 0,
        delta * 5
      );
    }

    if (rotorGroupRef.current && drone.state !== 'docked') {
      rotorGroupRef.current.rotation.y += delta * 20;
    }
  });

  return (
    <group
      ref={groupRef}
      position={drone.position}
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
      <mesh castShadow>
        <boxGeometry args={[0.55, 0.22, 0.72]} />
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.2, 0.12]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial color={beamColor} emissive={beamColor} emissiveIntensity={0.65} />
      </mesh>

      {[
        [-0.62, 0.06, -0.58],
        [0.62, 0.06, -0.58],
        [-0.62, 0.06, 0.58],
        [0.62, 0.06, 0.58],
      ].map(([rx, ry, rz], rIdx) => (
        <group key={rIdx}>
          <mesh position={[rx * 0.5, 0.02, rz * 0.5]} rotation={[0, rx * rz > 0 ? 0.75 : -0.75, 0]}>
            <boxGeometry args={[0.08, 0.05, 0.92]} />
            <meshStandardMaterial color="#334155" metalness={0.6} />
          </mesh>
          <mesh position={[rx, ry, rz]}>
            <cylinderGeometry args={[0.38, 0.38, 0.02, 14]} />
            <meshBasicMaterial color="#94a3b8" transparent opacity={0.35} />
          </mesh>
        </group>
      ))}

      <group ref={rotorGroupRef} position={[0, 0.12, 0]}>
        <mesh>
          <boxGeometry args={[0.32, 0.02, 0.04]} />
          <meshBasicMaterial color={beamColor} />
        </mesh>
      </group>

      {showScans && isScanning && (
        <mesh position={[0, -drone.altitudeM * 0.45, 0]}>
          <coneGeometry args={[3.4, drone.altitudeM * 0.9, 24, 1, true]} />
          <meshBasicMaterial
            color={beamColor}
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, 0]}>
          <ringGeometry args={[0.95, 1.1, 20]} />
          <meshBasicMaterial color="#34d399" />
        </mesh>
      )}

      {showMarkers && (
        <Html position={[0, 0.9, 0]} center distanceFactor={28}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`rounded-md border px-2 py-0.5 text-[10px] font-mono backdrop-blur-md whitespace-nowrap ${
              isSelected
                ? 'border-emerald-400 bg-emerald-950/90 text-emerald-200'
                : 'border-cyan-500/40 bg-slate-950/85 text-cyan-200'
            }`}
          >
            🛸 {drone.callsign} · {drone.state === 'docked' ? 'DOCKED' : `${drone.missionProgressPct}%`}
          </button>
        </Html>
      )}
    </group>
  );
};

export const DroneFleet: React.FC = () => {
  const drones = useEnvirobotStore((s) => s.drones);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const showScans = useEnvirobotStore((s) => s.activeLayers.droneScans);
  const showMarkers = useEnvirobotStore((s) => s.activeLayers.hudMarkers);

  return (
    <group name="drone-fleet">
      {drones.map((drone) => (
        <DroneActor
          key={drone.id}
          drone={drone}
          isSelected={selectedEntity?.type === 'drone' && selectedEntity.id === drone.id}
          showScans={showScans}
          showMarkers={showMarkers}
          onSelect={() => selectEntity({ type: 'drone', id: drone.id })}
        />
      ))}
    </group>
  );
};
