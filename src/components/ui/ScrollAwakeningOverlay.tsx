'use client';

import React, { useEffect, useImperativeHandle, useRef } from 'react';

export interface ScrollAwakeningHandle {
  updateProgress: (pageProgress: number) => void;
}

/**
 * Generates an organic multi-octave FBM smoke cloud data URL once on mount
 * so GPU-composited CSS layers animate smoothly at 60fps with zero runtime cost.
 */
function createSmokeTextureDataUrl(): string {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(size, size);
  const data = img.data;

  const hash = (x: number, y: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  const smoothNoise = (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const nx = px / size;
      const ny = py / size;
      let val = 0;
      let amp = 0.5;
      let freq = 3.2;
      for (let oct = 0; oct < 4; oct++) {
        val += amp * smoothNoise(nx * freq, ny * freq);
        freq *= 2.05;
        amp *= 0.5;
      }
      const density = Math.max(0, Math.min(1, (val - 0.26) / 0.62));
      const idx = (py * size + px) * 4;
      // Rich midnight-navy and diamond-blue tinted smoke wisps
      data[idx] = Math.round(10 + density * 48);
      data[idx + 1] = Math.round(28 + density * 155);
      data[idx + 2] = Math.round(64 + density * 185);
      data[idx + 3] = Math.round(density * 185);
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

/**
 * Full-viewport (100vw x 100vh) scroll-driven cinematic smoke & eye-opening effect:
 * - Page scroll progress 0.0 -> 0.25 smoothly parts and dissolves layered obsidian/crimson/amber smoke
 *   (opacity 0.85 -> 0, scale 1 -> 1.35), cleanly reversible when scrolling back up.
 * - Curved top & bottom obsidian eyelids start narrowed at scroll=0 and smoothly open wide.
 * - Subtle warm #FFB800 / #FF3B00 gaze catchlight brightens along the eye-line as lids open,
 *   then settles naturally so Aryan's face remains crisp and never blown out.
 */
const ScrollAwakeningOverlay = React.forwardRef<ScrollAwakeningHandle>(
  function ScrollAwakeningOverlay(_, ref) {
    const rootRef = useRef<HTMLDivElement>(null);
    const smokeLeftRef = useRef<HTMLDivElement>(null);
    const smokeRightRef = useRef<HTMLDivElement>(null);
    const smokeBaseRef = useRef<HTMLDivElement>(null);
    const topLidRef = useRef<HTMLDivElement>(null);
    const bottomLidRef = useRef<HTMLDivElement>(null);
    const gazeGlowRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      let cancelled = false;
      const run = () => {
        if (cancelled) return;
        const url = createSmokeTextureDataUrl();
        if (!url) return;
        const bg = `url("${url}")`;
        if (smokeLeftRef.current) smokeLeftRef.current.style.backgroundImage = bg;
        if (smokeRightRef.current) smokeRightRef.current.style.backgroundImage = bg;
      };
      const idleWin = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof idleWin.requestIdleCallback === 'function') {
        const id = idleWin.requestIdleCallback(run, { timeout: 600 });
        return () => {
          cancelled = true;
          idleWin.cancelIdleCallback?.(id);
        };
      }
      const timer = window.setTimeout(run, 60);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        updateProgress(pageProgress: number) {
          const root = rootRef.current;
          if (!root) return;

          // Map total page progress 0.0 -> 0.25 into 0.0 -> 1.0
          const raw = Math.max(0, Math.min(1, pageProgress / 0.25));
          const eased = raw * raw * (3 - 2 * raw);

          if (raw >= 0.998) {
            root.style.visibility = 'hidden';
            return;
          }
          root.style.visibility = 'visible';

          // 1. Smoke layers: opacity 0.85 -> 0, scale 1 -> 1.35, parting outward & upward
          const smokeOpacity = 0.85 * (1 - eased);
          const smokeScale = 1 + eased * 0.35;

          if (smokeBaseRef.current) {
            smokeBaseRef.current.style.opacity = `${smokeOpacity}`;
            smokeBaseRef.current.style.transform = `scale(${smokeScale})`;
          }
          if (smokeLeftRef.current) {
            smokeLeftRef.current.style.opacity = `${smokeOpacity * 0.92}`;
            smokeLeftRef.current.style.transform = `translate3d(${-eased * 18}vw, ${-eased * 8}vh, 0) scale(${smokeScale})`;
          }
          if (smokeRightRef.current) {
            smokeRightRef.current.style.opacity = `${smokeOpacity * 0.92}`;
            smokeRightRef.current.style.transform = `translate3d(${eased * 18}vw, ${-eased * 8}vh, 0) scale(${smokeScale})`;
          }

          // 2. Curved Obsidian Eyelids: narrowed at scroll=0 -> wide open by progress=0.25
          const lidOpacity = Math.max(0, 1 - eased * 1.08);
          if (topLidRef.current) {
            topLidRef.current.style.opacity = `${lidOpacity}`;
            topLidRef.current.style.transform = `translate3d(0, ${-eased * 112}%, 0)`;
          }
          if (bottomLidRef.current) {
            bottomLidRef.current.style.opacity = `${lidOpacity}`;
            bottomLidRef.current.style.transform = `translate3d(0, ${eased * 112}%, 0)`;
          }

          // 3. Subtle Eye / Gaze Glow Accent: brightens as lids open, then settles cleanly
          if (gazeGlowRef.current) {
            const bell = Math.sin(eased * Math.PI);
            const gazeOpacity = bell * 0.52;
            const gazeScale = 0.8 + eased * 0.45;
            gazeGlowRef.current.style.opacity = `${gazeOpacity}`;
            gazeGlowRef.current.style.transform = `translate(-50%, -50%) scale(${gazeScale})`;
          }
        },
      }),
      []
    );

    return (
      <div
        ref={rootRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 h-[100svh] w-screen overflow-hidden"
      >
        {/* Full-screen Base Midnight-Navy & Diamond-Blue Atmospheric Smoke Layer */}
        <div
          ref={smokeBaseRef}
          style={{ opacity: 0.85 }}
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_28%,rgba(56,189,248,0.34)_0%,transparent_52%),radial-gradient(ellipse_at_80%_26%,rgba(186,230,253,0.24)_0%,transparent_50%),radial-gradient(ellipse_at_24%_78%,rgba(125,211,252,0.28)_0%,transparent_54%),radial-gradient(ellipse_at_76%_76%,rgba(56,189,248,0.3)_0%,transparent_54%),radial-gradient(circle_at_50%_50%,rgba(4,8,20,0.12)_22%,rgba(4,8,20,0.74)_76%)] will-change-transform"
        />

        {/* Swirling Procedural Left Smoke Cloud */}
        <div
          ref={smokeLeftRef}
          style={{ opacity: 0.78 }}
          className="absolute -inset-12 bg-cover bg-center mix-blend-screen blur-xl will-change-transform"
        />

        {/* Swirling Procedural Right Counter-Cloud */}
        <div
          ref={smokeRightRef}
          style={{ opacity: 0.78, backgroundPosition: '70% 35%' }}
          className="absolute -inset-12 -scale-x-100 bg-cover bg-center mix-blend-screen blur-2xl will-change-transform"
        />

        {/* Dramatic Top Curved Eyelid / Shutter */}
        <div
          ref={topLidRef}
          className="absolute inset-x-[-14vw] top-0 h-[31svh] rounded-b-[100%] border-b-2 border-[#38BDF8]/55 bg-gradient-to-b from-[#040814] via-[#060D1F]/96 to-[#091326]/88 shadow-[0_24px_65px_rgba(56,189,248,0.3)] backdrop-blur-[3px] will-change-transform"
        />

        {/* Dramatic Bottom Curved Eyelid / Shutter */}
        <div
          ref={bottomLidRef}
          className="absolute inset-x-[-14vw] bottom-0 h-[30svh] rounded-t-[100%] border-t-2 border-[#7DD3FC]/50 bg-gradient-to-t from-[#040814] via-[#060D1F]/96 to-[#091326]/88 shadow-[0_-24px_65px_rgba(125,211,252,0.28)] backdrop-blur-[3px] will-change-transform"
        />

        {/* Subtle Dual-Gaze Catchlight Accent aligned over Aryan's eye line */}
        <div
          ref={gazeGlowRef}
          style={{ opacity: 0, left: '50%', top: '38%' }}
          className="absolute flex items-center justify-center gap-7 will-change-transform"
        >
          <span className="h-3 w-7 rounded-full bg-[radial-gradient(circle,rgba(186,230,253,0.95)_0%,rgba(56,189,248,0.5)_45%,transparent_80%)] blur-[3px]" />
          <span className="h-3 w-7 rounded-full bg-[radial-gradient(circle,rgba(186,230,253,0.95)_0%,rgba(125,211,252,0.5)_45%,transparent_80%)] blur-[3px]" />
        </div>
      </div>
    );
  }
);

export default ScrollAwakeningOverlay;
