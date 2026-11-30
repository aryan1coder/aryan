'use client';

import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createRadialGlowMaterial } from '@/shaders/atmosphere';

interface ChamberFloorProps {
  y?: number;
  ringColor?: string;
  secondaryRingColor?: string;
  glowColor?: string;
  glowOpacity?: number;
  ringOpacity?: number;
  hdrRings?: boolean;
  showGrid?: boolean;
}

/**
 * Per-chamber luminous concentric rings, warm reflected light pool, and
 * sub-floor transition backing beneath the shared LiquidGlassFloor surface.
 */
export default function ChamberFloor({
  y = -1.92,
  ringColor = '#FF8A00',
  secondaryRingColor = '#FFFFFF',
  glowColor = '#FF3B00',
  glowOpacity = 0.45,
  ringOpacity = 0.55,
  hdrRings = false,
  showGrid = false,
}: ChamberFloorProps) {
  const glowMat = useMemo(
    () => createRadialGlowMaterial(glowColor, glowOpacity),
    [glowColor, glowOpacity]
  );

  const primaryRingMat = useMemo(() => {
    const col = new THREE.Color(ringColor).multiplyScalar(hdrRings ? 1.55 : 1.0);
    return new THREE.MeshBasicMaterial({
      color: col,
      toneMapped: !hdrRings,
      transparent: true,
      opacity: ringOpacity,
      side: THREE.DoubleSide,
    });
  }, [ringColor, ringOpacity, hdrRings]);

  const outerRingMat = useMemo(() => {
    const col = new THREE.Color(secondaryRingColor).multiplyScalar(hdrRings ? 1.35 : 0.9);
    return new THREE.MeshBasicMaterial({
      color: col,
      toneMapped: !hdrRings,
      transparent: true,
      opacity: ringOpacity * 0.6,
      side: THREE.DoubleSide,
    });
  }, [secondaryRingColor, ringOpacity, hdrRings]);

  useEffect(() => {
    return () => {
      glowMat.dispose();
      primaryRingMat.dispose();
      outerRingMat.dispose();
    };
  }, [glowMat, primaryRingMat, outerRingMat]);

  const radii = useMemo(() => [1.5, 2.5, 3.7, 5.2], []);

  return (
    <group position={[0, y, 0]}>
      {/* Warm reflected light pool directly beneath foreground subject */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.008, 0.25]}
        renderOrder={2}
        material={glowMat}
      >
        <planeGeometry args={[11, 8.5]} />
      </mesh>

      {radii.map((r, idx) => (
        <mesh
          key={r}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.014 + idx * 0.002, 0.25]}
          renderOrder={3}
          material={idx % 2 === 0 ? primaryRingMat : outerRingMat}
        >
          <ringGeometry args={[r - 0.018, r + 0.018, 128]} />
        </mesh>
      ))}

      {showGrid && (
        <gridHelper
          args={[26, 26, '#FF8A00', '#1B1B24']}
          position={[0, 0.018, -1.2]}
        />
      )}
    </group>
  );
}
