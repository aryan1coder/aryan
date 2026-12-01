export type PerformanceTier = 'high' | 'medium' | 'low';

export interface PerformanceSettings {
  tier: PerformanceTier;
  reflectorResolution: number;
  reflectorBlur: [number, number];
  particleMultiplier: number;
  dpr: [number, number];
  multisampling: number;
  enableReflector: boolean;
  enablePostprocessing: boolean;
}

const TIER_PRESETS: Record<PerformanceTier, PerformanceSettings> = {
  high: {
    tier: 'high',
    reflectorResolution: 512,
    reflectorBlur: [160, 50],
    particleMultiplier: 0.72,
    dpr: [1, 1.5],
    multisampling: 0,
    enableReflector: true,
    enablePostprocessing: true,
  },
  medium: {
    tier: 'medium',
    reflectorResolution: 256,
    reflectorBlur: [120, 40],
    particleMultiplier: 0.45,
    dpr: [1, 1.25],
    multisampling: 0,
    enableReflector: true,
    enablePostprocessing: false,
  },
  low: {
    tier: 'low',
    reflectorResolution: 0,
    reflectorBlur: [0, 0],
    particleMultiplier: 0.28,
    dpr: [1, 1],
    multisampling: 0,
    enableReflector: false,
    enablePostprocessing: false,
  },
};

export function getTierSettings(tier: PerformanceTier): PerformanceSettings {
  return TIER_PRESETS[tier];
}

export function stepDownPerformanceTier(tier: PerformanceTier): PerformanceTier {
  if (tier === 'high') return 'medium';
  return 'low';
}

let cachedGpuRenderer: string | null = null;

function probeWebGLRenderer(): string {
  if (typeof document === 'undefined') return '';
  if (cachedGpuRenderer !== null) return cachedGpuRenderer;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      cachedGpuRenderer = '';
      return '';
    }

    let renderer = '';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '');
    }
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    cachedGpuRenderer = renderer;
    return renderer;
  } catch {
    cachedGpuRenderer = '';
    return '';
  }
}

/**
 * Integrated Intel GPU-safe client capability detector:
 * - Capped max DPR at [1, 1.5] across all devices
 * - Keeps Bloom / EffectComposer enabled only on confirmed dedicated GPUs ('high')
 * - Integrated Intel/AMD laptops default cleanly to 'medium' (256 reflector, zero post-processing)
 * - Weak hardware / mobile / reduced-motion -> 'low' (zero reflector pass, DPR=1)
 */
export function detectPerformanceTier(): PerformanceSettings {
  if (typeof window === 'undefined') {
    return TIER_PRESETS.medium;
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const isTouchDevice = hasCoarsePointer || navigator.maxTouchPoints > 0;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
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
    renderer.includes('radeon graphics') ||
    renderer.includes('vega') ||
    renderer.includes('mali-') ||
    renderer.includes('adreno');

  const isDedicatedGpu =
    renderer.includes('nvidia') ||
    renderer.includes('geforce') ||
    renderer.includes('rtx') ||
    renderer.includes('gtx') ||
    renderer.includes('radeon rx') ||
    renderer.includes('apple m') ||
    renderer.includes('intel(r) arc') ||
    renderer.includes('arc(tm)');

  let tier: PerformanceTier = 'medium';

  if (
    prefersReduced ||
    isSoftwareGpu ||
    width < 768 ||
    (isTouchDevice && width < 1024) ||
    cores <= 4 ||
    mem <= 4 ||
    (isIntegratedGpu && cores <= 6)
  ) {
    tier = 'low';
  } else if (isDedicatedGpu && !isIntegratedGpu && !isTouchDevice && width >= 1024 && mem >= 8) {
    tier = 'high';
  } else {
    tier = 'medium';
  }

  return TIER_PRESETS[tier];
}
