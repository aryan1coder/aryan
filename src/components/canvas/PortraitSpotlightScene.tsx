'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAMBER_Y, PROFILE } from '@/data/portfolio';
import { useCachedTexture } from '@/hooks/useCachedTexture';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';
import {
  createCondensedAryanGeometries,
  createFieryDisplayTexture,
} from '@/lib/anton-geometry';
import { SCENE_CONFIG } from '@/lib/scene-config';
import { getTransparentFallbackTexture } from '@/lib/textures';
import { clamp, damp } from '@/lib/webgl';
import {
  createPortraitStageMaterial,
  createRadialGlowMaterial,
  createSmokeBackdropMaterial,
} from '@/shaders/atmosphere';
import type { SceneProgress } from '@/types';
import ChamberFloor from '@/components/canvas/ChamberFloor';
import EmberParticles from '@/components/canvas/EmberParticles';

interface PortraitSpotlightSceneProps {
  sceneProgressRef: React.MutableRefObject<SceneProgress>;
}

/**
 * Reference 6 — Portrait Spotlight & Manifesto:
 * - Enormous fiery red-orange condensed Anton "ARYAN" monolith behind portrait
 * - Original aryan-cutout.png rendered with natural facial preservation & smooth radial boundary fade
 * - Scroll-scrubbed scale progression (0.65 -> 1.15) with dense ember storm
 */
export default function PortraitSpotlightScene({
  sceneProgressRef,
}: PortraitSpotlightSceneProps) {
  const profile = useDeviceProfile();
  const loadedCutout = useCachedTexture(PROFILE.portraits.cutout);
  const cutoutTexture = loadedCutout ?? getTransparentFallbackTexture();

  const chamberRef = useRef<THREE.Group>(null);
  const isActiveRef = useRef(false);
  const wordRef = useRef<THREE.Group>(null);
  const portraitRef = useRef<THREE.Mesh>(null);
  const smokeRef = useRef<THREE.Mesh>(null);

  const { glyphs, height: wordHeight } = useMemo(
    () => createCondensedAryanGeometries(),
    []
  );
  const fieryTex = useMemo(() => createFieryDisplayTexture(), []);

  const wordMat = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      map: fieryTex,
      emissiveMap: fieryTex,
      emissive: new THREE.Color('#FF3B00'),
      emissiveIntensity: 1.45,
      roughness: 0.3,
      metalness: 0.16,
      toneMapped: false,
    });
  }, [fieryTex]);

  const sideMat = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#180602',
      roughness: 0.35,
      metalness: 0.78,
    });
  }, []);

  const portraitMat = useMemo(() => {
    return createPortraitStageMaterial(getTransparentFallbackTexture(), {
      rimColor: '#FF3B00',
      goldColor: '#FF8A00',
      rimStrength: 0.45,
      fadeStart: 0.24,
      fadeEnd: 0.0,
      radialEdgeFade: 0.16,
      opacity: 1.0,
    });
  }, []);

  const smokeMat = useMemo(
    () =>
      createSmokeBackdropMaterial({
        intensity: 0.68,
        colorHot: '#FF3B00',
        colorDeep: '#3E0B00',
        colorGold: '#FF8A00',
      }),
    []
  );

  const glowMat = useMemo(() => createRadialGlowMaterial('#FF3B00', 0.56), []);

  useEffect(() => {
    return () => {
      glyphs.forEach((g) => g.geometry.dispose());
      fieryTex.dispose();
      wordMat.dispose();
      sideMat.dispose();
      portraitMat.dispose();
      smokeMat.dispose();
      glowMat.dispose();
    };
  }, [glyphs, fieryTex, wordMat, sideMat, portraitMat, smokeMat, glowMat]);

  useFrame((state, delta) => {
    const chamber = chamberRef.current;
    if (!chamber) return;
    const p = sceneProgressRef.current;
    const isVisible = Math.abs(p.activeCameraY - CHAMBER_Y.manifesto) < 20;
    isActiveRef.current = isVisible;
    chamber.visible = isVisible;
    if (!isVisible) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const aspect = state.viewport.aspect;
    const isPhone = aspect < 0.72;
    const scroll = clamp(p.manifesto, 0, 1);

    const sMat = smokeRef.current?.material as THREE.ShaderMaterial | undefined;
    if (sMat?.uniforms.uTime) sMat.uniforms.uTime.value = t;

    const pMat = portraitRef.current?.material as THREE.ShaderMaterial | undefined;
    if (pMat?.uniforms.uMap && pMat.uniforms.uMap.value !== cutoutTexture) {
      pMat.uniforms.uMap.value = cutoutTexture;
    }
    if (pMat?.uniforms.uTime) pMat.uniforms.uTime.value = t;

    // Portrait scroll-scrubbed scale between 0.65 and 1.15 as specified
    const { portraitScaleMin, portraitScaleMax } = SCENE_CONFIG.about;
    const scaleRangeMin = isPhone ? 0.65 : portraitScaleMin;
    const scaleRangeMax = isPhone ? 0.98 : portraitScaleMax;
    const targetScale = profile.prefersReducedMotion
      ? 0.95
      : scaleRangeMin + (scaleRangeMax - scaleRangeMin) * scroll;

    if (portraitRef.current) {
      portraitRef.current.scale.setScalar(
        damp(portraitRef.current.scale.x, targetScale, 6, dt)
      );
      portraitRef.current.position.y = damp(
        portraitRef.current.position.y,
        isPhone ? -0.15 : -0.22,
        6,
        dt
      );
      portraitRef.current.position.x = damp(
        portraitRef.current.position.x,
        isPhone ? 0.18 : 0.25,
        6,
        dt
      );
    }

    if (wordRef.current) {
      const dist = 7.6 + 1.4;
      const visibleHalfW = dist * 0.38386 * aspect;
      const fitScale = clamp((visibleHalfW * 0.92) / 4.4, 0.42, 1.12);
      const wordScale = fitScale * (0.95 + scroll * 0.14);
      wordRef.current.scale.setScalar(wordScale);
      wordRef.current.position.y = -wordHeight * 0.46 * wordScale + 0.12;
      wordRef.current.position.x = isPhone ? 0 : 0.3;
    }
  });

  const portraitHeight = 3.65;
  const portraitWidth = portraitHeight * (1792 / 2400);

  return (
    <group ref={chamberRef} position={[0, CHAMBER_Y.manifesto, 0]}>
      <pointLight position={[0, 1.4, -2.0]} color="#FF3B00" intensity={16} distance={20} />
      <pointLight position={[-3.2, 2.2, 2.8]} color="#FF8A00" intensity={5.2} distance={16} />
      <pointLight position={[3.2, 1.6, 2.8]} color="#FFB800" intensity={3.8} distance={14} />

      <mesh ref={smokeRef} position={[0.2, 0.25, -2.8]} material={smokeMat}>
        <planeGeometry args={[17, 10]} />
      </mesh>
      <mesh position={[0.2, 0.2, -2.2]} material={glowMat}>
        <planeGeometry args={[12, 8.5]} />
      </mesh>

      {/* Enormous edge-to-edge fiery ARYAN backdrop matching Reference 6 */}
      <group ref={wordRef} position={[0.3, -1.7, -1.25]}>
        {glyphs.map((g) => (
          <mesh
            key={g.char}
            geometry={g.geometry}
            material={[wordMat, sideMat]}
            position={[g.offsetX, 0, 0]}
          />
        ))}
      </group>

      {/* Center Foreground Cutout Portrait */}
      <mesh ref={portraitRef} position={[0.25, -0.22, 0.65]} material={portraitMat}>
        <planeGeometry args={[portraitWidth, portraitHeight]} />
      </mesh>

      <EmberParticles
        count={Math.round(82 * profile.particleMultiplier)}
        spreadX={13}
        spreadY={7.5}
        spreadZ={5}
        speed={0.32}
        size={0.015}
        color="#FF8A00"
        hdrMultiplier={2.1}
        floorY={-1.95}
        activeRef={isActiveRef}
      />

      <ChamberFloor
        y={-2.02}
        ringColor="#FF3B00"
        secondaryRingColor="#FF8A00"
        glowColor="#FF3B00"
        glowOpacity={0.55}
        ringOpacity={0.22}
      />
    </group>
  );
}
