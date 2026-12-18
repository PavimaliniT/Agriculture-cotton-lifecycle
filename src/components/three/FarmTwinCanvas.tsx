import React, { Suspense, useRef } from 'react';
import { Sky } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_PRESETS } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { AutonomousRobots } from './AutonomousRobots';
import { CameraRig } from './CameraRig';
import { CottonPlots } from './CottonPlots';
import { DroneFleet } from './DroneFleet';
import { FarmInfrastructure } from './FarmInfrastructure';
import { IoTSensors3D } from './IoTSensors3D';
import { ProcessingFacility3D } from './ProcessingFacility3D';
import { TerrainAndRoads } from './TerrainAndRoads';

const SimulationLoopBridge: React.FC = () => {
  const tickSimulation = useEnvirobotStore((s) => s.tickSimulation);
  const accum = useRef(0);

  useFrame((_, delta) => {
    accum.current += delta;
    if (accum.current >= 0.2) {
      tickSimulation(accum.current);
      accum.current = 0;
    }
  });

  return null;
};

interface FarmTwinCanvasProps {
  autoOrbit?: boolean;
}

export const FarmTwinCanvas: React.FC<FarmTwinCanvasProps> = ({ autoOrbit = false }) => {
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const initialPos = CAMERA_PRESETS.isometric.position;

  return (
    <div className="relative h-full w-full bg-[#cbe7f7]">
      <Canvas
        shadows
        dpr={[1, 1.25]}
        style={{ width: '100%', height: '100%' }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        camera={{ position: initialPos, fov: 42, near: 0.5, far: 260 }}
        onPointerMissed={() => selectEntity(null, false)}
      >
        {/* Bright Clear Daytime Sky & Horizon */}
        <color attach="background" args={['#b8ddf4']} />
        <fog attach="fog" args={['#d6ecf8', 75, 185]} />
        <Sky
          distance={450000}
          sunPosition={[60, 48, 35]}
          turbidity={2.8}
          rayleigh={0.8}
          mieCoefficient={0.004}
          mieDirectionalG={0.8}
        />

        {/* Natural Daylight Illumination */}
        <ambientLight intensity={0.45} color="#ffffff" />
        <hemisphereLight args={['#e0f2fe', '#7c6a4f', 0.85]} />
        <directionalLight
          position={[34, 44, 26]}
          intensity={2.15}
          color="#fff9eb"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
          shadow-camera-near={5}
          shadow-camera-far={120}
          shadow-camera-left={-40}
          shadow-camera-right={40}
          shadow-camera-top={34}
          shadow-camera-bottom={-34}
        />
        <directionalLight position={[-28, 22, -20]} intensity={0.55} color="#dbeafe" />

        <Suspense fallback={null}>
          <SimulationLoopBridge />
          <CameraRig autoOrbit={autoOrbit} />
          <TerrainAndRoads />
          <CottonPlots />
          <FarmInfrastructure />
          <ProcessingFacility3D />
          <IoTSensors3D />
          <AutonomousRobots />
          <DroneFleet />
        </Suspense>
      </Canvas>
    </div>
  );
};
