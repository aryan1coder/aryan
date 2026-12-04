'use client';

import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { initSmoothScroll, ScrollTrigger } from '@/lib/scroll';
import Loader from '@/components/Loader';
import Nav from '@/components/Nav';
import PullCord from '@/components/PullCord';
import Hero from '@/components/Hero';

const Below = lazy(() => import('@/components/Below'));

export default function PortfolioApp() {
  const [ready, setReady] = useState(false);
  const done = useCallback(() => setReady(true), []);

  useEffect(() => initSmoothScroll(), []);

  useEffect(() => {
    if (ready) {
      const id = window.setTimeout(() => ScrollTrigger.refresh(), 300);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [ready]);

  return (
    <MotionConfig reducedMotion="user">
      <Loader onDone={done} />
      <PullCord />
      <Nav ready={ready} />
      <main id="main">
        <Hero ready={ready} />
        <Suspense fallback={<div className="min-h-screen" />}>
          <Below />
        </Suspense>
      </main>
      <div className="grain" aria-hidden="true" />
    </MotionConfig>
  );
}
