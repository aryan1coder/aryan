'use client';

import { useEffect, useState } from 'react';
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
    particleMultiplier: prefersReducedMotion ? Math.min(0.35, perf.particleMultiplier) : perf.particleMultiplier,
    reflectorResolution: perf.reflectorResolution,
    reflectorBlur: perf.reflectorBlur,
    multisampling: perf.multisampling,
    enableReflector: true,
    enablePostprocessing: !prefersReducedMotion,
    enableCustomCursor: !isTouch && !prefersReducedMotion,
    maxOrbitCount: 19,
  };
}

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    let resizeTimer: number | null = null;
    const update = () => setProfile(computeProfile());
    const onResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(update, 150);
    };
    update();

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('resize', onResize, { passive: true });
    motionMq.addEventListener('change', update);

    return () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      motionMq.removeEventListener('change', update);
    };
  }, []);

  return profile;
}
