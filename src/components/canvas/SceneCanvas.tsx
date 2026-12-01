'use client';

import React, {
  Component,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Canvas, type RootState, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';
import {
  getTierSettings,
  stepDownPerformanceTier,
} from '@/lib/performance-tier';
import { SCENE_CONFIG } from '@/lib/scene-config';
import { ensureUpstreamClockWarningGuarded, TimerClockAdapter } from '@/lib/timer';
import { isWebGLAvailable } from '@/lib/webgl';
import type { PerformanceTier, SceneProgress } from '@/types';
import CameraRig from '@/components/canvas/CameraRig';
import ConnectingLinesRig from '@/components/canvas/ConnectingLinesRig';
import LiquidGlassFloor from '@/components/canvas/LiquidGlassFloor';

if (typeof window !== 'undefined') {
  ensureUpstreamClockWarningGuarded();
}

interface ErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('[SceneErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StudioEnvironment() {
  return (
    <Environment resolution={128} frames={1}>
      <group rotation={[-Math.PI / 4, 0, 0]}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFFFFF"
          position={[0, 6, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[12, 3.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.55}
          color="#38BDF8"
          position={[0, 3.2, -6]}
          scale={[9, 2.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.65}
          color="#7DD3FC"
          position={[-6, 2.4, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[7, 1.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.35}
          color="#BAE6FD"
          position={[6, 2.8, 3]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 1.8, 1]}
        />
        <Lightformer
          form="ring"
          intensity={0.95}
          color="#38BDF8"
          position={[0, -3.5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={9}
        />
      </group>
    </Environment>
  );
}

/**
 * Lightweight rolling FPS monitor that steps down reflection resolution, blur, DPR,
 * and MSAA one tier at a time if sustained frame drops occur on weak/integrated hardware.
 * Zero allocations and zero per-frame React state updates.
 */
function FpsAutoGuard({
  activeTier,
  onStepDown,
}: {
  activeTier: PerformanceTier;
  onStepDown: () => void;
}) {
  const warmupRef = useRef(0);
  const framesRef = useRef(0);
  const timeSumRef = useRef(0);
  const cooldownRef = useRef(0);

  useFrame((_, delta) => {
    if (activeTier === 'low') return;
    // Ignore tab-switch / initial shader compilation pauses
    if (delta > 0.25) return;

    warmupRef.current += delta;
    if (warmupRef.current < 2.5) return;

    if (cooldownRef.current > 0) {
      cooldownRef.current -= delta;
      return;
    }

    framesRef.current += 1;
    timeSumRef.current += delta;

    if (framesRef.current >= 45) {
      const avgFrameMs = (timeSumRef.current / framesRef.current) * 1000;
      framesRef.current = 0;
      timeSumRef.current = 0;

      // Sustained > 28ms (~35 FPS) triggers smooth step-down
      if (avgFrameMs > 28) {
        cooldownRef.current = 3.0;
        onStepDown();
      }
    }
  });

  return null;
}

const emptySubscribe = () => () => {};

interface SceneCanvasProps {
  sceneProgressRef: React.MutableRefObject<SceneProgress>;
  selectedProjectIndex: number;
  children: React.ReactNode;
}

/**
 * Unified single fixed full-screen WebGL rendering environment:
 * - Single shared WebGL context (eliminates cross-section context churn/eviction)
 * - Deferred 1-frame mount for React 19 Strict Mode safety
 * - THREE.Timer clock adapter (zero THREE.Clock deprecation)
 * - Centralized CameraRig, ConnectingLinesRig, LiquidGlassFloor, ScrollSmokeCurtain, and selective Bloom + Vignette
 */
export default function SceneCanvas({
  sceneProgressRef,
  selectedProjectIndex,
  children,
}: SceneCanvasProps) {
  const profile = useDeviceProfile();
  const [tierOverride, setTierOverride] = useState<PerformanceTier | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [postReady, setPostReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const unmountingRef = useRef(false);

  const activeTier = tierOverride ?? profile.performanceTier;
  const activeSettings = getTierSettings(activeTier);

  const handleStepDown = useCallback(() => {
    setTierOverride((prev) => {
      const current = prev ?? profile.performanceTier;
      const next = stepDownPerformanceTier(current);
      return next === current ? prev : next;
    });
  }, [profile.performanceTier]);

  const glStateRef = useRef<{
    gl: THREE.WebGLRenderer;
    invalidate: () => void;
    timerClock: TimerClockAdapter;
    onLost: (e: Event) => void;
    onRestored: () => void;
  } | null>(null);

  const webGLReady = useSyncExternalStore(
    emptySubscribe,
    () => isWebGLAvailable(),
    () => true
  );

  // Defer Canvas instantiation by 1 animation frame so Strict Mode mount-unmount-remount
  // never creates and force-loses a throwaway WebGL context.
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setCanvasReady(true);
    });
    const postTimer = window.setTimeout(() => {
      setPostReady(true);
    }, 350);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(postTimer);
    };
  }, []);

  const handleCreated = useCallback((state: RootState) => {
    const { gl, invalidate, set } = state;

    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;
    gl.outputColorSpace = THREE.SRGBColorSpace;

    const timerClock = new TimerClockAdapter(
      typeof document !== 'undefined' ? document : undefined
    );
    set({ clock: timerClock as unknown as THREE.Clock });

    const canvasEl = gl.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
      if (!unmountingRef.current) {
        setContextLost(true);
      }
    };
    const onRestored = () => {
      if (!unmountingRef.current) {
        setContextLost(false);
        invalidate();
      }
    };

    canvasEl.addEventListener('webglcontextlost', onLost);
    canvasEl.addEventListener('webglcontextrestored', onRestored);
    glStateRef.current = { gl, invalidate, timerClock, onLost, onRestored };
  }, []);

  useLayoutEffect(() => {
    unmountingRef.current = false;
    return () => {
      unmountingRef.current = true;
      const res = glStateRef.current;
      if (!res) return;
      res.gl.domElement.removeEventListener('webglcontextlost', res.onLost);
      res.gl.domElement.removeEventListener('webglcontextrestored', res.onRestored);
      res.timerClock.dispose();
      glStateRef.current = null;
    };
  }, []);

  const fallbackBackdrop = (
    <div
      data-testid="webgl-fallback"
      className="fixed inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.22),#040814_72%)]"
    />
  );

  if (!webGLReady) {
    return (
      <div className="fixed inset-0 z-0" data-scene-state="no-webgl">
        {fallbackBackdrop}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-0 h-[100svh] w-screen"
      data-scene-state={canvasReady ? (contextLost ? 'context-lost' : 'mounted-active') : 'deferring'}
    >
      <SceneErrorBoundary fallback={fallbackBackdrop}>
        {canvasReady ? (
          <Canvas
            dpr={activeSettings.dpr}
            frameloop={contextLost ? 'never' : 'always'}
            camera={{
              position: [0, 0.25, 8.2],
              fov: SCENE_CONFIG.camera.fov,
              near: SCENE_CONFIG.camera.near,
              far: SCENE_CONFIG.camera.far,
            }}
            gl={{
              antialias: activeTier !== 'low',
              alpha: false,
              powerPreference: 'high-performance',
            }}
            onCreated={handleCreated}
          >
            <color attach="background" args={['#040814']} />
            <ambientLight intensity={0.28} />
            <directionalLight position={[2, 8, 6]} intensity={1.2} color="#F8FAFC" />
            <StudioEnvironment />

            <FpsAutoGuard activeTier={activeTier} onStepDown={handleStepDown} />

            <CameraRig
              sceneProgressRef={sceneProgressRef}
              selectedProjectIndex={selectedProjectIndex}
              prefersReducedMotion={profile.prefersReducedMotion}
            />

            <ConnectingLinesRig sceneProgressRef={sceneProgressRef} />

            <LiquidGlassFloor
              sceneProgressRef={sceneProgressRef}
              resolution={activeSettings.reflectorResolution}
              blur={activeSettings.reflectorBlur}
              enableReflector={activeSettings.enableReflector}
              reducedMotion={profile.prefersReducedMotion}
            />

            {children}

            {profile.enablePostprocessing && postReady && activeSettings.enablePostprocessing && (
              <EffectComposer multisampling={0} enableNormalPass={false}>
                <Bloom
                  luminanceThreshold={1.2}
                  luminanceSmoothing={0.25}
                  mipmapBlur
                  intensity={0.78}
                />
                <Vignette eskil={false} offset={0.22} darkness={0.68} />
              </EffectComposer>
            )}
          </Canvas>
        ) : (
          fallbackBackdrop
        )}

        {canvasReady && contextLost && (
          <div
            data-testid="webgl-context-lost-fallback"
            className="fixed inset-0 z-10"
          >
            {fallbackBackdrop}
          </div>
        )}
      </SceneErrorBoundary>
    </div>
  );
}
