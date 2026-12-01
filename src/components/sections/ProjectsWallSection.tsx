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
          {/* Top-Left High-Contrast Navy Glass Projects Header */}
          <div className="max-w-xs space-y-2.5 rounded-2xl border border-[#38BDF8]/25 bg-[rgba(6,13,31,0.88)] p-4 shadow-[0_18px_45px_rgba(2,8,24,0.85)] backdrop-blur-xl">
            <div>
              <h2 className="font-mono text-xs font-semibold tracking-[0.08em] text-[#7DD3FC]">
                PROJECTS · CLICK SCREEN TO INSPECT
              </h2>
              <div className="mt-2 h-[2px] w-10 bg-[#38BDF8]" />
            </div>

            <div className="space-y-0.5 font-mono text-[10.5px] tracking-[0.06em]">
              {PROFILE.projectsSubtitles.map((line, i) => (
                <p
                  key={line}
                  className={
                    i === PROFILE.projectsSubtitles.length - 1
                      ? 'font-bold text-[#F8FAFC]'
                      : 'text-[#CBD5E1]'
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
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#38BDF8]/25 bg-[#040814]/85 text-[#F8FAFC] transition-colors hover:border-[#38BDF8]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next project"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#38BDF8]/25 bg-[#040814]/85 text-[#F8FAFC] transition-colors hover:border-[#38BDF8]"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mr-1 min-w-0 max-w-[200px] sm:max-w-[240px]">
                <p className="truncate font-sans text-xs font-semibold text-[#F8FAFC]">
                  {selectedProject.indexLabel} · {selectedProject.title}
                </p>
              </div>

              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[#38BDF8] px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] text-[#040814] transition-colors hover:bg-[#BAE6FD]"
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
                  className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/30 bg-[#040814]/85 px-3 py-1 font-mono text-[10px] tracking-[0.06em] text-[#F8FAFC] transition-colors hover:border-[#38BDF8]"
                >
                  <LogoMark src="/logos/github.svg" alt="" needsLightTreatment className="h-3 w-3" />
                  <span>GITHUB</span>
                </a>
              )}

              <button
                type="button"
                data-magnetic
                onClick={onOpenModal}
                className="inline-flex items-center gap-1 rounded-full border border-[#7DD3FC]/65 bg-[#38BDF8]/18 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] text-[#F8FAFC] transition-colors hover:bg-[#7DD3FC] hover:text-[#040814]"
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
