'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Archive, ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import LogoMark from '@/components/shared/LogoMark';
import type { Project } from '@/types';

interface ProjectDetailModalProps {
  project: Project | null;
  totalCount: number;
  onClose: () => void;
  onStep: (delta: number) => void;
}

export default function ProjectDetailModal({
  project,
  totalCount,
  onClose,
  onStep,
}: ProjectDetailModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;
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
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dossier-title"
        onClick={(e) => e.stopPropagation()}
        className="glass-obsidian max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#38BDF8]">
                PROJECT_{project.indexLabel} / {String(totalCount).padStart(2, '0')}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.14em] text-[#FFB800]">
                {!project.isMaintained && <Archive className="h-2.5 w-2.5" />}
                {project.status.toUpperCase()}
              </span>
            </div>
            <h3
              id="project-dossier-title"
              className="mt-1.5 font-sans text-2xl font-bold tracking-tight text-white"
            >
              {project.title}
            </h3>
            <p className="mt-1 font-mono text-xs tracking-[0.14em] text-[#FF8A00]">
              {project.tagline.toUpperCase()}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close project dossier"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#050505] text-[#9A9A9A] transition-colors hover:border-[#38BDF8] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Project Poster Preview */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-white/12 bg-[#050508]">
          <Image
            src={project.posterPath}
            alt={`${project.title} preview`}
            width={2752}
            height={1536}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>

        <p className="mt-4 text-sm leading-relaxed text-white/90 sm:text-base">
          {project.description}
        </p>

        <div className="mt-5">
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#9A9A9A]">
            ARCHITECTURAL CAPABILITIES
          </p>
          <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {project.features.map((feat) => (
              <li
                key={feat}
                className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#050505]/80 px-3.5 py-2.5 text-xs text-white/90"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF3B00]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-white/12 bg-[#050505] px-3 py-1 font-mono text-[11px] text-[#9A9A9A]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="flex flex-wrap gap-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3B00] px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-white transition-colors hover:bg-[#FFB800] hover:text-[#050505]"
              >
                <span>LIVE DEMO</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#050505] px-4 py-2 font-mono text-[11px] tracking-[0.14em] text-white transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8]"
              >
                <LogoMark src="/logos/github.svg" alt="" needsLightTreatment className="h-3.5 w-3.5" />
                <span>GITHUB</span>
              </a>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onStep(-1)}
              className="inline-flex items-center gap-1 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#9A9A9A] hover:border-[#FF3B00] hover:text-white"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> PREV
            </button>
            <button
              type="button"
              onClick={() => onStep(1)}
              className="inline-flex items-center gap-1 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#9A9A9A] hover:border-[#FF3B00] hover:text-white"
            >
              NEXT <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
