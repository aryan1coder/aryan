'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAMBER_Y } from '@/data/portfolio';
import { createEnergyRibbonMaterial } from '@/shaders/atmosphere';
import type { SceneProgress } from '@/types';

interface ConnectingLinesRigProps {
  sceneProgressRef: React.MutableRefObject<SceneProgress>;
}

/**
 * Spatial CatmullRomCurve3 + TubeGeometry conduits stitching every architectural chamber
 * along the scroll spine so transitions between worlds feel genuinely physically connected.
 */
export default function ConnectingLinesRig({
  sceneProgressRef,
}: ConnectingLinesRigProps) {
  const primaryMeshRef = useRef<THREE.Mesh>(null);
  const secondaryMeshRef = useRef<THREE.Mesh>(null);
  const { primaryGeo, secondaryGeo } = useMemo(() => {
    const primaryCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-7.4, CHAMBER_Y.hero - 3.5, -7.2),
      new THREE.Vector3(-8.2, CHAMBER_Y.hero - 14, -8.5),
      new THREE.Vector3(-7.6, CHAMBER_Y.universe, -7.8),
      new THREE.Vector3(-8.4, CHAMBER_Y.universe - 14, -8.8),
      new THREE.Vector3(-7.4, CHAMBER_Y.timeline, -7.8),
      new THREE.Vector3(-8.2, CHAMBER_Y.timeline - 14, -8.5),
      new THREE.Vector3(-7.5, CHAMBER_Y.projects, -7.6),
      new THREE.Vector3(-8.1, CHAMBER_Y.projects - 14, -8.5),
      new THREE.Vector3(-7.4, CHAMBER_Y.manifesto, -7.6),
      new THREE.Vector3(-7.9, CHAMBER_Y.manifesto - 14, -8.2),
      new THREE.Vector3(-7.2, CHAMBER_Y.contact - 1.5, -7.2),
    ]);

    const secondaryCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(7.4, CHAMBER_Y.hero - 3.5, -7.2),
      new THREE.Vector3(8.2, CHAMBER_Y.hero - 14, -8.6),
      new THREE.Vector3(7.6, CHAMBER_Y.universe, -7.8),
      new THREE.Vector3(8.4, CHAMBER_Y.universe - 14, -8.8),
      new THREE.Vector3(7.5, CHAMBER_Y.timeline, -7.9),
      new THREE.Vector3(8.2, CHAMBER_Y.timeline - 14, -8.6),
      new THREE.Vector3(7.5, CHAMBER_Y.projects, -7.6),
      new THREE.Vector3(8.1, CHAMBER_Y.projects - 14, -8.6),
      new THREE.Vector3(7.4, CHAMBER_Y.manifesto, -7.6),
      new THREE.Vector3(7.9, CHAMBER_Y.manifesto - 14, -8.2),
      new THREE.Vector3(7.2, CHAMBER_Y.contact - 1.5, -7.2),
    ]);

    return {
      primaryGeo: new THREE.TubeGeometry(primaryCurve, 220, 0.016, 8, false),
      secondaryGeo: new THREE.TubeGeometry(secondaryCurve, 220, 0.012, 8, false),
    };
  }, []);

  const primaryMat = useMemo(
    () =>
      createEnergyRibbonMaterial({
        coreColor: '#FFB800',
        edgeColor: '#FF3B00',
        hdrBoost: 1.15,
        speed: 0.65,
        opacity: 0.22,
      }),
    []
  );

  const secondaryMat = useMemo(
    () =>
      createEnergyRibbonMaterial({
        coreColor: '#FF8A00',
        edgeColor: '#FF3B00',
        hdrBoost: 1.05,
        speed: 0.48,
        opacity: 0.16,
      }),
    []
  );

  useEffect(() => {
    return () => {
      primaryGeo.dispose();
      secondaryGeo.dispose();
      primaryMat.dispose();
      secondaryMat.dispose();
    };
  }, [primaryGeo, secondaryGeo, primaryMat, secondaryMat]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const progress = THREE.MathUtils.clamp(
      0.08 + sceneProgressRef.current.overall * 0.94,
      0.08,
      1.0
    );

    const pMat = primaryMeshRef.current?.material as THREE.ShaderMaterial | undefined;
    const sMat = secondaryMeshRef.current?.material as THREE.ShaderMaterial | undefined;
    if (pMat?.uniforms.uTime) pMat.uniforms.uTime.value = t;
    if (pMat?.uniforms.uProgress) pMat.uniforms.uProgress.value = progress;
    if (sMat?.uniforms.uTime) sMat.uniforms.uTime.value = t + 1.4;
    if (sMat?.uniforms.uProgress) sMat.uniforms.uProgress.value = progress;
  });

  return (
    <group>
      <mesh ref={primaryMeshRef} geometry={primaryGeo} material={primaryMat} frustumCulled={false} />
      <mesh ref={secondaryMeshRef} geometry={secondaryGeo} material={secondaryMat} frustumCulled={false} />
    </group>
  );
}
