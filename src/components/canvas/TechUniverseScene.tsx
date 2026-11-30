'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAMBER_Y, PROFILE, TECHNOLOGIES } from '@/data/portfolio';
import { useCachedTexture } from '@/hooks/useCachedTexture';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';
import { getTransparentFallbackTexture } from '@/lib/textures';
import { clamp } from '@/lib/webgl';
import {
  createEnergyRibbonMaterial,
  createPortraitStageMaterial,
  createRadialGlowMaterial,
  createSmokeBackdropMaterial,
} from '@/shaders/atmosphere';
import type { SceneProgress, TechCategory, Technology } from '@/types';
import ChamberFloor from '@/components/canvas/ChamberFloor';
import EmberParticles from '@/components/canvas/EmberParticles';
import OrbitingLogoCube, { type OrbitalRingConfig } from '@/components/canvas/OrbitingLogoCube';

interface TechUniverseSceneProps {
  sceneProgressRef: React.MutableRefObject<SceneProgress>;
  categoryFilter: 'ALL' | TechCategory;
  selectedTechId: string | null;
  onHoverTech: (tech: Technology | null) => void;
  onSelectTech: (tech: Technology) => void;
}

/**
 * 3 tilted 3D elliptical orbital rings around Aryan's center portrait [0, -0.1, 0]:
 * - Ring 0 (Inner-Front): 6 cubes
 * - Ring 1 (Mid-Tilted Counter-Orbit): 7 cubes
 * - Ring 2 (Wide Outer-Back): 6 cubes
 */
const ORBITAL_RINGS: [OrbitalRingConfig, OrbitalRingConfig, OrbitalRingConfig] = [
  {
    rx: 3.35,
    rz: 2.05,
    rxPhone: 1.55,
    rzPhone: 1.25,
    zOffset: 0.15,
    yBase: -0.15,
    sideTiltY: 0.68,
    frontDipY: 1.08,
    speed: 0.16,
  },
  {
    rx: 4.55,
    rz: 2.55,
    rxPhone: 1.88,
    rzPhone: 1.55,
    zOffset: -0.05,
    yBase: -0.05,
    sideTiltY: -0.92,
    frontDipY: 1.22,
    speed: -0.115,
  },
  {
    rx: 5.7,
    rz: 3.05,
    rxPhone: 2.15,
    rzPhone: 1.85,
    zOffset: -0.35,
    yBase: -0.08,
    sideTiltY: 1.12,
    frontDipY: 1.15,
    speed: 0.085,
  },
];

const RING_PHASES = [0.2, 0.7, 1.35] as const;

/**
 * Reference 5 — THE TECH UNIVERSE:
 * - Original aryan-cutout.png centered inside fiery crimson/amber volumetric aura
 * - 19 obsidian glass cubes continuously orbiting across 3 tilted 3D elliptical rings
 * - Sweeping fiery crimson-orange (#FF3B00) & amber (#FFB800) 3D TubeGeometry energy ribbons
 * - Rising embers and glossy reflections on the LiquidGlassFloor below
 */
export default function TechUniverseScene({
  sceneProgressRef,
  categoryFilter,
  selectedTechId,
  onHoverTech,
  onSelectTech,
}: TechUniverseSceneProps) {
  const profile = useDeviceProfile();
  const loadedCutout = useCachedTexture(PROFILE.portraits.cutout);
  const cutoutTexture = loadedCutout ?? getTransparentFallbackTexture();

  const chamberRef = useRef<THREE.Group>(null);
  const isActiveRef = useRef(false);
  const portraitRef = useRef<THREE.Mesh>(null);
  const smokeRef = useRef<THREE.Mesh>(null);
  const ribbonMainRef = useRef<THREE.Mesh>(null);
  const ribbonSubRef = useRef<THREE.Mesh>(null);
  const universeScrollRef = useRef(0);

  const portraitMat = useMemo(() => {
    return createPortraitStageMaterial(getTransparentFallbackTexture(), {
      rimColor: '#FF8A00',
      goldColor: '#FFB800',
      rimStrength: 0.5,
      fadeStart: 0.22,
      fadeEnd: 0.0,
      radialEdgeFade: 0.14,
      opacity: 1.0,
    });
  }, []);

  const smokeMat = useMemo(
    () =>
      createSmokeBackdropMaterial({
        intensity: 0.62,
        colorHot: '#FF3B00',
        colorDeep: '#4B1200',
        colorGold: '#FFB800',
      }),
    []
  );

  const glowMat = useMemo(() => createRadialGlowMaterial('#FF3B00', 0.44), []);

  // Sweeping crimson-orange & amber 3D TubeGeometry energy ribbons encircling the orbital space
  const { ribbonMainGeo, ribbonSubGeo } = useMemo(() => {
    const mainPts = [
      new THREE.Vector3(-6.2, -1.65, -0.6),
      new THREE.Vector3(-3.8, -1.25, 1.45),
      new THREE.Vector3(-1.1, -0.92, 1.35),
      new THREE.Vector3(1.25, -0.15, -1.1),
      new THREE.Vector3(2.8, 0.85, -0.65),
      new THREE.Vector3(0.0, 0.95, -1.55),
      new THREE.Vector3(-2.9, 0.55, 0.95),
      new THREE.Vector3(-0.4, -0.82, 1.4),
      new THREE.Vector3(3.4, -1.05, 0.65),
      new THREE.Vector3(6.2, -1.6, -0.5),
    ];

    const subPts = [
      new THREE.Vector3(-5.9, -1.85, -1.0),
      new THREE.Vector3(-2.9, -1.5, 1.25),
      new THREE.Vector3(-0.2, -1.18, 1.15),
      new THREE.Vector3(1.65, -0.25, -0.75),
      new THREE.Vector3(0.55, 0.68, -1.25),
      new THREE.Vector3(-1.75, 0.35, 0.72),
      new THREE.Vector3(0.65, -0.92, 1.25),
      new THREE.Vector3(4.2, -1.2, 0.35),
      new THREE.Vector3(6.1, -1.8, -0.7),
    ];

    return {
      ribbonMainGeo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mainPts), 140, 0.038, 10, false),
      ribbonSubGeo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(subPts), 140, 0.022, 8, false),
    };
  }, []);

  const ribbonMainMat = useMemo(
    () =>
      createEnergyRibbonMaterial({
        coreColor: '#FFB800',
        edgeColor: '#FF3B00',
        hdrBoost: 1.95,
        speed: 0.72,
        opacity: 0.95,
      }),
    []
  );

  const ribbonSubMat = useMemo(
    () =>
      createEnergyRibbonMaterial({
        coreColor: '#FFFFFF',
        edgeColor: '#FF8A00',
        hdrBoost: 1.55,
        speed: 0.92,
        opacity: 0.72,
      }),
    []
  );

  // Evenly distribute all 19 cubes around their respective orbital rings
  const techOrbitAssignments = useMemo(() => {
    const layerCounts = [0, 0, 0];
    TECHNOLOGIES.forEach((t) => {
      layerCounts[t.orbitLayer] = (layerCounts[t.orbitLayer] ?? 0) + 1;
    });
    const layerCursors = [0, 0, 0];
    return TECHNOLOGIES.map((tech) => {
      const layer = tech.orbitLayer;
      const totalInLayer = Math.max(1, layerCounts[layer] ?? 1);
      const posInLayer = layerCursors[layer] ?? 0;
      layerCursors[layer] = posInLayer + 1;
      const initialAngle = (posInLayer / totalInLayer) * Math.PI * 2 + (RING_PHASES[layer] ?? 0);
      return {
        tech,
        ringConfig: ORBITAL_RINGS[layer],
        initialAngle,
      };
    });
  }, []);

  useEffect(() => {
    return () => {
      portraitMat.dispose();
      smokeMat.dispose();
      glowMat.dispose();
      ribbonMainGeo.dispose();
      ribbonSubGeo.dispose();
      ribbonMainMat.dispose();
      ribbonSubMat.dispose();
    };
  }, [
    portraitMat,
    smokeMat,
    glowMat,
    ribbonMainGeo,
    ribbonSubGeo,
    ribbonMainMat,
    ribbonSubMat,
  ]);

  const portraitHeight = 3.55;
  const portraitWidth = portraitHeight * (1792 / 2400);

  useFrame((state) => {
    const chamber = chamberRef.current;
    if (!chamber) return;
    const p = sceneProgressRef.current;
    const isVisible = Math.abs(p.activeCameraY - CHAMBER_Y.universe) < 19;
    isActiveRef.current = isVisible;
    chamber.visible = isVisible;
    if (!isVisible) return;

    const t = state.clock.elapsedTime;
    const scroll = clamp(p.universe, 0, 1);
    universeScrollRef.current = scroll;

    const sMat = smokeRef.current?.material as THREE.ShaderMaterial | undefined;
    if (sMat?.uniforms.uTime) sMat.uniforms.uTime.value = t;

    const pMat = portraitRef.current?.material as THREE.ShaderMaterial | undefined;
    if (pMat?.uniforms.uMap && pMat.uniforms.uMap.value !== cutoutTexture) {
      pMat.uniforms.uMap.value = cutoutTexture;
    }
    if (pMat?.uniforms.uTime) pMat.uniforms.uTime.value = t;
    if (pMat?.uniforms.uRimStrength) {
      pMat.uniforms.uRimStrength.value = 0.45 + clamp(scroll * 2.0, 0, 1) * 0.18;
    }

    const rMainMat = ribbonMainRef.current?.material as THREE.ShaderMaterial | undefined;
    if (rMainMat?.uniforms.uTime) rMainMat.uniforms.uTime.value = t;
    if (rMainMat?.uniforms.uProgress) {
      rMainMat.uniforms.uProgress.value = clamp(0.45 + scroll * 0.6, 0.45, 1.0);
    }
    const rSubMat = ribbonSubRef.current?.material as THREE.ShaderMaterial | undefined;
    if (rSubMat?.uniforms.uTime) rSubMat.uniforms.uTime.value = t + 0.9;
    if (rSubMat?.uniforms.uProgress) {
      rSubMat.uniforms.uProgress.value = clamp(0.4 + scroll * 0.65, 0.4, 1.0);
    }

    if (portraitRef.current && !profile.prefersReducedMotion) {
      portraitRef.current.position.y = -0.2 + Math.sin(t * 1.1) * 0.025;
    }
  });

  return (
    <group ref={chamberRef} position={[0, CHAMBER_Y.universe, 0]}>
      <pointLight position={[0, 1.5, -2.5]} color="#FF3B00" intensity={16} distance={22} />
      <pointLight position={[-3.5, 2.5, 2.5]} color="#FFB800" intensity={6} distance={18} />
      <pointLight position={[3.5, 2.0, 2.5]} color="#38BDF8" intensity={3.8} distance={18} />

      <mesh ref={smokeRef} position={[0, 0.35, -3.5]} material={smokeMat}>
        <planeGeometry args={[18, 10.5]} />
      </mesh>
      <mesh position={[0, 0.4, -2.8]} material={glowMat}>
        <planeGeometry args={[12.5, 8.5]} />
      </mesh>

      {/* Central Portrait Anchor (original aryan-cutout.png) */}
      <mesh ref={portraitRef} position={[0, -0.2, 0.25]} material={portraitMat}>
        <planeGeometry args={[portraitWidth, portraitHeight]} />
      </mesh>

      {/* Swirling Glowing Molten Energy Ribbons wrapping around orbital space */}
      <mesh ref={ribbonMainRef} geometry={ribbonMainGeo} material={ribbonMainMat} />
      <mesh ref={ribbonSubRef} geometry={ribbonSubGeo} material={ribbonSubMat} />

      {/* All 19 Real Technology Cubes continuously orbiting across 3 tilted 3D elliptical rings */}
      {techOrbitAssignments.map(({ tech, ringConfig, initialAngle }, idx) => {
        const isDimmed = categoryFilter !== 'ALL' && tech.category !== categoryFilter;
        return (
          <OrbitingLogoCube
            key={tech.id}
            tech={tech}
            slotIndex={idx}
            ringConfig={ringConfig}
            initialAngle={initialAngle}
            isSelected={selectedTechId === tech.id}
            isDimmed={isDimmed}
            reducedMotion={profile.prefersReducedMotion}
            scrollProgress={universeScrollRef}
            chamberActiveRef={isActiveRef}
            onHover={onHoverTech}
            onSelect={onSelectTech}
          />
        );
      })}

      <EmberParticles
        count={Math.round(72 * profile.particleMultiplier)}
        spreadX={14}
        spreadY={7}
        spreadZ={6}
        speed={0.25}
        size={0.015}
        color="#FFB800"
        hdrMultiplier={1.9}
        floorY={-1.95}
        activeRef={isActiveRef}
      />

      <ChamberFloor
        y={-2.02}
        ringColor="#FF8A00"
        secondaryRingColor="#FF3B00"
        glowColor="#FF3B00"
        glowOpacity={0.55}
        ringOpacity={0.28}
      />
    </group>
  );
}
