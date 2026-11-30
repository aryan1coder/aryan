'use client';

import React from 'react';
import { Award, Calendar, ChevronLeft, ChevronRight, ExternalLink, MapPin } from 'lucide-react';
import { TIMELINE_ARC_MARKERS, TIMELINE_FILTERS } from '@/data/portfolio';
import type { Milestone, TimelineCategory } from '@/types';

interface JourneyTimelineSectionProps {
  activeFilter: TimelineCategory;
  onChangeFilter: (cat: TimelineCategory) => void;
  filteredMilestones: Milestone[];
  focusedMilestone: Milestone;
  effectiveEpoch: number;
  selectedArcIndex: number | null;
  onSelectEpoch: (arcIndex: number | null) => void;
  onSelectMilestone: (m: Milestone) => void;
  onStepRecord: (delta: number) => void;
}

/**
 * Reference 4 — A JOURNEY THROUGH TIME HUD:
 * - Top-left Cinzel serif editorial heading + 5 category filter pills
 * - Compact auto-updating frosted-glass bottom-left HUD card showing the active milestone's
 *   real details and clickable Verify Certificate link (Hack2skill / Unstop)
 */
export default function JourneyTimelineSection({
  activeFilter,
  onChangeFilter,
  filteredMilestones,
  focusedMilestone,
  onSelectMilestone,
  onStepRecord,
}: JourneyTimelineSectionProps) {
  return (
    <section
      id="timeline"
      aria-label="A Journey Through Time — 17 Verified Milestones"
      className="relative min-h-[245svh] w-full"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="pointer-events-none relative z-20 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-4 pb-5 pt-20 sm:px-8 sm:pb-7 sm:pt-24">
          {/* Top-Left Cinzel Heading & Minimal Filter Pills */}
          <div className="flex flex-col items-start gap-3">
            <h2 className="type-cinzel-title text-[#FFB800] drop-shadow-[0_0_24px_rgba(255,184,0,0.28)]">
              A JOURNEY
              <span className="block text-white">THROUGH TIME</span>
            </h2>

            <div
              role="tablist"
              aria-label="Filter timeline milestones"
              className="glass-pill pointer-events-auto inline-flex flex-wrap gap-1 rounded-full p-1"
            >
              {TIMELINE_FILTERS.map((f) => {
                const active = activeFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    data-magnetic
                    aria-selected={active}
                    onClick={() => onChangeFilter(f.id)}
                    className={`rounded-full px-3 py-1 font-mono text-[9.5px] tracking-[0.06em] transition-colors sm:text-[10px] ${
                      active
                        ? 'bg-[#FF8A00] font-semibold text-[#050505]'
                        : 'text-[#9A9A9A] hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Auto-Updating Frosted-Glass Bottom-Left Milestone HUD Card */}
          <aside className="pointer-events-auto w-full max-w-[390px] rounded-2xl border border-amber-500/25 bg-[#0B0B0F]/80 p-4 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-mono text-[10px] tracking-[0.08em] text-[#FFB800]">
                {TIMELINE_ARC_MARKERS[focusedMilestone.arcIndex]} {'//'} {focusedMilestone.category}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onStepRecord(-1)}
                  aria-label="Previous milestone in epoch"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-white/12 bg-[#050505]/80 text-white transition-colors hover:border-[#FFB800]"
                >
                  <ChevronLeft className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onStepRecord(1)}
                  aria-label="Next milestone in epoch"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-white/12 bg-[#050505]/80 text-white transition-colors hover:border-[#FFB800]"
                >
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>

            <h3 className="mt-2.5 font-sans text-base font-bold leading-snug tracking-tight text-white">
              {focusedMilestone.title}
            </h3>
            <p className="mt-0.5 font-mono text-[10.5px] tracking-[0.04em] text-[#FF8A00]">
              {focusedMilestone.subtitle}
            </p>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#D4D4D8]">
              {focusedMilestone.summary}
            </p>

            <div className="mt-2 flex flex-wrap gap-3 font-mono text-[10px] text-[#9A9A9A]">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3 text-[#FFB800]" />
                {focusedMilestone.dateLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-[#FF3B00]" />
                {focusedMilestone.locationOrIssuer}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
              <span className="font-mono text-[9.5px] tracking-[0.06em] text-[#9A9A9A]">
                {filteredMilestones.length} VERIFIED RECORDS
              </span>

              <div className="flex items-center gap-1.5">
                {focusedMilestone.certificateUrl && (
                  <a
                    href={focusedMilestone.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-[#FF3B00] px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] text-white transition-colors hover:bg-[#FFB800] hover:text-[#050505]"
                  >
                    <span>Verify Certificate</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <button
                  type="button"
                  data-magnetic
                  onClick={() => onSelectMilestone(focusedMilestone)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#050505]/85 px-3 py-1 font-mono text-[10px] tracking-[0.06em] text-white transition-colors hover:border-[#FFB800]"
                >
                  <Award className="h-3 w-3 text-[#FFB800]" />
                  <span>DETAILS</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
