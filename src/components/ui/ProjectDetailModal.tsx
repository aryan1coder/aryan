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
        <div className="flex items-start justify-between gap-4 border-b border-[#38BDF8]/20 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#38BDF8]">
                PROJECT_{project.indexLabel} / {String(totalCount).padStart(2, '0')}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.14em] text-[#BAE6FD]">
                {!project.isMaintained && <Archive className="h-2.5 w-2.5" />}
                {project.status.toUpperCase()}
              </span>
            </div>
            <h3
              id="project-dossier-title"
              className="mt-1.5 font-sans text-2xl font-bold tracking-tight text-[#F8FAFC]"
            >
              {project.title}
            </h3>
            <p className="mt-1 font-mono text-xs tracking-[0.14em] text-[#7DD3FC]">
              {project.tagline.toUpperCase()}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close project dossier"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#38BDF8]/25 bg-[#040814] text-[#CBD5E1] transition-colors hover:border-[#38BDF8] hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Project Poster Preview */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#38BDF8]/20 bg-[#040814]">
          <Image
            src={project.posterPath}
            alt={`${project.title} preview`}
            width={2752}
            height={1536}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#E2E8F0] sm:text-base">
          {project.description}
        </p>

        <div className="mt-5">
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#7DD3FC]">
            ARCHITECTURAL CAPABILITIES
          </p>
          <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {project.features.map((feat) => (
              <li
                key={feat}
                className="flex items-center gap-2.5 rounded-xl border border-[#38BDF8]/20 bg-[#040814]/85 px-3.5 py-2.5 text-xs text-[#E2E8F0]"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-[#38BDF8]/25 bg-[#040814] px-3 py-1 font-mono text-[11px] text-[#CBD5E1]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#38BDF8]/20 pt-4">
          <div className="flex flex-wrap gap-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#38BDF8] px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#040814] transition-colors hover:bg-[#BAE6FD]"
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
                className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/30 bg-[#040814] px-4 py-2 font-mono text-[11px] tracking-[0.14em] text-[#F8FAFC] transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8]"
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
              className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/25 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#CBD5E1] hover:border-[#38BDF8] hover:text-[#F8FAFC]"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> PREV
            </button>
            <button
              type="button"
              onClick={() => onStep(1)}
              className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/25 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#CBD5E1] hover:border-[#38BDF8] hover:text-[#F8FAFC]"
            >
              NEXT <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
