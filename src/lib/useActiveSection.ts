'use client';

import { useEffect, useState } from 'react';
import { navItems } from '@/data/portfolio';

export function useActiveSection() {
  const [active, setActive] = useState<string>('home');

  useEffect(() => {
    let raf = 0;

    const compute = () => {
      raf = 0;
      const vh = window.innerHeight;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      if (maxScroll > 0 && window.scrollY >= maxScroll - 64) {
        setActive('contact');
        return;
      }

      const line = vh * 0.45;
      let current = 'home';
      for (const n of navItems) {
        const el = document.getElementById(n.id);
        if (el && el.getBoundingClientRect().top <= line) {
          current = n.id;
        }
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return active;
}
