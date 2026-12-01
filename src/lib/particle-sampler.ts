import * as THREE from 'three';

export interface ParticleDimensions {
  width: number;
  height: number;
  yOffset: number;
}

interface SampledPixel {
  x: number;
  y: number;
  z: number;
  r: number;
  g: number;
  b: number;
  size: number;
}

function seededUnit(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function getSourceDimensions(img: CanvasImageSource): { w: number; h: number } | null {
  if (typeof HTMLImageElement !== 'undefined' && img instanceof HTMLImageElement) {
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    return w > 2 && h > 2 ? { w, h } : null;
  }
  if (typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement) {
    return img.width > 2 && img.height > 2 ? { w: img.width, h: img.height } : null;
  }
  if (typeof ImageBitmap !== 'undefined' && img instanceof ImageBitmap) {
    return img.width > 2 && img.height > 2 ? { w: img.width, h: img.height } : null;
  }
  return null;
}

function collectDragonPixels(
  img: CanvasImageSource,
  dims: ParticleDimensions
): SampledPixel[] {
  const srcDims = getSourceDimensions(img);
  if (!srcDims || typeof document === 'undefined') return [];

  const gw = 224;
  const gh = Math.max(64, Math.round(gw * (srcDims.h / srcDims.w)));
  const canvas = document.createElement('canvas');
  canvas.width = gw;
  canvas.height = gh;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.clearRect(0, 0, gw, gh);
  ctx.drawImage(img, 0, 0, gw, gh);
  const { data } = ctx.getImageData(0, 0, gw, gh);

  const out: SampledPixel[] = [];
  for (let py = 0; py < gh; py++) {
    const vUv = 1 - (py + 0.5) / gh;
    for (let px = 0; px < gw; px++) {
      const idx = (py * gw + px) * 4;
      const a = data[idx + 3] ?? 0;
      if (a < 55) continue;

      const uUv = (px + 0.5) / gw;
      const r = (data[idx] ?? 0) / 255;
      const g = (data[idx + 1] ?? 0) / 255;
      const b = (data[idx + 2] ?? 0) / 255;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;

      // Detect crisp silhouette edge crests (2px neighbor alpha drop)
      let isEdge = false;
      if (px > 1 && px < gw - 2 && py > 1 && py < gh - 2) {
        const aL = data[(py * gw + (px - 2)) * 4 + 3] ?? 0;
        const aR = data[(py * gw + (px + 2)) * 4 + 3] ?? 0;
        const aU = data[((py - 2) * gw + px) * 4 + 3] ?? 0;
        const aD = data[((py + 2) * gw + px) * 4 + 3] ?? 0;
        if (Math.min(aL, aR, aU, aD) < 40) isEdge = true;
      }

      const wx = (uUv - 0.5) * dims.width;
      const wy = dims.yOffset + (vUv - 0.5) * dims.height;
      // Front coils wrap in front (+z); upper neck, wings, and head sweep behind (-z)
      const isFrontCoil = vUv < 0.44;
      const wz = isFrontCoil
        ? 0.16 + luma * 0.08
        : -0.15 - Math.abs(uUv - 0.5) * 0.22 + luma * 0.06;

      // Stylize into Deep Navy -> Diamond Blue (#00d4ff / #38BDF8) -> Ice-White highlights
      let pr: number;
      let pg: number;
      let pb: number;
      let pSize = 0.86;

      if (isEdge || luma > 0.68) {
        // Ice-cyan / electric diamond-blue highlight crest
        pr = 0.56 + luma * 0.42;
        pg = 0.86 + luma * 0.14;
        pb = 1.0;
        pSize = isEdge ? 1.18 : 1.06;
      } else if (luma > 0.28) {
        // Vibrant diamond-blue scales & wings
        pr = 0.12 + b * 0.24;
        pg = 0.64 + luma * 0.36;
        pb = 0.94 + luma * 0.06;
        pSize = 1.02;
      } else {
        // Deep sapphire-navy core shadow (legible against dark backdrop)
        pr = 0.08 + r * 0.18;
        pg = 0.3 + g * 0.42;
        pb = 0.68 + b * 0.32;
        pSize = 0.9;
      }

      out.push({ x: wx, y: wy, z: wz, r: pr, g: pg, b: pb, size: pSize });
      // Slightly boost sampling weight of crisp outer contours & bright chest ridges
      if (isEdge || luma > 0.76) {
        out.push({ x: wx, y: wy, z: wz, r: pr, g: pg, b: pb, size: pSize });
      }
    }
  }
  return out;
}

function collectBackPosePixels(
  img: CanvasImageSource,
  dims: ParticleDimensions
): SampledPixel[] {
  const srcDims = getSourceDimensions(img);
  if (!srcDims || typeof document === 'undefined') return [];

  const gw = 160;
  const gh = Math.max(64, Math.round(gw * (srcDims.h / srcDims.w)));
  const canvas = document.createElement('canvas');
  canvas.width = gw;
  canvas.height = gh;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.clearRect(0, 0, gw, gh);
  ctx.drawImage(img, 0, 0, gw, gh);
  const { data } = ctx.getImageData(0, 0, gw, gh);

  const out: SampledPixel[] = [];
  for (let py = 0; py < gh; py++) {
    const vUv = 1 - (py + 0.5) / gh;
    for (let px = 0; px < gw; px++) {
      const idx = (py * gw + px) * 4;
      const a = data[idx + 3] ?? 0;
      if (a < 60) continue;

      const uUv = (px + 0.5) / gw;
      let isEdge = false;
      if (px > 1 && px < gw - 2 && py > 1 && py < gh - 2) {
        const aL = data[(py * gw + (px - 2)) * 4 + 3] ?? 0;
        const aR = data[(py * gw + (px + 2)) * 4 + 3] ?? 0;
        const aU = data[((py - 2) * gw + px) * 4 + 3] ?? 0;
        const aD = data[((py + 2) * gw + px) * 4 + 3] ?? 0;
        if (Math.min(aL, aR, aU, aD) < 40) isEdge = true;
      }

      const wx = (uUv - 0.5) * dims.width;
      const wy = dims.yOffset + (vUv - 0.5) * dims.height;
      // Back-facing character stands neatly inside z = 0.0..0.05 between rear wings & front coils
      const wz = isEdge ? 0.04 : 0.01;

      const r = (data[idx] ?? 0) / 255;
      const g = (data[idx + 1] ?? 0) / 255;
      const b = (data[idx + 2] ?? 0) / 255;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;

      let pr: number;
      let pg: number;
      let pb: number;
      let pSize = 0.84;

      if (isEdge) {
        // High-contrast glowing diamond-blue / ice-white silhouette contour so back pose pops cleanly
        pr = 0.72;
        pg = 0.94;
        pb = 1.0;
        pSize = 1.18;
      } else {
        // Deep sapphire-navy interior with subtle blue fold shading
        pr = 0.06 + luma * 0.16;
        pg = 0.26 + luma * 0.44;
        pb = 0.58 + luma * 0.42;
        pSize = 0.82;
      }

      out.push({ x: wx, y: wy, z: wz, r: pr, g: pg, b: pb, size: pSize });
      // Weight silhouette boundary heavily so shoulders, outstretched hands, and head outline stay sharp
      if (isEdge) {
        out.push({ x: wx, y: wy, z: wz, r: pr, g: pg, b: pb, size: pSize });
        out.push({ x: wx, y: wy, z: wz, r: pr, g: pg, b: pb, size: pSize });
      }
    }
  }
  return out;
}

/**
 * Generates an image-sampled ~10,000–12,000 particle point cloud that converges from
 * time-stream orbital space into BOTH the back-facing user silhouette and the surrounding
 * blue winged dragon-snake. Falls back cleanly to a geometric astrolabe cloud while PNGs load.
 */
export function buildGuardianParticleGeometry(options: {
  count: number;
  dragonImg: CanvasImageSource | null;
  backImg: CanvasImageSource | null;
  dragonDims: ParticleDimensions;
  backDims: ParticleDimensions;
}): THREE.BufferGeometry {
  const { count, dragonImg, backImg, dragonDims, backDims } = options;

  const dragonPixels = dragonImg ? collectDragonPixels(dragonImg, dragonDims) : [];
  const backPixels = backImg ? collectBackPosePixels(backImg, backDims) : [];

  const scatter = new Float32Array(count * 3);
  const target = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  const size = new Float32Array(count);

  const backShare = Math.round(count * 0.29);
  const dragonShare = Math.round(count * 0.63);
  // Remaining ~8% form subtle orbital Chronosphere ring aura framing the guardian

  for (let i = 0; i < count; i++) {
    const r1 = seededUnit(i * 3 + 1);
    const r2 = seededUnit(i * 3 + 2);
    const r3 = seededUnit(i * 3 + 3);
    const r4 = seededUnit(i * 5 + 7);
    const r5 = seededUnit(i * 7 + 11);

    // Wide orbital time-stream starting cloud
    const theta = r1 * Math.PI * 2;
    const phi = Math.acos(2 * r2 - 1);
    const rad = 2.8 + r3 * 4.6;
    scatter[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
    scatter[i * 3 + 1] = Math.cos(phi) * rad * 0.85;
    scatter[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad * 0.65;

    phase[i] = r4;

    let tx = 0;
    let ty = 0;
    let tz = 0;
    let cr = 0.22;
    let cg = 0.74;
    let cb = 0.98;
    let pSize = 0.9;

    if (i < backShare && backPixels.length > 0) {
      const sampleIdx = Math.floor(r5 * backPixels.length) % backPixels.length;
      const p = backPixels[sampleIdx]!;
      tx = p.x + (r1 - 0.5) * 0.025;
      ty = p.y + (r2 - 0.5) * 0.025;
      tz = p.z + (r3 - 0.5) * 0.03;
      cr = p.r;
      cg = p.g;
      cb = p.b;
      pSize = p.size;
    } else if (i < backShare + dragonShare && dragonPixels.length > 0) {
      const sampleIdx = Math.floor(r5 * dragonPixels.length) % dragonPixels.length;
      const p = dragonPixels[sampleIdx]!;
      tx = p.x + (r1 - 0.5) * 0.028;
      ty = p.y + (r2 - 0.5) * 0.028;
      tz = p.z + (r3 - 0.5) * 0.04;
      cr = p.r;
      cg = p.g;
      cb = p.b;
      pSize = p.size;
    } else {
      // Chronosphere orbital meridian rings & time wisps framing the guardian
      const a = r5 * Math.PI * 2;
      const ringBand = i % 2 === 0;
      if (ringBand) {
        const ringRad = 2.02 + (r1 - 0.5) * 0.09;
        tx = Math.cos(a) * ringRad;
        ty = Math.sin(a) * (ringRad * 0.92);
        tz = -0.22 + (r2 - 0.5) * 0.14;
      } else {
        const ringRad = 1.72 + (r1 - 0.5) * 0.07;
        tx = Math.cos(a) * ringRad * 0.96;
        ty = Math.sin(a) * ringRad * 0.42 - 0.48;
        tz = Math.sin(a) * ringRad * 0.65;
      }
      cr = r3 > 0.65 ? 0.78 : 0.16;
      cg = r3 > 0.65 ? 0.95 : 0.78;
      cb = 1.0;
      pSize = r3 > 0.65 ? 1.15 : 0.85;
    }

    target[i * 3] = tx;
    target[i * 3 + 1] = ty;
    target[i * 3 + 2] = tz;
    colors[i * 3] = cr;
    colors[i * 3 + 1] = cg;
    colors[i * 3 + 2] = cb;
    size[i] = pSize;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(scatter, 3));
  geo.setAttribute('aTargetPos', new THREE.BufferAttribute(target, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  return geo;
}
