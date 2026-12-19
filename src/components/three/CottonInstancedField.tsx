import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CottonPlantRecord, CottonPlot } from '../../types';

interface CottonInstancedFieldProps {
  plot: CottonPlot;
  plants: CottonPlantRecord[];
  onSelectPlant: (plantId: string) => void;
}

const STEM_GEO = new THREE.CylinderGeometry(0.026, 0.055, 1, 6);
const CANOPY_GEO = new THREE.DodecahedronGeometry(0.24, 0);
const LEAF_DISC_GEO = new THREE.ConeGeometry(0.16, 0.24, 5);
const OPEN_BOLL_PUFF_GEO = new THREE.DodecahedronGeometry(0.088, 1);
const UNOPENED_BOLL_GEO = new THREE.SphereGeometry(0.066, 7, 6);

const STEM_MAT = new THREE.MeshStandardMaterial({ color: '#6b4c35', roughness: 0.88 });
const CANOPY_MAT = new THREE.MeshStandardMaterial({ roughness: 0.74 });
const LEAF_MAT = new THREE.MeshStandardMaterial({ roughness: 0.72, side: THREE.DoubleSide });
const WHITE_BOLL_MAT = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.65 });
const GREEN_BOLL_MAT = new THREE.MeshStandardMaterial({ color: '#7cb342', roughness: 0.68 });

const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();

/**
 * High-performance GPU InstancedMesh batch for non-selected cotton plants in a plot.
 * Renders stems, canopies, leaves, open white bolls, and unopened green bolls in 5 draw calls.
 * Preserves full plant click-to-select via Three.js instanceId raycasting.
 */
export const CottonInstancedField: React.FC<CottonInstancedFieldProps> = ({
  plot,
  plants,
  onSelectPlant,
}) => {
  const stemRef = useRef<THREE.InstancedMesh | null>(null);
  const canopyRef = useRef<THREE.InstancedMesh | null>(null);
  const leafRef = useRef<THREE.InstancedMesh | null>(null);
  const whiteBollRef = useRef<THREE.InstancedMesh | null>(null);
  const greenBollRef = useRef<THREE.InstancedMesh | null>(null);

  const leafEntries = useMemo(() => {
    const entries: { plantIndex: number; pos: [number, number, number]; rotY: number; scale: number; matColor: string }[] = [];
    plants.forEach((pl, pIdx) => {
      if (pl.stage === 'seedling') {
        entries.push({ plantIndex: pIdx, pos: [pl.position[0] + 0.06, 0.25, pl.position[2]], rotY: pl.rotationY, scale: 0.75, matColor: '#65a30d' });
        entries.push({ plantIndex: pIdx, pos: [pl.position[0] - 0.06, 0.25, pl.position[2]], rotY: pl.rotationY + Math.PI, scale: 0.75, matColor: '#65a30d' });
        return;
      }
      const h = pl.stage === 'vegetative' ? 0.52 : pl.stage === 'squaring' ? 0.68 : 0.8;
      const color = pl.stage === 'vegetative' ? '#65a30d' : pl.stage === 'boll_open' ? '#4a7023' : '#2e7d32';
      entries.push({ plantIndex: pIdx, pos: [pl.position[0] + 0.16, pl.position[1] + h * 0.65, pl.position[2] + 0.08], rotY: pl.rotationY + 0.4, scale: 1.0, matColor: color });
      entries.push({ plantIndex: pIdx, pos: [pl.position[0] - 0.16, pl.position[1] + h * 0.72, pl.position[2] - 0.08], rotY: pl.rotationY + 2.5, scale: 1.0, matColor: color });
      entries.push({ plantIndex: pIdx, pos: [pl.position[0] + 0.05, pl.position[1] + h * 0.88, pl.position[2] - 0.14], rotY: pl.rotationY + 4.1, scale: 0.95, matColor: color });
    });
    return entries;
  }, [plants]);

  const { whiteBolls, greenBolls } = useMemo(() => {
    const whites: { plantId: string; pos: [number, number, number] }[] = [];
    const greens: { plantId: string; pos: [number, number, number] }[] = [];
    plants.forEach((pl) => {
      pl.bolls.forEach((b) => {
        const wx = pl.position[0] + b.localPosition[0];
        const wy = pl.position[1] + b.localPosition[1];
        const wz = pl.position[2] + b.localPosition[2];
        if (b.category === 'mature_open' || b.category === 'partially_opened') {
          whites.push({ plantId: pl.id, pos: [wx, wy, wz] });
        } else if (b.category === 'immature_unopened') {
          greens.push({ plantId: pl.id, pos: [wx, wy, wz] });
        }
      });
    });
    return { whiteBolls: whites, greenBolls: greens };
  }, [plants]);

  useEffect(() => {
    if (!stemRef.current || !canopyRef.current) return;

    plants.forEach((pl, idx) => {
      const stemH =
        pl.stage === 'seedling'
          ? 0.28
          : pl.stage === 'vegetative'
            ? 0.56
            : pl.stage === 'squaring'
              ? 0.78
              : pl.stage === 'flowering'
                ? 0.92
                : 0.98;

      dummy.position.set(pl.position[0], pl.position[1] + stemH / 2, pl.position[2]);
      dummy.rotation.set(0, pl.rotationY, 0);
      dummy.scale.set(pl.scaleJitter, stemH * pl.scaleJitter, pl.scaleJitter);
      dummy.updateMatrix();
      stemRef.current!.setMatrixAt(idx, dummy.matrix);

      const canopyScale =
        pl.stage === 'seedling' ? 0.35 : pl.stage === 'vegetative' ? 0.8 : 1.05;
      dummy.position.set(pl.position[0], pl.position[1] + stemH * 0.72, pl.position[2]);
      dummy.rotation.set(0, pl.rotationY, 0);
      dummy.scale.setScalar(canopyScale * pl.scaleJitter);
      dummy.updateMatrix();
      canopyRef.current!.setMatrixAt(idx, dummy.matrix);

      tmpColor.set(
        pl.stage === 'seedling' || pl.stage === 'vegetative'
          ? '#65a30d'
          : pl.stage === 'boll_open'
            ? '#4a7023'
            : '#2e7d32'
      );
      canopyRef.current!.setColorAt(idx, tmpColor);
    });

    stemRef.current.instanceMatrix.needsUpdate = true;
    canopyRef.current.instanceMatrix.needsUpdate = true;
    if (canopyRef.current.instanceColor) canopyRef.current.instanceColor.needsUpdate = true;
  }, [plants, plot.id]);

  useEffect(() => {
    if (!leafRef.current) return;
    leafEntries.forEach((entry, idx) => {
      dummy.position.set(...entry.pos);
      dummy.rotation.set(0.35, entry.rotY, 0.25);
      dummy.scale.set(entry.scale, entry.scale * 0.24, entry.scale);
      dummy.updateMatrix();
      leafRef.current!.setMatrixAt(idx, dummy.matrix);
      tmpColor.set(entry.matColor);
      leafRef.current!.setColorAt(idx, tmpColor);
    });
    leafRef.current.instanceMatrix.needsUpdate = true;
    if (leafRef.current.instanceColor) leafRef.current.instanceColor.needsUpdate = true;
  }, [leafEntries]);

  useEffect(() => {
    if (whiteBollRef.current) {
      whiteBolls.forEach((wb, idx) => {
        dummy.position.set(...wb.pos);
        dummy.rotation.set(0, idx * 0.7, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        whiteBollRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      whiteBollRef.current.instanceMatrix.needsUpdate = true;
    }
    if (greenBollRef.current) {
      greenBolls.forEach((gb, idx) => {
        dummy.position.set(...gb.pos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1.25, 1);
        dummy.updateMatrix();
        greenBollRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      greenBollRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [whiteBolls, greenBolls]);

  if (plants.length === 0) return null;

  return (
    <group>
      <instancedMesh
        ref={stemRef}
        args={[STEM_GEO, STEM_MAT, plants.length]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined && plants[e.instanceId]) {
            onSelectPlant(plants[e.instanceId].id);
          }
        }}
      />
      <instancedMesh
        ref={canopyRef}
        args={[CANOPY_GEO, CANOPY_MAT, plants.length]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined && plants[e.instanceId]) {
            onSelectPlant(plants[e.instanceId].id);
          }
        }}
      />
      {leafEntries.length > 0 && (
        <instancedMesh
          ref={leafRef}
          args={[LEAF_DISC_GEO, LEAF_MAT, leafEntries.length]}
          onClick={(e) => {
            e.stopPropagation();
            if (e.instanceId !== undefined && leafEntries[e.instanceId]) {
              const pl = plants[leafEntries[e.instanceId].plantIndex];
              if (pl) onSelectPlant(pl.id);
            }
          }}
        />
      )}
      {whiteBolls.length > 0 && (
        <instancedMesh
          ref={whiteBollRef}
          args={[OPEN_BOLL_PUFF_GEO, WHITE_BOLL_MAT, whiteBolls.length]}
          onClick={(e) => {
            e.stopPropagation();
            if (e.instanceId !== undefined && whiteBolls[e.instanceId]) {
              onSelectPlant(whiteBolls[e.instanceId].plantId);
            }
          }}
        />
      )}
      {greenBolls.length > 0 && (
        <instancedMesh
          ref={greenBollRef}
          args={[UNOPENED_BOLL_GEO, GREEN_BOLL_MAT, greenBolls.length]}
          onClick={(e) => {
            e.stopPropagation();
            if (e.instanceId !== undefined && greenBolls[e.instanceId]) {
              onSelectPlant(greenBolls[e.instanceId].plantId);
            }
          }}
        />
      )}
    </group>
  );
};
