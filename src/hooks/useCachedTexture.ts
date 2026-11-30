'use client';

import { useEffect, useState } from 'react';
import type * as THREE from 'three';
import { getCachedTexture, loadCachedTexture } from '@/lib/textures';

/**
 * Loads a Three.js texture without throwing a React Suspense promise inside R3F Canvas,
 * preventing React 19 Canvas Block/Suspense unmount races during fast scrolling.
 */
export function useCachedTexture(url: string): THREE.Texture | null {
  const [texture, setTexture] = useState<THREE.Texture | null>(() =>
    getCachedTexture(url)
  );

  useEffect(() => {
    let active = true;

    loadCachedTexture(url)
      .then((loaded) => {
        if (active) {
          setTexture((prev) => (prev === loaded ? prev : loaded));
        }
      })
      .catch(() => {
        // Keep fallback if texture fails to load
      });

    return () => {
      active = false;
    };
  }, [url]);

  return texture ?? getCachedTexture(url);
}
