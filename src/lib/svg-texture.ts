import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();
const pendingCache = new Map<string, Promise<THREE.CanvasTexture>>();

interface SvgTextureOptions {
  logoPath: string;
  brandColor: string;
  needsLightTreatment?: boolean;
  size?: number;
}

/**
 * Sanitizes raw SVG markup before rasterization:
 * - Strips scripts/event handlers for safety
 * - Guarantees a valid viewBox attribute
 * - Applies high-contrast light treatment for monochrome dark brand SVGs
 */
export function sanitizeSvgMarkup(rawSvg: string, needsLightTreatment?: boolean): string {
  let svg = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '');

  const hasViewBox = /viewBox\s*=\s*["'][^"']+["']/i.test(svg);
  if (!hasViewBox) {
    const widthMatch = svg.match(/width\s*=\s*["'](\d+(?:\.\d+)?)["']/i);
    const heightMatch = svg.match(/height\s*=\s*["'](\d+(?:\.\d+)?)["']/i);
    const w = widthMatch?.[1] ?? '512';
    const h = heightMatch?.[1] ?? '512';
    svg = svg.replace(/<svg\b/i, `<svg viewBox="0 0 ${w} ${h}"`);
  }

  if (needsLightTreatment) {
    svg = svg
      .replace(/fill="#000000"/gi, 'fill="#FFFFFF"')
      .replace(/fill="#000"/gi, 'fill="#FFFFFF"')
      .replace(/fill="#181717"/gi, 'fill="#FFFFFF"')
      .replace(/fill:black/gi, 'fill:#FFFFFF')
      .replace(/stroke:black/gi, 'stroke:#FFFFFF');

    // Inject default white fill on root <svg> when paths rely on implicit black fill
    const svgTagMatch = svg.match(/<svg\b([^>]*)>/i);
    if (svgTagMatch && !/\bfill\s*=/.test(svgTagMatch[1] ?? '')) {
      svg = svg.replace(/<svg\b/i, '<svg fill="#FFFFFF"');
    }
  }

  return svg;
}

function createFallbackBadgeTexture(label: string, brandColor: string, size = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.45);
    grad.addColorStop(0, `${brandColor}44`);
    grad.addColorStop(1, 'rgba(10,10,12,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = brandColor;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(size * 0.14)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label.slice(0, 3).toUpperCase(), size / 2, size / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export async function loadSvgAsTexture({
  logoPath,
  brandColor,
  needsLightTreatment = false,
  size = 512,
}: SvgTextureOptions): Promise<THREE.CanvasTexture> {
  const cacheKey = `${logoPath}|${needsLightTreatment ? 'light' : 'orig'}|${size}`;
  const cached = textureCache.get(cacheKey);
  if (cached) {
    cached.needsUpdate = true;
    return cached;
  }

  const pending = pendingCache.get(cacheKey);
  if (pending) return pending;

  const promise = (async () => {
    try {
      const response = await fetch(logoPath);
      if (!response.ok) {
        throw new Error(`Failed to fetch SVG ${logoPath}: ${response.status}`);
      }
      const raw = await response.text();
      const sanitized = sanitizeSvgMarkup(raw, needsLightTreatment);

      const blob = new Blob([sanitized], { type: 'image/svg+xml;charset=utf-8' });
      const objectUrl = URL.createObjectURL(blob);

      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image();
          image.crossOrigin = 'anonymous';
          image.onload = () => resolve(image);
          image.onerror = (err) => reject(err);
          image.src = objectUrl;
        });

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          ctx.clearRect(0, 0, size, size);

          // Subtle restrained studio aura inside optical crystal medallion
          const halo = ctx.createRadialGradient(
            size * 0.5,
            size * 0.5,
            size * 0.04,
            size * 0.5,
            size * 0.5,
            size * 0.45
          );
          halo.addColorStop(0, `${brandColor}24`);
          halo.addColorStop(0.6, 'rgba(56, 189, 248, 0.06)');
          halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = halo;
          ctx.fillRect(0, 0, size, size);

          // Preserve natural aspect ratio inside 56% safe medallion padding
          const maxDim = size * 0.56;
          const naturalW = img.naturalWidth || 256;
          const naturalH = img.naturalHeight || 256;
          const ratio = Math.min(maxDim / naturalW, maxDim / naturalH);
          const drawW = naturalW * ratio;
          const drawH = naturalH * ratio;
          const dx = (size - drawW) * 0.5;
          const dy = (size - drawH) * 0.5;

          ctx.shadowColor = `${brandColor}66`;
          ctx.shadowBlur = size * 0.04;
          ctx.drawImage(img, dx, dy, drawW, drawH);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        texture.needsUpdate = true;
        textureCache.set(cacheKey, texture);
        return texture;
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    } catch {
      const fallback = createFallbackBadgeTexture(
        logoPath.split('/').pop()?.replace('.svg', '') ?? 'AI',
        brandColor,
        size
      );
      textureCache.set(cacheKey, fallback);
      return fallback;
    } finally {
      pendingCache.delete(cacheKey);
    }
  })();

  pendingCache.set(cacheKey, promise);
  return promise;
}
