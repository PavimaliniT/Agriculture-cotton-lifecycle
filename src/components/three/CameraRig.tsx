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

const MAJOR_STRUCTURE_BOUNDS: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [
  { minX: -26.5, maxX: -19.5, minZ: -15.0, maxZ: -7.0 }, // Charging station
  { minX: -26.5, maxX: -18.0, minZ: 7.0, maxZ: 18.0 }, // Reservoir
  { minX: 19.0, maxX: 27.0, minZ: 6.5, maxZ: 15.5 }, // Collection Hub
  { minX: 28.2, maxX: 35.0, minZ: -15.0, maxZ: 16.5 }, // Processing Factory
];

function clampCameraPosition(pos: THREE.Vector3): void {
  pos.x = THREE.MathUtils.clamp(pos.x, -40, 44);
  pos.z = THREE.MathUtils.clamp(pos.z, -28, 30);
  pos.y = THREE.MathUtils.clamp(pos.y, 1.4, 68);

  if (pos.y < 3.6) {
    for (const box of MAJOR_STRUCTURE_BOUNDS) {
      if (pos.x > box.minX && pos.x < box.maxX && pos.z > box.minZ && pos.z < box.maxZ) {
        pos.y = 3.6;
        break;
      }
    }
  }
}

export const CameraRig: React.FC<CameraRigProps> = ({ autoOrbit = false }) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const cameraFocusRequest = useEnvirobotStore((s) => s.cameraFocusRequest);
  const cameraZoomRequest = useEnvirobotStore((s) => s.cameraZoomRequest);
  const setCameraPreset = useEnvirobotStore((s) => s.setCameraPreset);

  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.isometric.position));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.isometric.target));
  const isAnimating = useRef(false);

  // Continuous delta-time Arrow-Key navigation state (no React state re-renders per frame)
  const keysPressed = useRef<{ up: boolean; down: boolean; left: boolean; right: boolean }>({
    up: false,
    down: false,
    left: false,
    right: false,
  });
  const velocity = useRef(new THREE.Vector3());
  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const moveDelta = useRef(new THREE.Vector3());
  const worldUp = useRef(new THREE.Vector3(0, 1, 0));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        keysPressed.current.up = true;
        isAnimating.current = false;
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        keysPressed.current.down = true;
        isAnimating.current = false;
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        keysPressed.current.left = true;
        isAnimating.current = false;
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        keysPressed.current.right = true;
        isAnimating.current = false;
      } else if (e.key === 'Home') {
        e.preventDefault();
        velocity.current.set(0, 0, 0);
        setCameraPreset('isometric');
      } else if (e.key === 'Escape') {
        isAnimating.current = false;
        velocity.current.set(0, 0, 0);
        keysPressed.current = { up: false, down: false, left: false, right: false };
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') keysPressed.current.up = false;
      else if (e.key === 'ArrowDown') keysPressed.current.down = false;
      else if (e.key === 'ArrowLeft') keysPressed.current.left = false;
      else if (e.key === 'ArrowRight') keysPressed.current.right = false;
    };

    const onBlur = () => {
      keysPressed.current = { up: false, down: false, left: false, right: false };
      velocity.current.set(0, 0, 0);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [setCameraPreset]);

  useEffect(() => {
    if (!cameraFocusRequest) return;
    velocity.current.set(0, 0, 0);
    desiredPos.current.set(...cameraFocusRequest.position);
    desiredTarget.current.set(...cameraFocusRequest.target);
    isAnimating.current = true;
  }, [cameraFocusRequest]);

  useEffect(() => {
    if (!cameraZoomRequest || !controlsRef.current) return;
    const currentTarget = controlsRef.current.target.clone();
    const offset = camera.position.clone().sub(currentTarget);
    const currentDist = offset.length();
    const nextDist = THREE.MathUtils.clamp(currentDist * cameraZoomRequest.factor, 4.5, 72);
    offset.setLength(nextDist);
    desiredTarget.current.copy(currentTarget);
    desiredPos.current.copy(currentTarget).add(offset);
    isAnimating.current = true;
  }, [cameraZoomRequest, camera]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    const dt = Math.min(delta, 0.05);

    // Smooth camera preset / explicit area focus transition
    if (isAnimating.current) {
      const lerpAlpha = Math.min(1, dt * 4.5);
      camera.position.lerp(desiredPos.current, lerpAlpha);
      controlsRef.current.target.lerp(desiredTarget.current, lerpAlpha);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(desiredPos.current) < 0.12 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.12
      ) {
        isAnimating.current = false;
      }
      return;
    }

    // Smooth acceleration & deceleration for Arrow-Key Farm Navigation
    const inputForward = (keysPressed.current.up ? 1 : 0) - (keysPressed.current.down ? 1 : 0);
    const inputRight = (keysPressed.current.right ? 1 : 0) - (keysPressed.current.left ? 1 : 0);

    if (inputForward !== 0 || inputRight !== 0) {
      camera.getWorldDirection(forwardVec.current);
      forwardVec.current.y = 0;
      if (forwardVec.current.lengthSq() > 0.0001) {
        forwardVec.current.normalize();
      } else {
        forwardVec.current.set(0, 0, -1);
      }
      rightVec.current.crossVectors(forwardVec.current, worldUp.current).normalize();

      const maxSpeed = 14.5;
      const targetVx =
        (forwardVec.current.x * inputForward + rightVec.current.x * inputRight) * maxSpeed;
      const targetVz =
        (forwardVec.current.z * inputForward + rightVec.current.z * inputRight) * maxSpeed;

      const accel = Math.min(1, dt * 7.5);
      velocity.current.x = THREE.MathUtils.lerp(velocity.current.x, targetVx, accel);
      velocity.current.z = THREE.MathUtils.lerp(velocity.current.z, targetVz, accel);
    } else if (velocity.current.lengthSq() > 0.001) {
      const decel = Math.exp(-8.5 * dt);
      velocity.current.multiplyScalar(decel);
    } else {
      velocity.current.set(0, 0, 0);
    }

    if (velocity.current.lengthSq() > 0.001) {
      moveDelta.current.set(velocity.current.x * dt, 0, velocity.current.z * dt);
      camera.position.add(moveDelta.current);
      controlsRef.current.target.add(moveDelta.current);
      clampCameraPosition(camera.position);
      controlsRef.current.target.x = THREE.MathUtils.clamp(controlsRef.current.target.x, -40, 44);
      controlsRef.current.target.z = THREE.MathUtils.clamp(controlsRef.current.target.z, -28, 30);
      controlsRef.current.target.y = Math.max(0.25, controlsRef.current.target.y);
      controlsRef.current.update();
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
      autoRotateSpeed={0.55}
      minDistance={3.2}
      maxDistance={75}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI / 2.08}
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
};
