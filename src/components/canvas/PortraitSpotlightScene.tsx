'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAMBER_Y, PROFILE } from '@/data/portfolio';
import { useCachedTexture } from '@/hooks/useCachedTexture';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';
import { buildGuardianParticleGeometry } from '@/lib/particle-sampler';
import { getTransparentFallbackTexture } from '@/lib/textures';
import { clamp, damp } from '@/lib/webgl';
import {
  createParticleAssemblyMaterial,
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

const PORTRAIT_HEIGHT = 3.0;
const PORTRAIT_WIDTH = PORTRAIT_HEIGHT * (1792 / 2400);
const DRAGON_HEIGHT = 3.68;
const DRAGON_WIDTH = DRAGON_HEIGHT * (575 / 539);

/**
 * About / Chronosphere Particle-Assembly Guardian Chamber:
 * - 10,000+ dynamic 3D particles converge inward from orbital/time-stream space
 *   and assemble into BOTH the back-facing user silhouette (`aryan-floating-back.png`)
 *   and the surrounding coiling blue winged dragon-snake (`dragon-snake.png`)
 * - Subtle idle breathing/levitation + interactive mouse/scroll dispersion-and-reassembly
 * - Keeps the left-hand glassmorphic auto-typed About card completely clear & legible
 */
export default function PortraitSpotlightScene({
  sceneProgressRef,
}: PortraitSpotlightSceneProps) {
  const profile = useDeviceProfile();
  const loadedBack = useCachedTexture(PROFILE.portraits.floatingBack);
  const loadedDragon = useCachedTexture(PROFILE.portraits.dragonSnake);
  const backTexture = loadedBack ?? getTransparentFallbackTexture();
  const dragonTexture = loadedDragon ?? getTransparentFallbackTexture();

  const chamberRef = useRef<THREE.Group>(null);
  const isActiveRef = useRef(false);
  const wasVisibleRef = useRef(false);
  const emblemGroupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const dragonAnchorRef = useRef<THREE.Mesh>(null);
  const backAnchorRef = useRef<THREE.Mesh>(null);
  const smokeRef = useRef<THREE.Mesh>(null);

  const assembleProgressRef = useRef(0.06);
  const prevScrollRef = useRef(0);
  const scrollRippleRef = useRef(0);
  const pointerActiveRef = useRef(0);
  const pointerLocalRef = useRef(new THREE.Vector3(0, 0, 0));

  // Keep >= 10,000 dynamic particles in a single Points draw call, clamped smoothly for GPU safety
  const particleCount = useMemo(() => {
    if (profile.performanceTier === 'low' || profile.tier === 'mobile') return 10200;
    if (profile.performanceTier === 'medium') return 11000;
    return 11800;
  }, [profile.performanceTier, profile.tier]);

  const dragonImage = loadedDragon?.image
    ? (loadedDragon.image as CanvasImageSource)
    : null;
  const backImage = loadedBack?.image
    ? (loadedBack.image as CanvasImageSource)
    : null;

  const particleGeo = useMemo(
    () =>
      buildGuardianParticleGeometry({
        count: particleCount,
        dragonImg: dragonImage,
        backImg: backImage,
        dragonDims: {
          width: DRAGON_WIDTH,
          height: DRAGON_HEIGHT,
          yOffset: 0.08,
        },
        backDims: {
          width: PORTRAIT_WIDTH,
          height: PORTRAIT_HEIGHT,
          yOffset: -0.22,
        },
      }),
    [particleCount, dragonImage, backImage]
  );

  const particleMat = useMemo(() => createParticleAssemblyMaterial(), []);

  // Subtle low-opacity deep-navy depth silhouettes behind the 10,000+ particles to ground scale
  const backAnchorMat = useMemo(() => {
    return createPortraitStageMaterial(getTransparentFallbackTexture(), {
      rimColor: '#00d4ff',
      goldColor: '#BAE6FD',
      rimStrength: 0.35,
      opacity: 0.24,
    });
  }, []);

  const dragonAnchorMat = useMemo(() => {
    return createPortraitStageMaterial(getTransparentFallbackTexture(), {
      rimColor: '#00d4ff',
      goldColor: '#38BDF8',
      rimStrength: 0.32,
      sway: 0.028,
      opacity: 0.22,
    });
  }, []);

  const smokeMat = useMemo(
    () =>
      createSmokeBackdropMaterial({
        intensity: 0.54,
        colorHot: '#38BDF8',
        colorDeep: '#061530',
        colorGold: '#7DD3FC',
      }),
    []
  );

  const glowMat = useMemo(() => createRadialGlowMaterial('#00d4ff', 0.44), []);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
    };
  }, [particleGeo]);

  useEffect(() => {
    return () => {
      particleMat.dispose();
      backAnchorMat.dispose();
      dragonAnchorMat.dispose();
      smokeMat.dispose();
      glowMat.dispose();
    };
  }, [particleMat, backAnchorMat, dragonAnchorMat, smokeMat, glowMat]);

  useFrame((state, delta) => {
    const chamber = chamberRef.current;
    if (!chamber) return;
    const p = sceneProgressRef.current;
    const isVisible = Math.abs(p.activeCameraY - CHAMBER_Y.manifesto) < 20;
    isActiveRef.current = isVisible;
    chamber.visible = isVisible;

    if (!isVisible) {
      if (wasVisibleRef.current) {
        wasVisibleRef.current = false;
        // Reset convergence cleanly so re-entering #about replays particles flying inward
        assembleProgressRef.current = 0.06;
      }
      return;
    }

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const aspect = state.viewport.aspect;
    const isPhone = aspect < 0.72;
    const scroll = clamp(p.manifesto, 0, 1);

    if (!wasVisibleRef.current) {
      wasVisibleRef.current = true;
      prevScrollRef.current = scroll;
    }

    const sMat = smokeRef.current?.material as THREE.ShaderMaterial | undefined;
    if (sMat?.uniforms.uTime) sMat.uniforms.uTime.value = t;

    const bAncMat = backAnchorRef.current?.material as THREE.ShaderMaterial | undefined;
    if (bAncMat?.uniforms.uMap && bAncMat.uniforms.uMap.value !== backTexture) {
      bAncMat.uniforms.uMap.value = backTexture;
    }
    if (bAncMat?.uniforms.uTime) bAncMat.uniforms.uTime.value = t;

    const dAncMat = dragonAnchorRef.current?.material as THREE.ShaderMaterial | undefined;
    if (dAncMat?.uniforms.uMap && dAncMat.uniforms.uMap.value !== dragonTexture) {
      dAncMat.uniforms.uMap.value = dragonTexture;
    }
    if (dAncMat?.uniforms.uTime) dAncMat.uniforms.uTime.value = t;

    // Detect active scroll movement to trigger subtle temporary dispersion shimmer before re-settling
    const scrollDelta = Math.abs(scroll - prevScrollRef.current);
    prevScrollRef.current = scroll;
    if (scrollDelta > 0.002 && !profile.prefersReducedMotion) {
      scrollRippleRef.current = clamp(scrollRippleRef.current + scrollDelta * 6.5, 0, 0.85);
    }
    scrollRippleRef.current = damp(scrollRippleRef.current, 0, 4.5, dt);

    // Smooth automatic particle convergence (~1.35s settle upon entering About) + scroll boost
    if (profile.prefersReducedMotion) {
      assembleProgressRef.current = 1.0;
    } else {
      const targetAssemble = clamp(0.88 + scroll * 0.12, 0.88, 1.0);
      assembleProgressRef.current = damp(assembleProgressRef.current, targetAssemble, 2.2, dt);
    }

    const baseX = isPhone ? 0.12 : 1.92;
    const baseY = isPhone ? -0.35 : -0.05;
    const floatY = profile.prefersReducedMotion ? 0 : Math.sin(t * 1.15) * 0.075;
    const groupScale = isPhone ? 0.64 : 0.96;

    // Map viewport pointer coordinates into guardian group local XY space for subtle hover dispersion
    if (emblemGroupRef.current) {
      emblemGroupRef.current.position.x = damp(emblemGroupRef.current.position.x, baseX, 6, dt);
      emblemGroupRef.current.position.y = damp(
        emblemGroupRef.current.position.y,
        baseY + floatY,
        6,
        dt
      );
      emblemGroupRef.current.scale.setScalar(
        damp(emblemGroupRef.current.scale.x, groupScale, 6, dt)
      );
      if (!profile.prefersReducedMotion) {
        emblemGroupRef.current.rotation.y =
          Math.sin(t * 0.45) * 0.1 + (scroll - 0.5) * 0.24;
      }

      const pointerWorldX = state.pointer.x * state.viewport.width * 0.5;
      const pointerWorldY = state.pointer.y * state.viewport.height * 0.5;
      const invScale = 1 / Math.max(0.4, emblemGroupRef.current.scale.x);
      const lx = (pointerWorldX - emblemGroupRef.current.position.x) * invScale;
      const ly = (pointerWorldY - emblemGroupRef.current.position.y) * invScale;
      pointerLocalRef.current.set(lx, ly, 0);
      const hoveringGuardian = Math.hypot(lx, ly) < 2.25 && !isPhone && !profile.prefersReducedMotion;
      pointerActiveRef.current = damp(
        pointerActiveRef.current,
        hoveringGuardian ? 1.0 : 0.0,
        5.5,
        dt
      );
    }

    const ptMat = pointsRef.current?.material as THREE.ShaderMaterial | undefined;
    if (ptMat?.uniforms) {
      if (ptMat.uniforms.uTime) ptMat.uniforms.uTime.value = t;
      if (ptMat.uniforms.uAssemble) ptMat.uniforms.uAssemble.value = assembleProgressRef.current;
      if (ptMat.uniforms.uPixelRatio) {
        ptMat.uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 1.5);
      }
      if (ptMat.uniforms.uBaseSize) {
        ptMat.uniforms.uBaseSize.value = isPhone ? 14.0 : 18.2;
      }
      if (ptMat.uniforms.uPointer) {
        (ptMat.uniforms.uPointer.value as THREE.Vector3).copy(pointerLocalRef.current);
      }
      if (ptMat.uniforms.uPointerActive) {
        ptMat.uniforms.uPointerActive.value = pointerActiveRef.current;
      }
      if (ptMat.uniforms.uScrollRipple) {
        ptMat.uniforms.uScrollRipple.value = scrollRippleRef.current;
      }
    }

    // Subtle anchor ghost fade-in only after particles mostly converge
    const anchorFade = clamp((assembleProgressRef.current - 0.55) / 0.45, 0, 1);
    if (dAncMat?.uniforms.uOpacity) dAncMat.uniforms.uOpacity.value = 0.22 * anchorFade;
    if (bAncMat?.uniforms.uOpacity) bAncMat.uniforms.uOpacity.value = 0.24 * anchorFade;
  });

  return (
    <group ref={chamberRef} position={[0, CHAMBER_Y.manifesto, 0]}>
      <pointLight position={[1.9, 1.5, -2.0]} color="#00d4ff" intensity={15} distance={22} />
      <pointLight position={[-2.6, 2.2, 2.8]} color="#38BDF8" intensity={5.2} distance={18} />
      <pointLight position={[3.8, 1.6, 2.8]} color="#BAE6FD" intensity={5.5} distance={16} />

      <mesh ref={smokeRef} position={[0.4, 0.25, -2.8]} material={smokeMat}>
        <planeGeometry args={[17, 10]} />
      </mesh>
      <mesh position={[1.9, 0.2, -2.2]} material={glowMat}>
        <planeGeometry args={[12, 8.5]} />
      </mesh>

      {/* 10,000+ Particle Assembly Guardian Group (Back-Facing User + Blue Winged Dragon-Snake) */}
      <group ref={emblemGroupRef} position={[1.92, -0.05, 0.35]}>
        {/* Subtle volumetric deep-navy ghost depth backing */}
        <mesh
          ref={dragonAnchorRef}
          position={[0, 0.08, -0.2]}
          renderOrder={8}
          material={dragonAnchorMat}
        >
          <planeGeometry args={[DRAGON_WIDTH, DRAGON_HEIGHT]} />
        </mesh>
        <mesh
          ref={backAnchorRef}
          position={[0, -0.22, -0.02]}
          renderOrder={9}
          material={backAnchorMat}
        >
          <planeGeometry args={[PORTRAIT_WIDTH, PORTRAIT_HEIGHT]} />
        </mesh>

        {/* Primary 10,000+ Dynamic Chronosphere Particle Point Cloud */}
        <points
          ref={pointsRef}
          geometry={particleGeo}
          material={particleMat}
          renderOrder={11}
          frustumCulled={false}
        />

        {/* Framing Chronosphere orbital astrolabe rings */}
        <mesh rotation={[0.45, 0.2, 0]}>
          <torusGeometry args={[2.04, 0.01, 8, 72]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.26} />
        </mesh>
        <mesh rotation={[-0.68, -0.25, 0.32]} position={[0, -0.4, 0]}>
          <torusGeometry args={[1.7, 0.008, 8, 64]} />
          <meshBasicMaterial color="#00d4ff" transparent opacity={0.22} />
        </mesh>
      </group>

      <EmberParticles
        count={Math.round(48 * profile.particleMultiplier)}
        spreadX={13}
        spreadY={7}
        spreadZ={5.5}
        speed={0.24}
        size={0.014}
        color="#38BDF8"
        hdrMultiplier={1.7}
        floorY={-1.95}
        activeRef={isActiveRef}
      />

      <ChamberFloor
        y={-2.02}
        ringColor="#38BDF8"
        secondaryRingColor="#BAE6FD"
        glowColor="#00d4ff"
        glowOpacity={0.52}
        ringOpacity={0.36}
      />
    </group>
  );
}
