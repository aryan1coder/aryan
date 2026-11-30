'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';

/**
 * Desktop-only precision magnetic cursor:
 * - Center glowing ember dot + thin responsive outer ring
 * - Subtle magnetic snapping attraction toward interactive elements
 * - Disabled on touch screens and when prefers-reduced-motion is active
 */
export default function MagneticCursor() {
  const profile = useDeviceProfile();
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [pos, setPos] = useState({ x: -120, y: -120 });

  useEffect(() => {
    if (!profile.enableCustomCursor) {
      document.body.classList.remove('custom-cursor-active');
      return;
    }

    document.body.classList.add('custom-cursor-active');

    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const hoverEl = target?.closest(
        'a, button, [role="button"], [data-magnetic], [data-cursor="interactive"]'
      ) as HTMLElement | null;

      let nextX = e.clientX;
      let nextY = e.clientY;

      if (hoverEl) {
        const rect = hoverEl.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        // Subtle 18% magnetic centering without blocking real hit targets
        nextX += (cx - nextX) * 0.18;
        nextY += (cy - nextY) * 0.18;
      }

      setPos({ x: nextX, y: nextY });
      setInteractive(Boolean(hoverEl));
      setVisible(true);
    };

    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [profile.enableCustomCursor]);

  if (!profile.enableCustomCursor || !visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[105] hidden lg:block"
    >
      <motion.div
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border"
        animate={{
          x: pos.x,
          y: pos.y,
          width: interactive ? 34 : 20,
          height: interactive ? 34 : 20,
          scale: pressed ? 0.8 : 1,
          borderColor: interactive ? 'rgba(255, 184, 0, 0.72)' : 'rgba(255, 255, 255, 0.25)',
          backgroundColor: interactive ? 'rgba(255, 138, 0, 0.08)' : 'rgba(0,0,0,0)',
        }}
        transition={{ type: 'spring', stiffness: 440, damping: 30, mass: 0.35 }}
      />
      <motion.div
        className="fixed left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_8px_#FF3B00]"
        animate={{
          x: pos.x,
          y: pos.y,
          scale: pressed ? 1.45 : 1,
          backgroundColor: interactive ? '#FFB800' : '#FF3B00',
        }}
        transition={{ type: 'spring', stiffness: 900, damping: 35, mass: 0.1 }}
      />
    </div>
  );
}
