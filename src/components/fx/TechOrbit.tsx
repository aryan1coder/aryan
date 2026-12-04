'use client';

import { useEffect, useMemo, useRef } from 'react';
import { profile } from '@/data/portfolio';
import { prefersReducedMotion } from '@/lib/theme';

const PERSPECTIVE = 1500;

type Ring = {
  items: string[];
  at: number;
  r: number;
  elev: number;
  roll: number;
  speed: number;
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
 * Three tilted 3D gyroscope skill orbits around Aryan's central cutout canvas.
 * Drag, scroll, or press Left/Right arrow keys to spin the centerpiece & accelerate the rings.
 */
export default function TechOrbit({ rings: groups }: { rings: string[][] }) {
  const stage = useRef<HTMLDivElement>(null);
  const figureWrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const backSvg = useRef<SVGSVGElement>(null);
  const frontSvg = useRef<SVGSVGElement>(null);
  const pills = useRef<(HTMLSpanElement | null)[]>([]);

  const rings = useMemo<Ring[]>(
    () => [
      { items: groups[0] ?? [], at: 0.3, r: 0.82, elev: 16, roll: -9, speed: 9 },
      { items: groups[1] ?? [], at: 0.5, r: 1, elev: 12, roll: 6, speed: -7 },
      { items: groups[2] ?? [], at: 0.72, r: 0.9, elev: 18, roll: -3, speed: 8 },
    ],
    [groups]
  );

  const flat = useMemo(
    () => rings.flatMap((ring, ri) => ring.items.map((name, k) => ({ name, ri, k }))),
    [rings]
  );

  useEffect(() => {
    const st = stage.current;
    const c = canvas.current;
    const fwEl = figureWrap.current;
    const bSvg = backSvg.current;
    const fSvg = frontSvg.current;
    if (!st || !c || !fwEl || !bSvg || !fSvg) return;

    const ctx = c.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    const ringAngle = rings.map((_, i) => i * 40);
    let spin = 0;
    let spinTarget = 0;
    let lastScrollAt = 0;
    let boost = 0;
    let dragging = false;
    let lastX = 0;
    let visible = false;
    let raf = 0;
    let last = performance.now();
    let W = 0;
    let H = 0;
    let figH = 0;
    let figW = 0;
    let figTop = 0;
    let Rmax = 0;

    const portraitImg = new Image();
    portraitImg.decoding = 'async';
    let spriteReady = false;

    const paintFigure = () => {
      if (!spriteReady) return;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(portraitImg, 0, 0, c.width, c.height);
      const [r, g, b] = bgRgb();
      const dark = document.documentElement.dataset.theme !== 'light';
      const grad = ctx.createLinearGradient(0, 0, 0, c.height);
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
      grad.addColorStop(dark ? 0.72 : 0.88, `rgba(${r},${g},${b},0)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},${dark ? 0.86 : 0.55})`);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.globalCompositeOperation = 'source-over';
    };

    portraitImg.onload = () => {
      spriteReady = true;
      paintFigure();
      fwEl.classList.add('is-ready');
    };

    const layout = () => {
      W = st.clientWidth;
      H = st.clientHeight;
      figH = H * 0.92;
      figW = figH * (profile.portrait.width / profile.portrait.height);
      figTop = H - figH;
      Rmax = Math.min(W * (W < 640 ? 0.46 : 0.4), figH * 0.62);
      fwEl.style.height = `${figH}px`;
      fwEl.style.width = `${figW}px`;
      fwEl.style.left = `${(W - figW) / 2}px`;
      fwEl.style.top = `${figTop}px`;
      bSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      fSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    };

    const project = (ring: Ring, a: number) => {
      const R = Rmax * ring.r;
      const rad = (a * Math.PI) / 180;
      const e = (ring.elev * Math.PI) / 180;
      const lx = R * Math.cos(rad);
      const lz = R * Math.sin(rad);
      let x = lx;
      let y = lz * Math.sin(e);
      const z = lz * Math.cos(e);
      const ro = (ring.roll * Math.PI) / 180;
      [x, y] = [
        x * Math.cos(ro) - y * Math.sin(ro),
        x * Math.sin(ro) + y * Math.cos(ro),
      ];
      const s = PERSPECTIVE / (PERSPECTIVE - z);
      const cx = W / 2;
      const cy = figTop + figH * ring.at;
      return { x: cx + x * s, y: cy + y * s, z, s, R };
    };

    const ns = 'http://www.w3.org/2000/svg';
    const pathEls = rings.map(() => {
      const back = document.createElementNS(ns, 'path');
      const front = document.createElementNS(ns, 'path');
      const cometB = document.createElementNS(ns, 'circle');
      const cometF = document.createElementNS(ns, 'circle');
      back.setAttribute('class', 'orbit-path orbit-path--back');
      front.setAttribute('class', 'orbit-path orbit-path--front');
      cometB.setAttribute('class', 'orbit-comet');
      cometF.setAttribute('class', 'orbit-comet');
      bSvg.append(back, cometB);
      fSvg.append(front, cometF);
      return { back, front, cometB, cometF };
    });
    let cometA = 0;

    const render = () => {
      fwEl.style.transform = `perspective(900px) rotateY(${spin.toFixed(1)}deg)`;

      rings.forEach((ring, ri) => {
        let dB = '';
        let dF = '';
        let prevFront: boolean | null = null;
        for (let i = 0; i <= 96; i++) {
          const p = project(ring, (i / 96) * 360);
          const front = p.z >= 0;
          const seg = `${prevFront === front ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          if (front) dF += seg;
          else dB += seg;
          prevFront = front;
        }
        const el = pathEls[ri]!;
        el.back.setAttribute('d', dB);
        el.front.setAttribute('d', dF);
        const cp = project(
          ring,
          cometA * (ri % 2 ? -1 : 1) * (1 + ri * 0.25) + ri * 120
        );
        const onFront = cp.z >= 0;
        for (const [node, show] of [
          [el.cometF, onFront],
          [el.cometB, !onFront],
        ] as const) {
          node.setAttribute('cx', cp.x.toFixed(1));
          node.setAttribute('cy', cp.y.toFixed(1));
          node.setAttribute('r', (3 * cp.s).toFixed(2));
          node.style.opacity = show ? (onFront ? '1' : '0.45') : '0';
        }
      });

      flat.forEach((it, idx) => {
        const el = pills.current[idx];
        if (!el) return;
        const ring = rings[it.ri]!;
        const p = project(
          ring,
          (ringAngle[it.ri] ?? 0) + (it.k / Math.max(1, ring.items.length)) * 360
        );
        const depth = (p.z / Math.max(1, p.R) + 1) / 2;
        el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(
          p.s *
          (0.82 + depth * 0.22)
        ).toFixed(3)})`;
        el.style.zIndex = String(
          p.z >= 0 ? 30 + Math.round(depth * 20) : 1 + Math.round(depth * 3)
        );
        el.style.opacity = (0.3 + depth * 0.7).toFixed(3);
      });
    };

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (!dragging && performance.now() - lastScrollAt > 160) {
        spinTarget = Math.round(spinTarget / 360) * 360;
      }
      spin += (spinTarget - spin) * Math.min(1, dt * (dragging ? 18 : 7));
      boost *= Math.pow(0.04, dt);
      rings.forEach((ring, i) => {
        ringAngle[i] =
          (ringAngle[i] ?? 0) +
          (reduced ? 0 : ring.speed) * dt +
          boost * dt * Math.sign(ring.speed);
      });
      cometA += (reduced ? 0 : 70) * dt + Math.abs(boost) * dt * 0.5;
      render();
      raf = visible ? window.requestAnimationFrame(loop) : 0;
    };

    const start = () => {
      if (!raf) {
        last = performance.now();
        raf = window.requestAnimationFrame(loop);
      }
    };

    let lastY = window.scrollY;
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (!visible || reduced) return;
      spinTarget = Math.max(-28, Math.min(28, spinTarget - dy * 0.14));
      boost = Math.max(-260, Math.min(260, boost + dy * 1.1));
      lastScrollAt = performance.now();
    };

    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      st.setPointerCapture(e.pointerId);
      start();
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      spinTarget -= dx * 0.65;
      boost = Math.max(-260, Math.min(260, boost + dx * 2));
    };
    const up = () => {
      dragging = false;
      lastScrollAt = performance.now();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      spinTarget += e.key === 'ArrowLeft' ? 360 : -360;
      boost = e.key === 'ArrowLeft' ? -200 : 200;
      lastScrollAt = performance.now() + 900;
      start();
    };

    st.addEventListener('pointerdown', down);
    st.addEventListener('pointermove', move);
    st.addEventListener('pointerup', up);
    st.addEventListener('pointercancel', up);
    st.addEventListener('keydown', key);
    window.addEventListener('scroll', onScroll, { passive: true });

    const near = new IntersectionObserver(
      ([en]) => {
        if (en?.isIntersecting && !portraitImg.src) {
          portraitImg.src = profile.portrait.throneSrc;
        }
      },
      { rootMargin: '900px 0px' }
    );
    const vis = new IntersectionObserver(([en]) => {
      visible = Boolean(en?.isIntersecting);
      if (visible) start();
    });
    near.observe(st);
    vis.observe(st);

    const mo = new MutationObserver(paintFigure);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    const ro = new ResizeObserver(() => {
      layout();
      render();
    });
    ro.observe(st);

    layout();
    render();

    return () => {
      window.cancelAnimationFrame(raf);
      near.disconnect();
      vis.disconnect();
      mo.disconnect();
      ro.disconnect();
      pathEls.forEach((p) => Object.values(p).forEach((n) => n.remove()));
      window.removeEventListener('scroll', onScroll);
      st.removeEventListener('pointerdown', down);
      st.removeEventListener('pointermove', move);
      st.removeEventListener('pointerup', up);
      st.removeEventListener('pointercancel', up);
      st.removeEventListener('keydown', key);
    };
  }, [rings, flat]);

  return (
    <div
      ref={stage}
      tabIndex={0}
      role="img"
      aria-label={`Aryan Saxena at the center of three orbits of skills: ${groups.flat().join(', ')}. Scroll, drag, or press Left/Right arrow keys to turn.`}
      className="orbit-stage relative h-[76svh] max-h-[760px] min-h-[500px] cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing md:h-[90svh] md:max-h-[920px] md:min-h-[620px]"
    >
      <div aria-hidden="true" className="orbit-floor" />
      <svg
        ref={backSvg}
        aria-hidden="true"
        className="absolute inset-0 z-[5] h-full w-full"
      />
      <div
        ref={figureWrap}
        className="spin-figure absolute z-10 flex items-center justify-center"
        aria-hidden="true"
      >
        <canvas
          ref={canvas}
          width={423}
          height={667}
          className="block h-full w-full object-contain"
        />
      </div>
      <svg
        ref={frontSvg}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[29] h-full w-full"
      />
      {flat.map((it, i) => (
        <span
          key={`${it.ri}-${it.name}`}
          ref={(el) => {
            pills.current[i] = el;
          }}
          aria-hidden="true"
          className="orbit-pill absolute top-0 left-0 flex items-center gap-2 rounded-full border border-line bg-bg px-3 py-1.5 text-[12px] whitespace-nowrap shadow-[var(--shadow)] md:px-4 md:py-2 md:text-[15px]"
        >
          <span
            className="h-1.5 w-1.5 rounded-full bg-fg"
            style={{ opacity: 0.35 + it.ri * 0.3 }}
          />
          {it.name}
        </span>
      ))}
    </div>
  );
}
