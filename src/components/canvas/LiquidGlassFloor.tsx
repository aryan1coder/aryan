'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAMBER_Y } from '@/data/portfolio';
import { createLiquidGlassRippleMaterial } from '@/shaders/atmosphere';
import type { SceneProgress } from '@/types';

const CHAMBER_FLOORS = [
  { camY: CHAMBER_Y.hero, floorY: CHAMBER_Y.hero - 1.98 },
  { camY: CHAMBER_Y.universe, floorY: CHAMBER_Y.universe - 2.02 },
  { camY: CHAMBER_Y.timeline, floorY: CHAMBER_Y.timeline - 2.0 },
  { camY: CHAMBER_Y.projects, floorY: CHAMBER_Y.projects - 2.02 },
  { camY: CHAMBER_Y.manifesto, floorY: CHAMBER_Y.manifesto - 2.02 },
  { camY: CHAMBER_Y.contact, floorY: CHAMBER_Y.contact - 2.02 },
] as const;

interface LiquidGlassFloorProps {
  sceneProgressRef: React.MutableRefObject<SceneProgress>;
  resolution?: number;
  blur?: [number, number];
  reducedMotion?: boolean;
}

/**
 * Shared Liquid Glass Floor across all 3D chambers:
 * - Staggers MeshReflectorMaterial mount (~600ms after initial frame) so startup never freezes
 * - Uses safe tier resolution (256 low/medium, 512 high) and light blur [160, 50]
 * - Animated GLSL liquid-glass surface ripple & #FF3B00 / #FFB800 Fresnel sheen (renderOrder=1)
 */
export default function LiquidGlassFloor({
  sceneProgressRef,
  resolution = 256,
  blur = [160, 50],
  reducedMotion = false,
}: LiquidGlassFloorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const rippleMeshRef = useRef<THREE.Mesh>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const reflectorMatRef = useRef<any>(null);
  const [reflectorReady, setReflectorReady] = useState(false);

  const rippleMat = useMemo(() => createLiquidGlassRippleMaterial(), []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setReflectorReady(true);
    }, 750);
    return () => {
      window.clearTimeout(timer);
      rippleMat.dispose();
    };
  }, [rippleMat]);

  useLayoutEffect(() => {
    if (!reflectorReady) return;
    const mat = reflectorMatRef.current as THREE.MeshStandardMaterial | null;
    if (!mat || mat.userData.liquidGlassPatched) return;
    mat.userData.liquidGlassPatched = true;

    const origOnBeforeCompile = mat.onBeforeCompile.bind(mat);
    mat.customProgramCacheKey = () => 'liquid-glass-reflector-v2';
    mat.onBeforeCompile = (shader, renderer) => {
      origOnBeforeCompile(shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        'diffuseColor.rgb = diffuseColor.rgb * ((1.0 - min(1.0, mirror)) + newMerge.rgb * mixStrength);',
        `diffuseColor.rgb = diffuseColor.rgb * ((1.0 - min(1.0, mirror)) + newMerge.rgb * mixStrength);
         totalEmissiveRadiance += newMerge.rgb * (0.16 * mixStrength);`
      );
    };
    mat.needsUpdate = true;
  }, [reflectorReady, resolution]);

  useFrame((state) => {
    const g = groupRef.current;
    if (g) {
      const camY = sceneProgressRef.current.activeCameraY;
      let bestY = CHAMBER_FLOORS[0].floorY;
      let bestDist = Infinity;
      for (let i = 0; i < CHAMBER_FLOORS.length; i++) {
        const c = CHAMBER_FLOORS[i]!;
        const d = Math.abs(camY - c.camY);
        if (d < bestDist) {
          bestDist = d;
          bestY = c.floorY;
        }
      }
      if (Math.abs(g.position.y - bestY) > 0.001) {
        g.position.y = bestY;
      }
    }

    const rMat = rippleMeshRef.current?.material as THREE.ShaderMaterial | undefined;
    if (rMat?.uniforms.uTime) {
      rMat.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime;
    }
  });

  return (
    <group ref={groupRef} position={[0, CHAMBER_FLOORS[0].floorY, 0]}>
      {/* Base Mirror Reflector Layer (staggered 600ms after load for instant startup) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={0} receiveShadow>
        <circleGeometry args={[32, 48]} />
        {reflectorReady ? (
          <MeshReflectorMaterial
            ref={reflectorMatRef}
            blur={blur}
            resolution={resolution}
            mixBlur={1.0}
            mixStrength={1.9}
            roughness={0.16}
            depthScale={1.15}
            minDepthThreshold={0.35}
            maxDepthThreshold={1.4}
            mirror={0.65}
            color="#06070a"
            metalness={0.82}
          />
        ) : (
          <meshStandardMaterial color="#06070a" metalness={0.82} roughness={0.16} />
        )}
      </mesh>

      {/* Animated Liquid-Glass Surface Ripple & #FF3B00 / #FFB800 Fresnel Sheen (renderOrder=1) */}
      <mesh
        ref={rippleMeshRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.003, 0]}
        renderOrder={1}
        material={rippleMat}
      >
        <circleGeometry args={[26, 48]} />
      </mesh>
    </group>
  );
}
