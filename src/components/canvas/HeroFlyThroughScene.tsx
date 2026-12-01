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
import { getTransparentFallbackTexture } from '@/lib/textures';
import { clamp } from '@/lib/webgl';
import {
  createPortraitStageMaterial,
  createRadialGlowMaterial,
  createSmokeBackdropMaterial,
} from '@/shaders/atmosphere';
import type { SceneProgress } from '@/types';
import ChamberFloor from '@/components/canvas/ChamberFloor';
import EmberParticles from '@/components/canvas/EmberParticles';

interface HeroFlyThroughSceneProps {
  sceneProgressRef: React.MutableRefObject<SceneProgress>;
}

/**
 * Reference 1 — Monumental Fiery Hero Installation:
 * - Extruded condensed Anton-proportioned 3D "ARYAN" monolith glowing warm orange-crimson
 * - Original aryan-silhouette.png centered in foreground with fiery rim light
 * - Warm amber reflected floor pool + fiery rising embers + Z-axis camera fly-through
 */
export default function HeroFlyThroughScene({
  sceneProgressRef,
}: HeroFlyThroughSceneProps) {
  const profile = useDeviceProfile();
  const loadedTexture = useCachedTexture(PROFILE.portraits.silhouette);
  const silhouetteTexture = loadedTexture ?? getTransparentFallbackTexture();

  const chamberRef = useRef<THREE.Group>(null);
  const isActiveRef = useRef(true);
  const wordGroupRef = useRef<THREE.Group>(null);
  const portraitRef = useRef<THREE.Group>(null);
  const portraitMeshRef = useRef<THREE.Mesh>(null);
  const smokeMeshRef = useRef<THREE.Mesh>(null);

  const { glyphs, height: wordHeight } = useMemo(
    () => createCondensedAryanGeometries(),
    []
  );
  const fieryTex = useMemo(() => createFieryDisplayTexture(), []);

  // Selective bloom on crystalline chronolith front face + dark brushed titanium navy sides
  const faceMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      map: fieryTex,
      emissiveMap: fieryTex,
      emissive: new THREE.Color('#38BDF8'),
      emissiveIntensity: 1.35,
      roughness: 0.24,
      metalness: 0.28,
      toneMapped: false,
    });
  }, [fieryTex]);

  const sideMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#060D1F',
      metalness: 0.88,
      roughness: 0.22,
      emissive: '#0284C7',
      emissiveIntensity: 0.45,
    });
  }, []);

  const silhouetteMaterial = useMemo(() => {
    return createPortraitStageMaterial(getTransparentFallbackTexture(), {
      rimColor: '#38BDF8',
      goldColor: '#BAE6FD',
      rimStrength: 0.5,
      fadeStart: 0.0,
      fadeEnd: 0.0,
      radialEdgeFade: 0.0,
      opacity: 1.0,
    });
  }, []);

  const smokeMaterial = useMemo(
    () =>
      createSmokeBackdropMaterial({
        intensity: 0.56,
        colorHot: '#38BDF8',
        colorDeep: '#061530',
        colorGold: '#7DD3FC',
      }),
    []
  );

  const auraMat = useMemo(() => createRadialGlowMaterial('#38BDF8', 0.48), []);

  useEffect(() => {
    return () => {
      glyphs.forEach((g) => g.geometry.dispose());
      fieryTex.dispose();
      faceMaterial.dispose();
      sideMaterial.dispose();
      silhouetteMaterial.dispose();
      smokeMaterial.dispose();
      auraMat.dispose();
    };
  }, [
    glyphs,
    fieryTex,
    faceMaterial,
    sideMaterial,
    silhouetteMaterial,
    smokeMaterial,
    auraMat,
  ]);

  const portraitHeight = 3.45;
  const portraitWidth = portraitHeight * (1792 / 2400);

  useFrame((state) => {
    const chamber = chamberRef.current;
    if (!chamber) return;

    const p = sceneProgressRef.current;
    const isVisible = Math.abs(p.activeCameraY - CHAMBER_Y.hero) < 20;
    isActiveRef.current = isVisible;
    chamber.visible = isVisible;
    if (!isVisible) return;

    const t = state.clock.elapsedTime;
    const aspect = state.viewport.aspect;
    const isNarrow = aspect < 0.82;
    const scroll = clamp(p.hero, 0, 1);

    const smokeMat = smokeMeshRef.current?.material as THREE.ShaderMaterial | undefined;
    if (smokeMat?.uniforms.uTime && smokeMat.uniforms.uIntensity) {
      smokeMat.uniforms.uTime.value = t;
      smokeMat.uniforms.uIntensity.value = 0.54 + scroll * 0.24;
    }

    const pMat = portraitMeshRef.current?.material as THREE.ShaderMaterial | undefined;
    if (pMat?.uniforms.uMap && pMat.uniforms.uMap.value !== silhouetteTexture) {
      pMat.uniforms.uMap.value = silhouetteTexture;
    }
    if (pMat?.uniforms.uTime && pMat.uniforms.uOpacity) {
      pMat.uniforms.uTime.value = t;
      pMat.uniforms.uOpacity.value = clamp(1 - Math.max(0, scroll - 0.35) * 1.8, 0, 1);
    }
    if (pMat?.uniforms.uRimStrength) {
      pMat.uniforms.uRimStrength.value = 0.48 + clamp(scroll * 1.8, 0, 1) * 0.24;
    }

    // Responsive fit keeping entire ARYAN sculpture legible on ultrawide, laptop, and mobile
    if (wordGroupRef.current) {
      const dist = 8.0 + (aspect < 0.68 ? 2.85 : 0) + 1.4;
      const visibleHalfW = dist * 0.38386 * aspect;
      const baseScale = clamp((visibleHalfW * 0.9) / 4.65, 0.38, 1.06);
      const scrollGrow = baseScale * (1 + scroll * 0.85);
      wordGroupRef.current.scale.setScalar(scrollGrow);
      wordGroupRef.current.position.y =
        (isNarrow ? -wordHeight * 0.42 : -wordHeight * 0.46) * scrollGrow + 0.15;
      wordGroupRef.current.position.z = -1.35 + scroll * 1.6;
    }

    if (portraitRef.current) {
      const floatY = profile.prefersReducedMotion ? 0 : Math.sin(t * 1.05) * 0.012;
      const s = (isNarrow ? 0.84 : 1.0) * (1 + scroll * 0.16);
      portraitRef.current.scale.setScalar(s);
      // Keep aryan-silhouette.png soles (vUvBottom=0.042) anchored cleanly atop floorY=-1.98
      portraitRef.current.position.y = -1.96 + (0.5 - 0.042) * portraitHeight * s + floatY;
      portraitRef.current.position.z = 1.05 + scroll * 1.45;
    }
  });

  return (
    <group ref={chamberRef} position={[0, CHAMBER_Y.hero, 0]}>
      {/* Chronosphere backlit deep-space storm lighting */}
      <pointLight position={[0, 1.8, -2.5]} color="#38BDF8" intensity={17} distance={22} />
      <pointLight position={[-3.5, 0.5, 1.5]} color="#7DD3FC" intensity={7} distance={16} />
      <pointLight position={[3.5, 0.5, 1.5]} color="#BAE6FD" intensity={6} distance={16} />

      {/* Volumetric fiery atmosphere & radiant crimson backdrop halo */}
      <mesh ref={smokeMeshRef} position={[0, 0.4, -3.4]} material={smokeMaterial}>
        <planeGeometry args={[18, 10.5]} />
      </mesh>
      <mesh position={[0, 0.2, -2.8]} material={auraMat}>
        <planeGeometry args={[14, 9]} />
      </mesh>

      {/* Extruded 3D Condensed Anton ARYAN Typography */}
      <group ref={wordGroupRef} position={[0, -1.75, -1.35]}>
        {glyphs.map((g) => (
          <mesh
            key={g.char}
            geometry={g.geometry}
            material={[faceMaterial, sideMaterial]}
            position={[g.offsetX, 0, 0]}
          />
        ))}
      </group>

      {/* Center Foreground Silhouette (original aryan-silhouette.png) */}
      <group ref={portraitRef} position={[0, -0.08, 1.05]}>
        <mesh ref={portraitMeshRef} renderOrder={12} material={silhouetteMaterial}>
          <planeGeometry args={[portraitWidth, portraitHeight]} />
        </mesh>
      </group>

      <EmberParticles
        count={Math.round(70 * profile.particleMultiplier)}
        spreadX={13}
        spreadY={7.5}
        spreadZ={5.5}
        speed={0.28}
        size={0.015}
        color="#7DD3FC"
        hdrMultiplier={1.8}
        floorY={-1.92}
        activeRef={isActiveRef}
      />

      <ChamberFloor
        y={-1.98}
        ringColor="#38BDF8"
        secondaryRingColor="#BAE6FD"
        glowColor="#38BDF8"
        glowOpacity={0.58}
        ringOpacity={0.26}
      />
    </group>
  );
}
