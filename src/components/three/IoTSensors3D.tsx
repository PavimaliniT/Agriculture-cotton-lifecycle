import React from 'react';
import { Html } from '@react-three/drei';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';

export const IoTSensors3D: React.FC = () => {
  const iotSensors = useEnvirobotStore((s) => s.iotSensors);
  const activeLayers = useEnvirobotStore((s) => s.activeLayers);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);

  const showSoil = activeLayers.soilSensors;
  const showIrrigation = activeLayers.irrigation;
  const showLabels = activeLayers.hudMarkers;

  return (
    <group name="iot-sensors-3d">
      {iotSensors.map((sensor) => {
        if (sensor.kind === 'irrigation_valve' && !showIrrigation) return null;
        if (sensor.kind !== 'irrigation_valve' && !showSoil) return null;

        const isSelected =
          selectedEntity?.type === 'iot_sensor' && selectedEntity.id === sensor.id;

        const headColor =
          sensor.status === 'warning'
            ? '#d97706'
            : sensor.kind === 'irrigation_valve'
              ? '#0284c7'
              : sensor.kind === 'temp_humidity'
                ? '#0d9488'
                : '#15803d';

        return (
          <group
            key={sensor.id}
            position={sensor.position}
            onClick={(e) => {
              e.stopPropagation();
              selectEntity({ type: 'iot_sensor', id: sensor.id });
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Sensor Ground Stake */}
            <mesh position={[0, 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.055, 0.7, 8]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.4} metalness={0.3} />
            </mesh>

            {/* Sensor Cap / Telemetry Housing */}
            <mesh position={[0, 0.75, 0]} castShadow>
              <boxGeometry args={[0.24, 0.18, 0.24]} />
              <meshStandardMaterial color={headColor} roughness={0.45} />
            </mesh>

            {/* Solar Micro-Panel on top */}
            <mesh position={[0, 0.86, 0]} rotation={[0.2, 0, 0]}>
              <boxGeometry args={[0.26, 0.02, 0.22]} />
              <meshStandardMaterial color="#1e3a8a" metalness={0.6} roughness={0.2} />
            </mesh>

            {isSelected && (
              <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.42, 0.56, 18]} />
                <meshBasicMaterial color="#15803d" />
              </mesh>
            )}

            {showLabels && (
              <Html position={[0, 1.25, 0]} center distanceFactor={25} zIndexRange={[10, 0]}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectEntity({ type: 'iot_sensor', id: sensor.id });
                  }}
                  className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold shadow-sm backdrop-blur-md whitespace-nowrap transition ${
                    isSelected
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : sensor.status === 'warning'
                        ? 'border-amber-400 bg-amber-50/95 text-amber-900'
                        : 'border-slate-300 bg-white/90 text-slate-800 hover:border-emerald-600'
                  }`}
                >
                  {sensor.code} · {sensor.primaryReading}
                </button>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
};
