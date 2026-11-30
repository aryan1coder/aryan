'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import {
  ALL_SECTION_IDS,
  CONTACT_INFO,
  NAV_SECTIONS,
  PROFILE,
} from '@/data/portfolio';
import { scrollToSection } from '@/hooks/useSmoothScroll';
import LogoMark from '@/components/shared/LogoMark';
import AudioController from '@/components/ui/AudioController';
import type { NavSection } from '@/types';

const DRAWER_LINKS: { id: NavSection['id']; num: string; label: string }[] = [
  { id: 'hero', num: '01', label: 'GENESIS' },
  { id: 'universe', num: '02', label: 'TECH UNIVERSE' },
  { id: 'timeline', num: '03', label: 'TIMELINE CLOCK' },
  { id: 'projects', num: '04', label: 'WORK GALLERY' },
  { id: 'about', num: '05', label: 'MANIFESTO' },
  { id: 'contact', num: '06', label: 'COMMAND DECK' },
];

/**
 * Minimal fixed dark smoked-glass HUD matching Reference 1 & Reference 2 chrome.
 */
export default function Navbar() {
  const [activeId, setActiveId] = useState<NavSection['id']>('hero');
  const [mobileOpen, setMobileOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastActive: NavSection['id'] = 'hero';
    const updateScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? window.scrollY / docHeight : 0;
      const clamped = Math.max(0, Math.min(1, progress));
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${Math.round(clamped * 1000) / 10}%`;
      }

      const viewportMid = window.scrollY + window.innerHeight * 0.42;
      let current: NavSection['id'] = 'hero';
      for (const id of ALL_SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= viewportMid) {
          current = id;
        }
      }
      if (current !== lastActive) {
        lastActive = current;
        setActiveId(current);
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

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

  const navigate = (id: NavSection['id']) => {
    setMobileOpen(false);
    scrollToSection(id);
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Primary navigation"
          className="glass-pill pointer-events-auto relative mx-auto flex h-13 max-w-[1380px] items-center justify-between overflow-hidden rounded-full px-4 sm:h-14 sm:px-6"
        >
          {/* Thin progress indicator (direct DOM update, zero React re-renders) */}
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FF3B00] to-[#FFB800]"
            style={{ width: '0%' }}
          />

          {/* Left Monogram + Role matching Ref 1 & Ref 2 */}
          <div className="flex min-w-0 items-center gap-3.5">
            <button
              type="button"
              data-magnetic
              onClick={() => navigate('hero')}
              className="group flex shrink-0 items-center gap-2.5 text-left"
            >
              <span className="font-anton-display text-lg tracking-[0.08em] text-white transition-colors group-hover:text-[#FF8A00]">
                {PROFILE.monogram}
              </span>
            </button>

            <span aria-hidden="true" className="hidden h-4 w-[1px] bg-white/15 md:block" />

            <span className="hidden whitespace-nowrap font-mono text-[10px] tracking-[0.2em] text-[#9A9A9A] md:inline">
              {PROFILE.heroTopRole}
            </span>
          </div>

          {/* Center-Right Section Anchors + Social Icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden items-center gap-0.5 lg:flex">
              {NAV_SECTIONS.map((sec) => {
                const isActive = activeId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    data-magnetic
                    onClick={() => navigate(sec.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`rounded-full px-3 py-1.5 font-mono text-[10.5px] tracking-[0.18em] transition-colors ${
                      isActive
                        ? 'bg-[#FF3B00]/18 text-white ring-1 ring-[#FF3B00]/55'
                        : 'text-[#9A9A9A] hover:text-white'
                    }`}
                  >
                    {sec.label}
                  </button>
                );
              })}
            </div>

            <span aria-hidden="true" className="mx-1 hidden h-4 w-[1px] bg-white/15 lg:block" />

            <a
              href={CONTACT_INFO.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Aryan Saxena on GitHub"
              data-magnetic
              className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#0B0B0F] transition-colors hover:border-[#FF8A00]/60 sm:inline-flex"
            >
              <LogoMark src="/logos/github.svg" alt="GitHub" needsLightTreatment className="h-3.5 w-3.5" />
            </a>

            <a
              href={CONTACT_INFO.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Aryan Saxena on LinkedIn"
              data-magnetic
              className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#0B0B0F] transition-colors hover:border-[#38BDF8]/60 sm:inline-flex"
            >
              <LogoMark src="/logos/linkedin.svg" alt="LinkedIn" className="h-3.5 w-3.5" />
            </a>

            <AudioController />

            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#0B0B0F] text-white transition-colors hover:border-[#FF3B00] lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Glass Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-[#050505]/95 px-5 pb-8 pt-24 backdrop-blur-2xl lg:hidden"
        >
          <div className="space-y-2.5">
            <p className="mb-3 font-mono text-[10px] tracking-[0.24em] text-[#9A9A9A]">
              {PROFILE.heroTopRole} · {PROFILE.location.toUpperCase()}
            </p>
            {DRAWER_LINKS.map((sec) => {
              const isActive = activeId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => navigate(sec.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-colors ${
                    isActive
                      ? 'border-[#FF3B00]/55 bg-[#0B0B0F] text-white'
                      : 'border-white/10 bg-[#0B0B0F]/75 text-[#9A9A9A] hover:border-white/25 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3.5">
                    <span className="font-mono text-[11px] text-[#FFB800]">{sec.num}</span>
                    <span className="font-sans text-base font-semibold tracking-wide text-white">
                      {sec.label}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#FF3B00]" />
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#9A9A9A]">
                {PROFILE.brandName.toUpperCase()}
              </p>
              <p className="mt-1 font-sans text-sm font-medium text-[#FFB800]">
                {PROFILE.statement}
              </p>
            </div>
            <div className="flex gap-2">
              <a
                href={CONTACT_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#0B0B0F]"
              >
                <LogoMark src="/logos/github.svg" alt="" needsLightTreatment className="h-4 w-4" />
              </a>
              <a
                href={CONTACT_INFO.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#0B0B0F]"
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
