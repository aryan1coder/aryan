export type PerformanceTier = 'high' | 'medium' | 'low';

export interface PerformanceSettings {
  tier: PerformanceTier;
  reflectorResolution: number;
  reflectorBlur: [number, number];
  particleMultiplier: number;
  dpr: [number, number];
  multisampling: number;
}

const TIER_PRESETS: Record<PerformanceTier, PerformanceSettings> = {
  high: {
    tier: 'high',
    reflectorResolution: 1024,
    reflectorBlur: [320, 90],
    particleMultiplier: 1.0,
    dpr: [1, 2],
    multisampling: 4,
  },
  medium: {
    tier: 'medium',
    reflectorResolution: 512,
    reflectorBlur: [200, 60],
    particleMultiplier: 0.65,
    dpr: [1, 1.5],
    multisampling: 0,
  },
  low: {
    tier: 'low',
    reflectorResolution: 256,
    reflectorBlur: [100, 32],
    particleMultiplier: 0.35,
    dpr: [1, 1.25],
    multisampling: 0,
  },
};

export function getTierSettings(tier: PerformanceTier): PerformanceSettings {
  return TIER_PRESETS[tier];
}

export function stepDownPerformanceTier(tier: PerformanceTier): PerformanceTier {
  if (tier === 'high') return 'medium';
  return 'low';
}

let cachedDetectedTier: PerformanceTier | null = null;

function probeWebGLRenderer(): string {
  if (typeof document === 'undefined') return '';
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return '';

    let renderer = '';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '');
    }
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return renderer;
  } catch {
    return '';
  }
}

/**
 * Automatic client-side device capability detector evaluating:
 * - hardwareConcurrency & deviceMemory
 * - window.devicePixelRatio & screen width
 * - WebGL debug renderer string (if exposed)
 * - prefers-reduced-motion
 */
export function detectPerformanceTier(): PerformanceSettings {
  if (typeof window === 'undefined') {
    return TIER_PRESETS.high;
  }

  if (cachedDetectedTier) {
    return TIER_PRESETS[cachedDetectedTier];
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const dpr = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const renderer = probeWebGLRenderer().toLowerCase();

  const isSoftwareGpu =
    renderer.includes('swiftshader') ||
    renderer.includes('llvmpipe') ||
    renderer.includes('software') ||
    renderer.includes('microsoft basic');

  const isIntegratedGpu =
    renderer.includes('uhd graphics') ||
    renderer.includes('hd graphics') ||
    renderer.includes('iris') ||
    renderer.includes('radeon(tm) graphics') ||
    renderer.includes('vega') ||
    renderer.includes('mali-') ||
    renderer.includes('adreno (tm) 5') ||
    renderer.includes('adreno (tm) 6');

  const isDedicatedGpu =
    renderer.includes('nvidia') ||
    renderer.includes('geforce') ||
    renderer.includes('rtx') ||
    renderer.includes('gtx') ||
    renderer.includes('radeon rx') ||
    renderer.includes('apple m') ||
    renderer.includes('arc');

  let tier: PerformanceTier = 'high';

  if (prefersReduced || isSoftwareGpu || cores <= 2 || mem <= 2 || width < 640) {
    tier = 'low';
  } else if (
    width < 1024 ||
    mem <= 4 ||
    cores <= 4 ||
    (isIntegratedGpu && !isDedicatedGpu) ||
    (dpr > 2.5 && !isDedicatedGpu)
  ) {
    tier = 'medium';
  } else if (isDedicatedGpu || (cores >= 8 && mem >= 8)) {
    tier = 'high';
  } else {
    tier = 'medium';
  }

  cachedDetectedTier = tier;
  return TIER_PRESETS[tier];
}
