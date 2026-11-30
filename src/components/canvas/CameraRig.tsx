'use client';

import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAMBER_Y } from '@/data/portfolio';
import { clamp, damp } from '@/lib/webgl';
import type { SceneProgress } from '@/types';

interface CameraRigProps {
  sceneProgressRef: React.MutableRefObject<SceneProgress>;
  selectedProjectIndex: number;
  prefersReducedMotion: boolean;
}

/**
 * Single centralized R3F camera controller orchestrating:
 * - Seamless vertical chamber travel along connected exhibition Y axis
 * - Chamber-specific scroll depth / Z fly-through choreography
 * - Subtle pointer parallax tracked across window without fighting scroll
 */
export default function CameraRig({
  sceneProgressRef,
  selectedProjectIndex,
  prefersReducedMotion,
}: CameraRigProps) {
  const pointerNormRef = useRef({ x: 0, y: 0 });
  const lookTargetRef = useRef(new THREE.Vector3(0, 0.15, -2));

  useEffect(() => {
    if (prefersReducedMotion) return;
    const onMove = (e: PointerEvent) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      pointerNormRef.current.x = (e.clientX / w - 0.5) * 2;
      pointerNormRef.current.y = -(e.clientY / h - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [prefersReducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.25);
    const p = sceneProgressRef.current;
    const aspect = state.viewport.aspect;
    const isPhone = aspect < 0.68;
    const isTablet = aspect >= 0.68 && aspect < 1.2;

    const ptrX = prefersReducedMotion ? 0 : pointerNormRef.current.x;
    const ptrY = prefersReducedMotion ? 0 : pointerNormRef.current.y;

    const camYBase = p.activeCameraY;

    // Derive nearest chamber offset for subtle chamber-specific depth choreography
    const dHero = Math.abs(camYBase - CHAMBER_Y.hero);
    const dUniv = Math.abs(camYBase - CHAMBER_Y.universe);
    const dTime = Math.abs(camYBase - CHAMBER_Y.timeline);
    const dProj = Math.abs(camYBase - CHAMBER_Y.projects);
    const dMani = Math.abs(camYBase - CHAMBER_Y.manifesto);
    const dCont = Math.abs(camYBase - CHAMBER_Y.contact);

    const wHero = clamp(1 - dHero / 14, 0, 1);
    const wUniv = clamp(1 - dUniv / 14, 0, 1);
    const wTime = clamp(1 - dTime / 14, 0, 1);
    const wProj = clamp(1 - dProj / 14, 0, 1);
    const wMani = clamp(1 - dMani / 14, 0, 1);
    const wCont = clamp(1 - dCont / 14, 0, 1);

    // Base camera Z per chamber adapted for desktop / tablet / mobile
    const aspectPull = isPhone ? 3.2 : isTablet ? 1.45 : 0;

    // 1. Hero: fly through fiery ARYAN chamber on downward scroll (reversible), framing full shoes & reflection
    const heroZ = (8.55 + aspectPull * 0.85) - clamp(p.hero, 0, 1) * 3.8;
    const heroLookY = 0.02;

    // 2. Tech Universe: full-screen wide orbital storm immersion
    const univZ = (9.0 + aspectPull * 1.15) - clamp(p.universe, 0, 1) * 0.9;
    const univLookY = 0.16;

    // 3. Timeline: wide view framing top-right Golden Clock + bottom silhouette shoes & floor rings
    const timeZ = (9.45 + aspectPull * 1.15) - clamp(p.timeline, 0, 1) * 0.65;
    const timeLookY = 0.04;

    // 4. Projects Cinema Wall: sweeping 2-tier amphitheater framing all 8 screens + floating pose shoes
    const normProj = selectedProjectIndex / 7 - 0.5;
    const projPanX = isPhone ? 0 : normProj * 0.45;
    const projZ = (9.75 + aspectPull * 1.05) - clamp(p.projects, 0, 1) * 0.65;
    const projLookY = 0.14;

    // 5. Portrait Spotlight / Manifesto: center-zoom dolly inward
    const maniZ = (7.8 + aspectPull * 0.9) - clamp(p.manifesto, 0, 1) * 1.45;
    const maniLookY = 0.08;

    // 6. Contact Command Deck: angled full deck, floating side pose shoes & reflections
    const contZ = (9.35 + aspectPull * 1.4) - clamp(p.contact, 0, 1) * 0.4;
    const contLookY = -0.06;

    const sumW = Math.max(0.001, wHero + wUniv + wTime + wProj + wMani + wCont);

    const targetZ =
      (heroZ * wHero +
        univZ * wUniv +
        timeZ * wTime +
        projZ * wProj +
        maniZ * wMani +
        contZ * wCont) /
      sumW;

    const targetX =
      (projPanX * wProj) / sumW + ptrX * (isPhone ? 0.12 : 0.34);

    const lookOffsetY =
      (heroLookY * wHero +
        univLookY * wUniv +
        timeLookY * wTime +
        projLookY * wProj +
        maniLookY * wMani +
        contLookY * wCont) /
      sumW;

    const targetY = camYBase + 0.22 + ptrY * (isPhone ? 0.06 : 0.16);
    const desiredLookY = camYBase + lookOffsetY;

    const cam = state.camera;
    const largeJump = Math.abs(targetY - cam.position.y) > 9.0;

    cam.position.x = damp(cam.position.x, targetX, 7.5, dt);
    cam.position.y = largeJump ? targetY : damp(cam.position.y, targetY, 24, dt);
    cam.position.z = largeJump ? targetZ : damp(cam.position.z, targetZ, 9.0, dt);

    lookTargetRef.current.x = damp(lookTargetRef.current.x, projPanX * wProj * 0.4, 7.5, dt);
    lookTargetRef.current.y = largeJump
      ? desiredLookY
      : damp(lookTargetRef.current.y, desiredLookY, 24, dt);
    lookTargetRef.current.z = damp(lookTargetRef.current.z, -1.6, 8.0, dt);

    cam.lookAt(lookTargetRef.current);
  });

  return null;
}
