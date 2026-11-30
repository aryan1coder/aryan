'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Layers } from 'lucide-react';
import { PROFILE, PROJECTS } from '@/data/portfolio';
import LogoMark from '@/components/shared/LogoMark';
import type { Project } from '@/types';

interface ProjectsWallSectionProps {
  selectedIndex: number;
  selectedProject: Project;
  onSelectIndex: (idx: number) => void;
  onOpenModal: () => void;
}

/**
 * Reference 3 — PROJECTS Curved Cinema Wall:
 * - Top-left editorial typography ("PROJECTS" + "IDEAS / INTERFACES / EXPERIENCES / REAL IMPACT")
 * - Compact floating glass controls (LIVE DEMO / GITHUB / INSPECT) synced to the active pulled-forward project
 */
export default function ProjectsWallSection({
  selectedIndex,
  selectedProject,
  onSelectIndex,
  onOpenModal,
}: ProjectsWallSectionProps) {
  const step = (delta: number) => {
    onSelectIndex((selectedIndex + delta + PROJECTS.length) % PROJECTS.length);
  };

  return (
    <section
      id="projects"
      aria-label="Projects Cinema Gallery — All 8 Exhibits"
      className="relative min-h-[235svh] w-full"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="pointer-events-none relative z-20 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-4 pb-5 pt-20 sm:px-8 sm:pb-7 sm:pt-24">
          {/* Top-Left Ref 3 Editorial Typography */}
          <div className="space-y-3">
            <div>
              <h2 className="font-mono text-xs font-semibold tracking-[0.08em] text-[#FFB800]">
                PROJECTS
              </h2>
              <div className="mt-2 h-[1px] w-10 bg-[#FF8A00]/65" />
            </div>

            <div className="space-y-0.5 font-mono text-[10.5px] tracking-[0.06em]">
              {PROFILE.projectsSubtitles.map((line, i) => (
                <p
                  key={line}
                  className={
                    i === PROFILE.projectsSubtitles.length - 1
                      ? 'font-bold text-white'
                      : 'text-[#9A9A9A]'
                  }
                >
                  {line}
                </p>
              ))}
            </div>
          </div>

          {/* Compact Floating Active Project Action Pill */}
          <div className="flex items-end justify-end">
            <div className="glass-pill pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl px-3.5 py-2.5 sm:rounded-full sm:px-4">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous project"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/12 bg-[#050505]/80 text-white transition-colors hover:border-[#38BDF8]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next project"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/12 bg-[#050505]/80 text-white transition-colors hover:border-[#38BDF8]"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mr-1 min-w-0 max-w-[200px] sm:max-w-[240px]">
                <p className="truncate font-sans text-xs font-semibold text-white">
                  {selectedProject.indexLabel} · {selectedProject.title}
                </p>
              </div>

              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[#FF3B00] px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] text-white transition-colors hover:bg-[#FFB800] hover:text-[#050505]"
                >
                  <span>LIVE DEMO</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}

              {selectedProject.githubUrl && (
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#050505]/85 px-3 py-1 font-mono text-[10px] tracking-[0.06em] text-white transition-colors hover:border-[#38BDF8]"
                >
                  <LogoMark src="/logos/github.svg" alt="" needsLightTreatment className="h-3 w-3" />
                  <span>GITHUB</span>
                </a>
              )}

              <button
                type="button"
                data-magnetic
                onClick={onOpenModal}
                className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/65 bg-[#38BDF8]/14 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] text-white transition-colors hover:bg-[#38BDF8] hover:text-[#050505]"
              >
                <Layers className="h-3 w-3" />
                <span>INSPECT</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
