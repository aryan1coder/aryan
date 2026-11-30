import * as THREE from 'three';

/**
 * Physical material presets shared across all 3D exhibition scenes.
 * Avoids heavy multi-bounce transmission passes that cause frame drops on integrated GPUs,
 * favoring calibrated smoked clearcoat glass + metallic rim lighting + selective HDR glow.
 */
export function createObsidianGlassMaterial(options?: {
  opacity?: number;
  roughness?: number;
  clearcoat?: number;
  tint?: string;
}): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: options?.tint ?? '#0B0B0F',
    transparent: true,
    opacity: options?.opacity ?? 0.8,
    roughness: options?.roughness ?? 0.14,
    metalness: 0.18,
    clearcoat: options?.clearcoat ?? 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 1.0,
    envMapIntensity: 1.9,
  });
}

export function createBronzeMetalMaterial(options?: {
  color?: string;
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
  metalness?: number;
}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: options?.color ?? '#8C6239',
    metalness: options?.metalness ?? 0.88,
    roughness: options?.roughness ?? 0.24,
    emissive: options?.emissive ?? '#FF8A00',
    emissiveIntensity: options?.emissiveIntensity ?? 0.16,
    envMapIntensity: 1.65,
  });
}

export function createGlossyLogoGlassMaterial(options?: {
  tinted?: boolean;
  dimmed?: boolean;
  glowColor?: string;
  active?: boolean;
}): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: options?.tinted === false ? '#111218' : '#0B0B0F',
    transparent: true,
    opacity: options?.dimmed ? 0.36 : 0.84,
    roughness: 0.12,
    metalness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 1.0,
    envMapIntensity: 2.1,
    emissive: options?.active && options?.glowColor ? options.glowColor : '#000000',
    emissiveIntensity: options?.active ? 0.32 : 0,
  });
}

export function createCinemaDisplayMaterial(options?: {
  texture: THREE.Texture;
  selected?: boolean;
}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    map: options?.texture,
    emissive: '#FFFFFF',
    emissiveMap: options?.texture,
    emissiveIntensity: options?.selected ? 0.92 : 0.48,
    roughness: 0.16,
    metalness: 0.08,
    envMapIntensity: 1.25,
  });
}

/**
 * High-luminance emissive HDR material tuned to cross Bloom luminanceThreshold (~1.1)
 * cleanly without washing out albedo typography or skin portraits.
 */
export function createSelectiveGlowBasicMaterial(
  hexColor: string,
  hdrMultiplier = 1.6,
  opacity = 1.0
): THREE.MeshBasicMaterial {
  const c = new THREE.Color(hexColor).multiplyScalar(hdrMultiplier);
  return new THREE.MeshBasicMaterial({
    color: c,
    toneMapped: false,
    transparent: opacity < 1.0,
    opacity,
  });
}
