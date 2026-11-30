import * as THREE from 'three';

const textureCache = new Map<string, THREE.Texture>();
const pendingLoads = new Map<string, Promise<THREE.Texture>>();

let sharedLoader: THREE.TextureLoader | null = null;
let fallbackWhiteTexture: THREE.DataTexture | null = null;

function getLoader(): THREE.TextureLoader {
  if (!sharedLoader) {
    sharedLoader = new THREE.TextureLoader();
  }
  return sharedLoader;
}

/**
 * Shared 1x1 transparent fallback texture used until async texture load completes,
 * preventing React Suspense tears inside R3F Canvas.
 */
export function getTransparentFallbackTexture(): THREE.Texture {
  if (!fallbackWhiteTexture) {
    const data = new Uint8Array([0, 0, 0, 0]);
    const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    fallbackWhiteTexture = tex;
  }
  return fallbackWhiteTexture;
}

export function getCachedTexture(url: string): THREE.Texture | null {
  return textureCache.get(url) ?? null;
}

export function loadCachedTexture(url: string): Promise<THREE.Texture> {
  const existing = textureCache.get(url);
  if (existing) {
    return Promise.resolve(existing);
  }

  const inflight = pendingLoads.get(url);
  if (inflight) {
    return inflight;
  }

  const promise = getLoader()
    .loadAsync(url)
    .then((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      textureCache.set(url, tex);
      return tex;
    })
    .finally(() => {
      pendingLoads.delete(url);
    });

  pendingLoads.set(url, promise);
  return promise;
}

export function preloadCachedTexture(url: string): void {
  if (typeof window === 'undefined') return;
  void loadCachedTexture(url).catch(() => {
    // Non-fatal preload failure is surfaced cleanly if requested by scene
  });
}
