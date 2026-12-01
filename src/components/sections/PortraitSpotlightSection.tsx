'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, RotateCcw } from 'lucide-react';
import { PROFILE } from '@/data/portfolio';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';

const WHO_I_AM =
  'Aryan Saxena — Full-Stack Web Developer, AI Rapid Prototyper, and Founder based in Bhopal, India, with roots in Biaora.';

const WHAT_I_DO =
  'Engineering full-stack SaaS MVPs, civic AI tools (Smart Mandi, Civic Air Quality Briefing Studio), interactive 3D WebGL worlds, and digital growth, reels & branding for MP Web Studios and Satakshi Ayurveda.';

const CORE_SKILLS = [
  'Next.js',
  'React',
  'TypeScript',
  'Tailwind CSS',
  'Three.js / WebGL',
  'Supabase',
  'Python',
  'Google ADK / Antigravity',
  'Git / GitHub',
  'Vercel',
] as const;

const TOTAL_CHARS = WHO_I_AM.length + WHAT_I_DO.length;

/**
 * About / Chronosphere Core HUD Overlay:
 * - Auto-types Aryan Saxena's detailed bio & core stack upon entering the viewport
 * - Provides Replay and Quick Read toggles so visitors can watch typing or scan immediately
 * - Positioned cleanly in a left-aligned high-contrast navy glass card clear of the 10,000+ particle guardian
 */
export default function PortraitSpotlightSection() {
  const profile = useDeviceProfile();
  const sectionRef = useRef<HTMLElement>(null);

  const [inView, setInView] = useState(false);
  const [quickRead, setQuickRead] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
          }
        }
      },
      { threshold: 0.16 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const showFull = quickRead || (profile.prefersReducedMotion && replayNonce === 0);

  useEffect(() => {
    if (!inView || showFull) return;

    let rafId = 0;
    let startTs = 0;
    const charsPerSec = 95;

    const step = (ts: number) => {
      if (!startTs) startTs = ts;
      const elapsedSec = (ts - startTs) / 1000;
      const next = Math.min(TOTAL_CHARS, Math.floor(elapsedSec * charsPerSec));
      setTypedCount((prev) => (prev === next ? prev : next));
      if (next < TOTAL_CHARS) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, showFull, replayNonce]);

  const effectiveChars = showFull ? TOTAL_CHARS : typedCount;
  const typedWho = useMemo(
    () => WHO_I_AM.slice(0, Math.min(WHO_I_AM.length, effectiveChars)),
    [effectiveChars]
  );
  const typedWhat = useMemo(() => {
    const rem = Math.max(0, effectiveChars - WHO_I_AM.length);
    return WHAT_I_DO.slice(0, Math.min(WHAT_I_DO.length, rem));
  }, [effectiveChars]);

  const typingWho = !showFull && inView && effectiveChars < WHO_I_AM.length;
  const typingWhat =
    !showFull &&
    inView &&
    effectiveChars >= WHO_I_AM.length &&
    effectiveChars < TOTAL_CHARS;
  const isComplete = showFull || effectiveChars >= TOTAL_CHARS;

  const handleReplay = () => {
    setQuickRead(false);
    setTypedCount(0);
    setInView(true);
    setReplayNonce((n) => n + 1);
  };

  const handleToggleQuickRead = () => {
    if (quickRead) {
      setQuickRead(false);
      setTypedCount(0);
      setReplayNonce((n) => n + 1);
    } else {
      setQuickRead(true);
    }
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-label="About — Aryan Saxena"
      className="relative min-h-[185svh] w-full"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="pointer-events-none relative z-20 mx-auto flex h-full max-w-[1440px] flex-col justify-center px-4 pb-6 pt-20 sm:px-8 sm:pt-24">
          {/* High-Contrast Dark-Navy Glass About Card */}
          <aside className="pointer-events-auto max-h-[82svh] w-full max-w-[470px] space-y-4 overflow-y-auto rounded-3xl border border-[#38BDF8]/30 bg-[rgba(6,13,31,0.92)] p-5 shadow-[0_24px_64px_rgba(2,8,24,0.92)] backdrop-blur-xl sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#38BDF8]/20 pb-3">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#7DD3FC]">
                ABOUT · CHRONOSPHERE CORE
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay auto-typing bio"
                  className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/30 bg-[#040814]/85 px-2.5 py-1 font-mono text-[9.5px] tracking-[0.06em] text-[#CBD5E1] transition-colors hover:border-[#38BDF8] hover:text-[#F8FAFC]"
                >
                  <RotateCcw className="h-3 w-3 text-[#38BDF8]" />
                  <span>Replay</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleQuickRead}
                  aria-pressed={quickRead}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[9.5px] tracking-[0.06em] transition-colors ${
                    quickRead
                      ? 'border-[#BAE6FD]/75 bg-[#38BDF8] font-semibold text-[#040814]'
                      : 'border-[#38BDF8]/30 bg-[#040814]/85 text-[#BAE6FD] hover:border-[#38BDF8]'
                  }`}
                >
                  <BookOpen className="h-3 w-3" />
                  <span>{quickRead ? 'Auto-Type' : 'Quick Read'}</span>
                </button>
              </div>
            </div>

            <div>
              <p className="font-anton-display text-2xl leading-[1.04] tracking-[0.03em] text-[#F8FAFC] sm:text-3xl">
                “CODE THAT <span className="text-[#38BDF8]">SHIPS LOUDER.”</span>
              </p>
            </div>

            {/* Auto-Typed Structured Bio Sections */}
            <div className="space-y-3 border-l-2 border-[#38BDF8]/70 pl-3.5">
              <div>
                <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#7DD3FC]">
                  01 // WHO I AM
                </p>
                <p className="mt-1 min-h-[2.6rem] text-[13px] leading-relaxed text-[#F8FAFC]">
                  {typedWho}
                  {typingWho && (
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-[#00d4ff] align-middle"
                    />
                  )}
                </p>
              </div>

              <div>
                <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#7DD3FC]">
                  02 // WHAT I DO
                </p>
                <p className="mt-1 min-h-[4.2rem] text-[13px] leading-relaxed text-[#E2E8F0]">
                  {typedWhat}
                  {typingWhat && (
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-[#00d4ff] align-middle"
                    />
                  )}
                </p>
              </div>
            </div>

            {/* Core Stack Reveal */}
            <div className="border-t border-[#38BDF8]/20 pt-3">
              <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#7DD3FC]">
                03 // CORE SKILLS &amp; WORKFLOWS
              </p>
              <div
                className={`mt-2 flex flex-wrap gap-1.5 transition-opacity duration-500 ${
                  isComplete ? 'opacity-100' : 'opacity-45'
                }`}
              >
                {CORE_SKILLS.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-[#38BDF8]/30 bg-[#040814]/90 px-2.5 py-0.5 font-mono text-[10px] text-[#BAE6FD]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#38BDF8]/15 pt-2.5 font-mono text-[10px] tracking-[0.14em] text-[#7DD3FC]">
              <span>A BUILDER&apos;S WORLD</span>
              <span>
                {PROFILE.brandName.toUpperCase()} · {PROFILE.location.toUpperCase()}
              </span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
