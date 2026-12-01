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
import dynamic from 'next/dynamic';
import { Canvas, type RootState, useFrame } from '@react-three/fiber';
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

const StudioEnvironment = dynamic(
  () => import('@/components/canvas/StudioEnvironment'),
  { ssr: false }
);
const PostProcessingEffects = dynamic(
  () => import('@/components/canvas/PostProcessingEffects'),
  { ssr: false }
);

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
  const [pageHidden, setPageHidden] = useState(false);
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

  // Defer Canvas instantiation cleanly until post-paint idle so LCP & hydration never contend with WebGL bootup.
  useEffect(() => {
    let cancelled = false;
    let postTimer: number | null = null;

    const startCanvas = () => {
      if (cancelled) return;
      setCanvasReady(true);
      postTimer = window.setTimeout(() => {
        if (!cancelled) setPostReady(true);
      }, 350);
    };

    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof idleWin.requestIdleCallback === 'function') {
      const idleId = idleWin.requestIdleCallback(startCanvas, { timeout: 180 });
      return () => {
        cancelled = true;
        idleWin.cancelIdleCallback?.(idleId);
        if (postTimer !== null) window.clearTimeout(postTimer);
      };
    }

    const rafId = window.requestAnimationFrame(startCanvas);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (postTimer !== null) window.clearTimeout(postTimer);
    };
  }, []);

  useEffect(() => {
    const onVisChange = () => {
      setPageHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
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
            frameloop={contextLost || pageHidden ? 'never' : 'always'}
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
            <ambientLight intensity={activeTier === 'low' ? 0.42 : 0.28} />
            <directionalLight position={[2, 8, 6]} intensity={1.2} color="#F8FAFC" />
            {activeTier !== 'low' && (
              <StudioEnvironment resolution={activeTier === 'high' ? 128 : 64} />
            )}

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
              <PostProcessingEffects />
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
