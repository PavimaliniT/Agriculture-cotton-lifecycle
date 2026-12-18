import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { CAMERA_PRESETS } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { AutonomousRobots } from './AutonomousRobots';
import { CameraRig } from './CameraRig';
import { CottonPlots } from './CottonPlots';
import { DroneFleet } from './DroneFleet';
import { FarmInfrastructure } from './FarmInfrastructure';
import { TerrainAndRoads } from './TerrainAndRoads';

const SimulationLoopBridge: React.FC = () => {
  const tickSimulation = useEnvirobotStore((s) => s.tickSimulation);
  const accum = useRef(0);

  useFrame((_, delta) => {
    accum.current += delta;
    if (accum.current >= 0.085) {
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
  const initialPos = CAMERA_PRESETS.overview.position;

  return (
    <div className="relative h-full w-full bg-[#04080c]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: initialPos, fov: 42, near: 0.5, far: 250 }}
        onPointerMissed={() => selectEntity(null, false)}
      >
        <color attach="background" args={['#050b12']} />
        <fog attach="fog" args={['#050b12', 48, 128]} />

        {/* Atmospheric Lighting */}
        <hemisphereLight args={['#a5f3fc', '#0f172a', 0.68]} />
        <directionalLight
          position={[28, 36, 22]}
          intensity={1.75}
          color="#fffbeb"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-near={5}
          shadow-camera-far={110}
          shadow-camera-left={-38}
          shadow-camera-right={38}
          shadow-camera-top={32}
          shadow-camera-bottom={-32}
        />
        <directionalLight position={[-24, 18, -20]} intensity={0.45} color="#38bdf8" />

        <Suspense fallback={null}>
          <SimulationLoopBridge />
          <CameraRig autoOrbit={autoOrbit} />
          <TerrainAndRoads />
          <CottonPlots />
          <FarmInfrastructure />
          <AutonomousRobots />
          <DroneFleet />
        </Suspense>
      </Canvas>
    </div>
  );
};
