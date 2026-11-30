'use client';

import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import LogoMark from '@/components/shared/LogoMark';
import type { Technology } from '@/types';

interface TechInspectDrawerProps {
  tech: Technology | null;
  onClose: () => void;
  onStep: (delta: number) => void;
}

export default function TechInspectDrawer({
  tech,
  onClose,
  onStep,
}: TechInspectDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!tech) return;
    lastActiveRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      lastActiveRef.current?.focus?.();
    };
  }, [tech, onClose]);

  if (!tech) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/55 p-3 backdrop-blur-xs sm:items-center sm:p-6"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tech-inspect-title"
        onClick={(e) => e.stopPropagation()}
        className="glass-obsidian max-h-[82vh] w-full overflow-y-auto rounded-3xl p-5 sm:max-w-[420px] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/12 bg-[#050505] p-2.5">
              <LogoMark
                src={tech.logoPath}
                alt={tech.name}
                needsLightTreatment={tech.needsLightTreatment}
                className="h-7 w-7"
              />
            </div>
            <div>
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#FFB800]">
                {tech.category}
              </span>
              <h3
                id="tech-inspect-title"
                className="font-sans text-2xl font-bold tracking-tight text-white"
              >
                {tech.name}
              </h3>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close technology drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#050505] text-[#9A9A9A] transition-colors hover:border-[#FF3B00] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#9A9A9A]">OVERVIEW</p>
            <p className="mt-1 text-sm leading-relaxed text-white/90">{tech.description}</p>
          </div>

          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#9A9A9A]">
              TECHNICAL CONTEXT
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#9A9A9A]">
              {tech.technicalContext}
            </p>
          </div>

          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#9A9A9A]">
              VERIFIED ASSOCIATIONS
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tech.verifiedProjects.map((assoc) => (
                <span
                  key={assoc}
                  className="rounded-full border border-[#FF3B00]/40 bg-[#FF3B00]/12 px-3 py-1 font-sans text-xs text-white/90"
                >
                  {assoc}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5">
          <button
            type="button"
            onClick={() => onStep(-1)}
            className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#050505] px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#9A9A9A] transition-colors hover:border-[#FF3B00] hover:text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> PREV
          </button>

          <span className="font-mono text-[10px] tracking-[0.16em] text-[#9A9A9A]">
            ESC TO CLOSE
          </span>

          <button
            type="button"
            onClick={() => onStep(1)}
            className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#050505] px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#9A9A9A] transition-colors hover:border-[#FF3B00] hover:text-white"
          >
            NEXT <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
