'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight, Layers, Menu, Sparkles, X } from 'lucide-react';
import {
  CONTACT_INFO,
  PROFILE,
} from '@/data/portfolio';
import {
  getActiveNavSectionId,
  getScrollFraction,
  invalidateScrollMetrics,
} from '@/lib/scroll-engine';
import { scrollToSection } from '@/hooks/useSmoothScroll';
import LogoMark from '@/components/shared/LogoMark';
import AudioController from '@/components/ui/AudioController';
import type { NavSection } from '@/types';

const PRIMARY_NAV_LINKS: { id: NavSection['id']; num: string; label: string }[] = [
  { id: 'hero', num: '01', label: 'Home' },
  { id: 'about', num: '02', label: 'About' },
  { id: 'universe', num: '03', label: 'Tech' },
  { id: 'timeline', num: '04', label: 'Timeline' },
  { id: 'projects', num: '05', label: 'Projects' },
  { id: 'contact', num: '06', label: 'Contact' },
];

interface NavbarProps {
  viewMode: '3d' | 'recruiter';
  onToggleViewMode: () => void;
}

/**
 * Floating Liquid-Glass Sphere / Morphing Orb Navigation System ("Liquid Sphere Nav"):
 * - Top-left levitating brand orb ("ARYAN | FULL-STACK & AI BUILDER")
 * - Top-center translucent liquid-glass membrane holding section droplets with a spring-animated
 *   active diamond-blue droplet indicator (`layoutId="liquid-nav-active-orb"`)
 * - Top-right compact liquid orb cluster (Classic / Recruiter View, GitHub, LinkedIn, Sound toggle)
 * - Responsive mobile orb menu expanding into floating translucent liquid droplets on tap
 */
export default function Navbar({ viewMode, onToggleViewMode }: NavbarProps) {
  const [activeId, setActiveId] = useState<NavSection['id']>('hero');
  const [mobileOpen, setMobileOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Subtle GPU-composited cursor-tilt parallax across top orb strip (zero React re-renders)
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const shiftX = useSpring(rawTiltX, { stiffness: 140, damping: 18, mass: 0.4 });
  const shiftY = useSpring(rawTiltY, { stiffness: 140, damping: 18, mass: 0.4 });

  useEffect(() => {
    let lastActive: NavSection['id'] = 'hero';
    invalidateScrollMetrics();

    const updateScroll = () => {
      const sy = window.scrollY;
      const vh = Math.max(1, window.innerHeight);
      const clamped = getScrollFraction(sy, vh);
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${Math.round(clamped * 1000) / 10}%`;
      }

      const current = getActiveNavSectionId(sy, vh);
      if (current !== lastActive) {
        lastActive = current;
        setActiveId(current);
      }
    };

    const handleResize = () => {
      invalidateScrollMetrics();
      updateScroll();
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [viewMode]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [mobileOpen]);

  const handleHeaderPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement | null)?.closest('button, a')) {
      rawTiltX.set(0);
      rawTiltY.set(0);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    rawTiltX.set(nx * 8);
    rawTiltY.set(ny * 4);
  };

  const handleHeaderPointerLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  const navigate = (id: NavSection['id']) => {
    setMobileOpen(false);
    scrollToSection(id);
  };

  return (
    <>
      <header
        onPointerMove={handleHeaderPointerMove}
        onPointerLeave={handleHeaderPointerLeave}
        className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-5 lg:px-8"
      >
        <motion.nav
          aria-label="Primary navigation"
          style={{ x: shiftX, y: shiftY }}
          className="mx-auto flex max-w-[1400px] items-center justify-between gap-2.5"
        >
          {/* Top-Left Levitating Liquid-Glass Brand Orb */}
          <div className="pointer-events-auto relative">
            <span
              aria-hidden="true"
              className="liquid-orb-shell liquid-blob-morph liquid-levitate-a pointer-events-none absolute inset-0 rounded-full"
            />
            <button
              type="button"
              data-magnetic
              onClick={() => navigate('hero')}
              className="group relative z-10 flex h-11 items-center gap-2.5 rounded-full px-4 text-left transition-transform duration-300 hover:scale-[1.04] sm:h-12 sm:px-5"
            >
              <span className="font-anton-display text-base tracking-[0.09em] text-[#F8FAFC] transition-colors group-hover:text-[#00d4ff] sm:text-lg">
                {PROFILE.monogram}
              </span>
              <span aria-hidden="true" className="hidden h-3.5 w-[1px] bg-[#38BDF8]/35 xl:block" />
              <span className="hidden whitespace-nowrap font-mono text-[10px] tracking-[0.14em] text-[#CBD5E1] transition-colors group-hover:text-[#F8FAFC] xl:inline">
                {PROFILE.heroTopRole}
              </span>
            </button>
          </div>

          {/* Top-Center Floating Liquid-Glass Droplets Cluster (Desktop) */}
          <div className="pointer-events-auto relative hidden lg:block">
            <div
              aria-hidden="true"
              className="liquid-orb-shell liquid-blob-morph liquid-levitate-b pointer-events-none absolute inset-0 overflow-hidden rounded-full"
            >
              {/* Subtle Diamond-Blue Liquid Progress Crest */}
              <div
                ref={progressBarRef}
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-[1.5px] bg-gradient-to-r from-[#38BDF8]/30 via-[#00d4ff] to-[#BAE6FD]"
                style={{ width: '0%' }}
              />
            </div>

            <div className="relative z-10 flex h-12 items-center gap-1 rounded-full px-2">
              {PRIMARY_NAV_LINKS.map((sec) => {
                const isActive = activeId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    data-magnetic
                    onClick={() => navigate(sec.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-[0.08em] transition-all duration-300 hover:scale-105 ${
                      isActive
                        ? 'text-[#F8FAFC]'
                        : 'text-[#CBD5E1] hover:bg-[#38BDF8]/12 hover:text-[#F8FAFC] hover:shadow-[0_0_16px_rgba(56,189,248,0.28)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="liquid-nav-active-orb"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        aria-hidden="true"
                        className="liquid-sphere-active absolute inset-0 -z-10 rounded-full"
                      />
                    )}
                    <span className="relative z-10">{sec.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Top-Right Levitating Liquid Orb Cluster: Recruiter View + Social Orbs + Sound + Mobile Sphere */}
          <div className="pointer-events-auto relative">
            <span
              aria-hidden="true"
              className="liquid-orb-shell liquid-blob-morph liquid-levitate-c pointer-events-none absolute inset-0 rounded-full"
            />
            <div className="relative z-10 flex h-11 items-center gap-1.5 rounded-full px-2 sm:h-12 sm:px-2.5">
              <button
                type="button"
                data-magnetic
                onClick={onToggleViewMode}
                aria-pressed={viewMode === 'recruiter'}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 font-mono text-[10px] font-semibold tracking-[0.06em] transition-all duration-300 hover:scale-105 sm:px-3 ${
                  viewMode === 'recruiter'
                    ? 'liquid-sphere-active text-[#F8FAFC]'
                    : 'liquid-sphere-orb text-[#BAE6FD] hover:border-[#7DD3FC]/75 hover:text-[#F8FAFC]'
                }`}
              >
                {viewMode === 'recruiter' ? (
                  <>
                    <Sparkles className="h-3 w-3 shrink-0 text-[#00d4ff]" />
                    <span>3D View</span>
                  </>
                ) : (
                  <>
                    <Layers className="h-3 w-3 shrink-0 text-[#38BDF8]" />
                    <span className="hidden sm:inline">Classic / Recruiter View</span>
                    <span className="sm:hidden">Recruiter View</span>
                  </>
                )}
              </button>

              <a
                href={CONTACT_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Aryan Saxena on GitHub"
                data-magnetic
                className="liquid-sphere-orb hidden h-8 w-8 items-center justify-center rounded-full transition-all duration-300 hover:scale-110 hover:border-[#00d4ff] sm:inline-flex"
              >
                <LogoMark
                  src="/logos/github.svg"
                  alt="GitHub"
                  needsLightTreatment
                  className="h-3.5 w-3.5"
                />
              </a>

              <a
                href={CONTACT_INFO.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Aryan Saxena on LinkedIn"
                data-magnetic
                className="liquid-sphere-orb hidden h-8 w-8 items-center justify-center rounded-full transition-all duration-300 hover:scale-110 hover:border-[#00d4ff] sm:inline-flex"
              >
                <LogoMark src="/logos/linkedin.svg" alt="LinkedIn" className="h-3.5 w-3.5" />
              </a>

              <AudioController />

              {/* Mobile Floating Liquid Sphere Menu Orb */}
              <button
                type="button"
                onClick={() => setMobileOpen((p) => !p)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-[#F8FAFC] transition-all duration-300 hover:scale-110 lg:hidden ${
                  mobileOpen ? 'liquid-sphere-active' : 'liquid-sphere-orb'
                }`}
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </motion.nav>
      </header>

      {/* Mobile Radial / Floating Liquid Droplet Navigation Overlay */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile liquid sphere navigation menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-[#040814]/88 px-5 pb-8 pt-24 backdrop-blur-2xl lg:hidden"
        >
          <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-md space-y-3">
            <p className="mb-3 text-center font-mono text-[10px] tracking-[0.22em] text-[#7DD3FC]">
              {PROFILE.heroTopRole} · {PROFILE.location.toUpperCase()}
            </p>
            <div className="grid grid-cols-2 gap-3">
              {PRIMARY_NAV_LINKS.map((sec, idx) => {
                const isActive = activeId === sec.id;
                return (
                  <motion.button
                    key={sec.id}
                    type="button"
                    initial={{ opacity: 0, scale: 0.78, y: -12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{
                      delay: idx * 0.04,
                      type: 'spring',
                      stiffness: 320,
                      damping: 22,
                    }}
                    onClick={() => navigate(sec.id)}
                    className={`flex items-center justify-between rounded-full px-4 py-3.5 text-left transition-transform duration-300 hover:scale-[1.03] ${
                      isActive ? 'liquid-sphere-active' : 'liquid-orb-shell'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] text-[#7DD3FC]">{sec.num}</span>
                      <span className="font-sans text-sm font-semibold tracking-wide text-[#F8FAFC]">
                        {sec.label}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#00d4ff]" />
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="liquid-orb-shell mx-auto mt-6 flex w-full max-w-md items-center justify-between rounded-full px-5 py-3.5"
          >
            <div>
              <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#CBD5E1]">
                {PROFILE.brandName.toUpperCase()}
              </p>
              <p className="mt-0.5 font-sans text-xs font-medium text-[#7DD3FC]">
                {PROFILE.statement}
              </p>
            </div>
            <div className="flex gap-2">
              <a
                href={CONTACT_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="liquid-sphere-orb flex h-9 w-9 items-center justify-center rounded-full"
              >
                <LogoMark src="/logos/github.svg" alt="" needsLightTreatment className="h-4 w-4" />
              </a>
              <a
                href={CONTACT_INFO.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="liquid-sphere-orb flex h-9 w-9 items-center justify-center rounded-full"
              >
                <LogoMark src="/logos/linkedin.svg" alt="" className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
