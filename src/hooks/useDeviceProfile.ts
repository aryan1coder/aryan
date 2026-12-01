'use client';

import { useSyncExternalStore } from 'react';
import { detectPerformanceTier } from '@/lib/performance-tier';
import type { DeviceProfile, DeviceTier } from '@/types';

const DEFAULT_PROFILE: DeviceProfile = {
  tier: 'desktop',
  performanceTier: 'medium',
  width: 1440,
  height: 900,
  dpr: [1, 1.25],
  isTouch: false,
  prefersReducedMotion: false,
  particleMultiplier: 0.45,
  reflectorResolution: 256,
  reflectorBlur: [120, 40],
  multisampling: 0,
  enableReflector: true,
  enablePostprocessing: false,
  enableCustomCursor: true,
  maxOrbitCount: 19,
};

function computeProfile(): DeviceProfile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;

  const width = window.innerWidth;
  const height = window.innerHeight;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const isTouch = hasCoarsePointer || navigator.maxTouchPoints > 0;

  let tier: DeviceTier = 'desktop';
  if (width < 768) {
    tier = 'mobile';
  } else if (width < 1024) {
    tier = 'tablet';
  }

  const perf = detectPerformanceTier();

  return {
    tier,
    performanceTier: perf.tier,
    width,
    height,
    dpr: perf.dpr,
    isTouch,
    prefersReducedMotion,
    particleMultiplier: prefersReducedMotion
      ? Math.min(0.35, perf.particleMultiplier)
      : perf.particleMultiplier,
    reflectorResolution: perf.reflectorResolution,
    reflectorBlur: perf.reflectorBlur,
    multisampling: perf.multisampling,
    enableReflector: perf.enableReflector,
    enablePostprocessing: !prefersReducedMotion && perf.enablePostprocessing,
    enableCustomCursor: !isTouch && !prefersReducedMotion,
    maxOrbitCount: 19,
  };
}

let cachedProfile: DeviceProfile | null = null;
const listeners = new Set<() => void>();
let boundGlobals = false;
let resizeTimer: number | null = null;

function notifyAll() {
  cachedProfile = computeProfile();
  listeners.forEach((cb) => cb());
}

function ensureGlobalListeners() {
  if (boundGlobals || typeof window === 'undefined') return;
  boundGlobals = true;

  const onResize = () => {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(notifyAll, 160);
  };

  const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  window.addEventListener('resize', onResize, { passive: true });
  motionMq.addEventListener('change', notifyAll);
}

function subscribe(cb: () => void): () => void {
  ensureGlobalListeners();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): DeviceProfile {
  if (!cachedProfile) {
    cachedProfile = computeProfile();
  }
  return cachedProfile;
}

function getServerSnapshot(): DeviceProfile {
  return DEFAULT_PROFILE;
}

export function useDeviceProfile(): DeviceProfile {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
