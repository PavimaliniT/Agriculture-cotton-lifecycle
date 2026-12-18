import React, { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CAMERA_PRESETS } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';

interface CameraRigProps {
  autoOrbit?: boolean;
}

export const CameraRig: React.FC<CameraRigProps> = ({ autoOrbit = false }) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const cameraFocusRequest = useEnvirobotStore((s) => s.cameraFocusRequest);

  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.position));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.target));
  const isAnimating = useRef(false);

  useEffect(() => {
    if (!cameraFocusRequest) return;
    desiredPos.current.set(...cameraFocusRequest.position);
    desiredTarget.current.set(...cameraFocusRequest.target);
    isAnimating.current = true;
  }, [cameraFocusRequest]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (isAnimating.current) {
      const lerpAlpha = Math.min(1, delta * 4.5);
      camera.position.lerp(desiredPos.current, lerpAlpha);
      controlsRef.current.target.lerp(desiredTarget.current, lerpAlpha);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(desiredPos.current) < 0.15 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.15
      ) {
        isAnimating.current = false;
      }
    } else if (autoOrbit) {
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      autoRotate={autoOrbit}
      autoRotateSpeed={0.65}
      minDistance={6}
      maxDistance={75}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2.15}
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
};
