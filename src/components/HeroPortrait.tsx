'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { profile } from '@/data/portfolio';

const FADE: Record<'dark' | 'light', [number, number][]> = {
  dark: [
    [0.42, 0],
    [0.68, 0.48],
    [0.88, 0.88],
    [1, 1],
  ],
  light: [
    [0.82, 0],
    [1, 1],
  ],
};

function bgRgb(): [number, number, number] {
  const hex = getComputedStyle(document.documentElement)
    .getPropertyValue('--bg')
    .trim()
    .replace('#', '');
  const expanded =
    hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex;
  const n = parseInt(expanded, 16);
  return Number.isNaN(n)
    ? [8, 8, 8]
    : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Renders Aryan's transparent cutout onto a high-DPI canvas with bottom gradient
 * fade (`source-atop`) synced dynamically to `--bg` on every PullCord theme toggle.
 */
export default function HeroPortrait() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = profile.portrait.src;

    const paint = () => {
      if (!img.complete || !img.naturalWidth) return;
      const { width: w, height: h } = canvas;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      const theme =
        document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      const [r, g, b] = bgRgb();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
      for (const [at, a] of FADE[theme]) {
        grad.addColorStop(at, `rgba(${r},${g},${b},${a})`);
      }
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    };

    img.onload = paint;
    paint();

    const mo = new MutationObserver(paint);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      mo.disconnect();
    };
  }, []);

  return (
    <div className={`hero-film relative mx-auto h-full w-fit ${reduce ? '' : 'is-idle'}`}>
      <div aria-hidden="true" className="hero-film__pool" />
      <canvas
        ref={canvasRef}
        width={680}
        height={910}
        role="img"
        aria-label={profile.portrait.alt}
        className="hero-film__media block h-full w-auto max-w-none select-none"
      />
    </div>
  );
}
