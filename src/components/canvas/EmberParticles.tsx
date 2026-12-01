'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EmberParticlesProps {
  count?: number;
  spreadX?: number;
  spreadY?: number;
  spreadZ?: number;
  speed?: number;
  size?: number;
  color?: string;
  hdrMultiplier?: number;
  originY?: number;
  includeFloorSparks?: boolean;
  floorY?: number;
  activeRef?: React.MutableRefObject<boolean>;
}

interface ParticleSeed {
  x: number;
  y: number;
  z: number;
  phase: number;
  speedScale: number;
  sizeScale: number;
  isFloorSpark: boolean;
}

/**
 * Instanced atmospheric ember and reflective floor spark system.
 * Uses a single InstancedMesh draw call, shared geometry/material, deterministic seeds,
 * zero per-frame React state updates, and explicit GPU disposal.
 */
export default function EmberParticles({
  count = 64,
  spreadX = 12,
  spreadY = 7,
  spreadZ = 9,
  speed = 0.24,
  size = 0.026,
  color = '#38BDF8',
  hdrMultiplier = 1.7,
  originY = 0,
  includeFloorSparks = true,
  floorY = -1.9,
  activeRef,
}: EmberParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const yPositionsRef = useRef<Float32Array>(new Float32Array(0));
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const material = useMemo(() => {
    const hdrColor = new THREE.Color(color).multiplyScalar(hdrMultiplier);
    return new THREE.MeshBasicMaterial({
      color: hdrColor,
      toneMapped: false,
      transparent: true,
      opacity: 0.9,
    });
  }, [color, hdrMultiplier]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const seeds = useMemo<ParticleSeed[]>(() => {
    const list: ParticleSeed[] = [];
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898 + 1.2) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 3.4) * 24634.6345;
      const s3 = Math.sin(i * 39.425 + 7.1) * 19283.1234;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      const isFloorSpark = includeFloorSparks && i % 6 === 0;

      list.push({
        x: (r1 - 0.5) * spreadX,
        y: isFloorSpark ? floorY + 0.05 + r2 * 0.25 : (r2 - 0.5) * spreadY,
        z: (r3 - 0.5) * spreadZ,
        phase: r1 * Math.PI * 2,
        speedScale: 0.65 + r2 * 0.9,
        sizeScale: 0.55 + r3 * 0.85,
        isFloorSpark,
      });
    }
    return list;
  }, [count, spreadX, spreadY, spreadZ, includeFloorSparks, floorY]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const yArr = new Float32Array(seeds.length);
    for (let i = 0; i < seeds.length; i++) {
      const p = seeds[i]!;
      yArr[i] = p.y;
      const s = size * p.sizeScale;
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    yPositionsRef.current = yArr;
    mesh.instanceMatrix.needsUpdate = true;
  }, [seeds, size, dummy]);

  useFrame((state, delta) => {
    if (activeRef && !activeRef.current) return;
    const mesh = meshRef.current;
    if (!mesh) return;
    const yArr = yPositionsRef.current;
    if (yArr.length !== seeds.length) return;

    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const halfY = spreadY * 0.5;

    for (let i = 0; i < seeds.length; i++) {
      const p = seeds[i]!;
      const curY = yArr[i] ?? p.y;
      if (p.isFloorSpark) {
        const flicker = 0.6 + 0.4 * Math.sin(t * 2.8 + p.phase * 3);
        dummy.position.set(
          p.x + Math.sin(t * 0.6 + p.phase) * 0.14,
          curY + Math.sin(t * 1.4 + p.phase) * 0.04,
          p.z
        );
        dummy.scale.setScalar(size * p.sizeScale * flicker);
      } else {
        let nextY = curY + dt * speed * p.speedScale;
        if (nextY > halfY) {
          nextY = -halfY;
        }
        yArr[i] = nextY;
        const depthScale = THREE.MathUtils.clamp(1.0 - p.z * 0.03, 0.55, 1.4);
        dummy.position.set(
          p.x + Math.sin(t * 0.75 + p.phase) * 0.18,
          nextY,
          p.z
        );
        dummy.rotation.set(t * 0.5 + p.phase, t * 0.35, 0);
        dummy.scale.setScalar(size * p.sizeScale * depthScale);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      position={[0, originY, 0]}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  );
}
