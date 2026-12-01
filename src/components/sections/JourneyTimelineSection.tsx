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
          {/* Top-Left Chronosphere Timeline Heading & Filter Pills */}
          <div className="flex max-w-md flex-col items-start gap-3 rounded-2xl border border-[#38BDF8]/25 bg-[rgba(6,13,31,0.88)] p-4 shadow-[0_18px_45px_rgba(2,8,24,0.85)] backdrop-blur-xl">
            <h2 className="type-cinzel-title text-[#7DD3FC] drop-shadow-[0_0_24px_rgba(56,189,248,0.28)]">
              A JOURNEY
              <span className="block text-[#F8FAFC]">THROUGH TIME</span>
            </h2>

            <div
              role="tablist"
              aria-label="Filter timeline milestones"
              className="pointer-events-auto inline-flex flex-wrap gap-1 rounded-full border border-[#38BDF8]/20 bg-[#040814]/85 p-1"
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
                        ? 'bg-[#38BDF8] font-semibold text-[#040814]'
                        : 'text-[#CBD5E1] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* High-Contrast Navy Glass Bottom-Left Milestone HUD Card */}
          <aside className="pointer-events-auto w-full max-w-[400px] rounded-2xl border border-[#38BDF8]/30 bg-[rgba(6,13,31,0.9)] p-4 shadow-[0_24px_60px_-14px_rgba(2,8,24,0.95)] backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-[#38BDF8]/20 pb-2">
              <span className="font-mono text-[10px] tracking-[0.08em] text-[#7DD3FC]">
                {TIMELINE_ARC_MARKERS[focusedMilestone.arcIndex]} {'//'} {focusedMilestone.category}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onStepRecord(-1)}
                  aria-label="Previous milestone in epoch"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-[#38BDF8]/25 bg-[#040814]/85 text-[#F8FAFC] transition-colors hover:border-[#38BDF8]"
                >
                  <ChevronLeft className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onStepRecord(1)}
                  aria-label="Next milestone in epoch"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-[#38BDF8]/25 bg-[#040814]/85 text-[#F8FAFC] transition-colors hover:border-[#38BDF8]"
                >
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>

            <h3 className="mt-2.5 font-sans text-base font-bold leading-snug tracking-tight text-[#F8FAFC]">
              {focusedMilestone.title}
            </h3>
            <p className="mt-0.5 font-mono text-[10.5px] tracking-[0.04em] text-[#38BDF8]">
              {focusedMilestone.subtitle}
            </p>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#E2E8F0]">
              {focusedMilestone.summary}
            </p>

            <div className="mt-2 flex flex-wrap gap-3 font-mono text-[10px] text-[#CBD5E1]">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3 text-[#7DD3FC]" />
                {focusedMilestone.dateLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-[#38BDF8]" />
                {focusedMilestone.locationOrIssuer}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#38BDF8]/20 pt-2.5">
              <span className="font-mono text-[9.5px] tracking-[0.06em] text-[#CBD5E1]">
                {filteredMilestones.length} VERIFIED RECORDS
              </span>

              <div className="flex items-center gap-1.5">
                {focusedMilestone.certificateUrl && (
                  <a
                    href={focusedMilestone.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-[#38BDF8] px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] text-[#040814] transition-colors hover:bg-[#BAE6FD]"
                  >
                    <span>Verify Certificate</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <button
                  type="button"
                  data-magnetic
                  onClick={() => onSelectMilestone(focusedMilestone)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/30 bg-[#040814]/85 px-3 py-1 font-mono text-[10px] tracking-[0.06em] text-[#F8FAFC] transition-colors hover:border-[#7DD3FC]"
                >
                  <Award className="h-3 w-3 text-[#7DD3FC]" />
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
