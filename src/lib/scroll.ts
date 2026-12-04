'use client';

import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './theme';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined' || prefersReducedMotion() || lenis) {
    return () => {};
  }
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    touchMultiplier: 1.4,
  });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToId(id: string) {
  if (typeof document === 'undefined') return;
  const el = id === 'home' ? 0 : document.getElementById(id);
  if (el === null) return;
  if (lenis) {
    lenis.scrollTo(el as HTMLElement | number, { offset: 0, duration: 1.35 });
  } else if (el === 0) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    el.scrollIntoView({ behavior: 'smooth' });
  }
  if (el !== 0) {
    (el as HTMLElement).setAttribute('tabindex', '-1');
    (el as HTMLElement).focus({ preventScroll: true });
  }
}

export function lockScroll(lock: boolean) {
  if (typeof document === 'undefined') return;
  if (lock) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = lock ? 'hidden' : '';
}

export { gsap, ScrollTrigger };
