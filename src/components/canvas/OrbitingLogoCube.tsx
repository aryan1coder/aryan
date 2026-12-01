'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RoundedBox } from '@react-three/drei';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { loadSvgAsTexture } from '@/lib/svg-texture';
import { clamp, damp } from '@/lib/webgl';
import { createRadialGlowMaterial } from '@/shaders/atmosphere';
import type { Technology } from '@/types';

export interface OrbitalRingConfig {
  rx: number;
  rz: number;
  rxPhone: number;
  rzPhone: number;
  zOffset: number;
  yBase: number;
  sideTiltY: number;
  frontDipY: number;
  speed: number;
}

interface OrbitingLogoCubeProps {
  tech: Technology;
  slotIndex: number;
  ringConfig: OrbitalRingConfig;
  initialAngle: number;
  isSelected: boolean;
  isDimmed: boolean;
  reducedMotion: boolean;
  scrollProgress: React.MutableRefObject<number>;
  chamberActiveRef: React.MutableRefObject<boolean>;
  onHover: (tech: Technology | null) => void;
  onSelect: (tech: Technology) => void;
}

function createCubeLabelTexture(
  name: string,
  brandColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 44px "Space Grotesk", system-ui, sans-serif';
    ctx.shadowColor = brandColor;
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(name, 256, 62);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Reusable 3D obsidian glass technology cube orbiting continuously along tilted 3D
 * elliptical rings with multi-frequency bobbing, hover slow-down + pull-forward (1.25x),
 * neon edge glow, and click inspection.
 */
export default function OrbitingLogoCube({
  tech,
  slotIndex,
  ringConfig,
  initialAngle,
  isSelected,
  isDimmed,
  reducedMotion,
  scrollProgress,
  chamberActiveRef,
  onHover,
  onSelect,
}: OrbitingLogoCubeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const haloMeshRef = useRef<THREE.Mesh>(null);
  const glassMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const rimMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const [hovered, setHovered] = useState(false);
  const [svgTex, setSvgTex] = useState<THREE.CanvasTexture | null>(null);
  const initializedRef = useRef(false);

  const angleRef = useRef(initialAngle);
  const orbitFactorRef = useRef(1);

  const labelTex = useMemo(
    () => createCubeLabelTexture(tech.name, tech.glowColor),
    [tech.name, tech.glowColor]
  );

  const haloMat = useMemo(
    () => createRadialGlowMaterial(tech.glowColor, 0.24),
    [tech.glowColor]
  );

  useEffect(() => {
    let active = true;
    loadSvgAsTexture({
      logoPath: tech.logoPath,
      brandColor: tech.brandColor,
      needsLightTreatment: tech.needsLightTreatment,
      size: 512,
    }).then((tex) => {
      if (active) setSvgTex(tex);
    });
    return () => {
      active = false;
    };
  }, [tech.logoPath, tech.brandColor, tech.needsLightTreatment]);

  useEffect(() => {
    return () => {
      labelTex.dispose();
    };
  }, [labelTex]);

  useEffect(() => {
    return () => {
      haloMat.dispose();
    };
  }, [haloMat]);

  const active = hovered || isSelected;

  useFrame((state, delta) => {
    if (!chamberActiveRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const aspect = state.viewport.aspect;
    const isPhone = aspect < 0.72;
    const scroll = clamp(scrollProgress.current, 0, 1);

    // Pause/slow orbit smoothly on hover or selection; advance continuously otherwise
    const targetFactor = active || reducedMotion ? 0.04 : 1.0;
    orbitFactorRef.current = damp(orbitFactorRef.current, targetFactor, 6.5, dt);
    angleRef.current += ringConfig.speed * orbitFactorRef.current * dt;

    // Combine time-driven orbital progression with gentle scroll phase offset
    const theta = angleRef.current + (scroll - 0.5) * 0.55;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const rx = isPhone ? ringConfig.rxPhone : ringConfig.rx;
    const rz = isPhone ? ringConfig.rzPhone : ringConfig.rz;

    const tx = rx * cosT;
    let tz = rz * sinT + ringConfig.zOffset;

    // Tilt ring down in front of Aryan (sinT > 0) and elevate behind/on wings, staying below header
    const frontDrop = Math.max(0, sinT) * ringConfig.frontDipY;
    const backLift = Math.max(0, -sinT) * (ringConfig.frontDipY * 0.62);
    const bobY = reducedMotion
      ? 0
      : Math.sin(t * (0.95 + (slotIndex % 4) * 0.14) + slotIndex * 1.1) * 0.13 +
        Math.cos(t * 0.58 + slotIndex * 0.7) * 0.05;

    let ty = ringConfig.yBase + ringConfig.sideTiltY * cosT - frontDrop + backLift + bobY;

    // Central safe-zone guard: never cover Aryan's face/upper chest when sweeping in front
    const faceSafeX = isPhone ? 1.05 : 1.9;
    if (tz > -0.1 && Math.abs(tx) < faceSafeX && ty > -0.82) {
      ty = -0.82 - (faceSafeX - Math.abs(tx)) * 0.25;
    }

    // Vertical stage bounds (below header at y <= 1.55, above LiquidGlassFloor at y >= -1.62)
    ty = clamp(ty, -1.6, 1.55);

    if (active) {
      tz += 0.95;
      ty = Math.min(1.58, ty + 0.1);
    } else if (isDimmed) {
      tz -= 0.45;
    }

    const targetYaw = active ? 0 : -cosT * 0.24;
    const targetPitch = active ? 0 : (reducedMotion ? 0 : Math.sin(t * 0.8 + slotIndex) * 0.08);
    const targetRoll = active ? 0 : (reducedMotion ? 0 : Math.cos(t * 0.7 + slotIndex) * 0.06);

    const baseScale = isPhone ? 0.48 : aspect < 1.15 ? 0.56 : 0.64;
    const targetScale = baseScale * (active ? 1.25 : isDimmed ? 0.76 : 1.0);

    const g = groupRef.current;
    if (g) {
      if (!initializedRef.current) {
        g.position.set(tx, ty, tz);
        g.rotation.set(targetPitch, targetYaw, targetRoll);
        g.scale.setScalar(targetScale);
        initializedRef.current = true;
      } else {
        g.position.x = damp(g.position.x, tx, 7.5, dt);
        g.position.y = damp(g.position.y, ty, 7.5, dt);
        g.position.z = damp(g.position.z, tz, 7.5, dt);
        g.rotation.x = damp(g.rotation.x, targetPitch, 6, dt);
        g.rotation.y = damp(g.rotation.y, targetYaw, 6, dt);
        g.rotation.z = damp(g.rotation.z, targetRoll, 6, dt);
        g.scale.setScalar(damp(g.scale.x, targetScale, 8, dt));
      }
    }

    const hMat = haloMeshRef.current?.material as THREE.ShaderMaterial | undefined;
    if (hMat?.uniforms.uOpacity) {
      hMat.uniforms.uOpacity.value = damp(
        hMat.uniforms.uOpacity.value,
        isDimmed ? 0.03 : active ? 0.68 : 0.2,
        8,
        dt
      );
    }

    if (glassMatRef.current) {
      glassMatRef.current.emissiveIntensity = damp(
        glassMatRef.current.emissiveIntensity,
        active ? 0.62 : 0.05,
        8,
        dt
      );
    }

    if (rimMatRef.current) {
      rimMatRef.current.opacity = damp(
        rimMatRef.current.opacity,
        isDimmed ? 0.06 : active ? 0.95 : 0.22,
        8,
        dt
      );
    }
  });

  return (
    <group ref={groupRef}>
      <group
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect(tech);
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHovered(true);
          onHover(tech);
        }}
        onPointerOut={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          document.body.style.cursor = '';
          setHovered(false);
          onHover(null);
        }}
      >
        {/* Soft circular radial brand backlight halo */}
        <mesh ref={haloMeshRef} position={[0, 0, -0.26]} material={haloMat}>
          <planeGeometry args={[2.15, 2.15]} />
        </mesh>

        {/* Brand neon edge highlight rim (brightens sharply on hover) */}
        <mesh position={[0, 0, -0.215]}>
          <planeGeometry args={[1.18, 1.18]} />
          <meshBasicMaterial
            ref={rimMatRef}
            color={tech.glowColor}
            toneMapped={!active}
            transparent
            opacity={0.22}
          />
        </mesh>

        {/* Midnight navy obsidian glass cube */}
        <RoundedBox args={[1.1, 1.1, 0.42]} radius={0.18} smoothness={4}>
          <meshPhysicalMaterial
            ref={glassMatRef}
            color="#060D1F"
            transparent
            opacity={isDimmed ? 0.46 : 0.96}
            roughness={0.08}
            metalness={0.62}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
            reflectivity={1.0}
            envMapIntensity={2.0}
            emissive={active ? tech.glowColor : '#091326'}
            emissiveIntensity={0.06}
          />
        </RoundedBox>

        {/* Proportional crisp SVG icon */}
        {svgTex && (
          <mesh position={[0, 0.12, 0.225]}>
            <planeGeometry args={[0.68, 0.68]} />
            <meshBasicMaterial
              map={svgTex}
              transparent
              opacity={isDimmed ? 0.28 : 1.0}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Technology label inside cube */}
        <mesh position={[0, -0.34, 0.226]}>
          <planeGeometry args={[0.96, 0.24]} />
          <meshBasicMaterial
            map={labelTex}
            transparent
            opacity={isDimmed ? 0.32 : 0.96}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
