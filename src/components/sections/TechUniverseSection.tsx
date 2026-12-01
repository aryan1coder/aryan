'use client';

import React from 'react';
import type { TechCategory, Technology } from '@/types';

const CATEGORIES: ('ALL' | TechCategory)[] = [
  'ALL',
  'AI / CREATIVE',
  'DEVELOPMENT',
  'INFRASTRUCTURE',
];

interface TechUniverseSectionProps {
  categoryFilter: 'ALL' | TechCategory;
  onChangeFilter: (cat: 'ALL' | TechCategory) => void;
  hoveredTech: Technology | null;
  selectedTech: Technology | null;
  onSelectTech: (tech: Technology) => void;
}

/**
 * Reference 5 — THE TECH UNIVERSE:
 * Clean centered Cinzel serif headline + subtle category filter pills only.
 * All detail shown exclusively via TechInspectDrawer on cube click.
 */
export default function TechUniverseSection({
  categoryFilter,
  onChangeFilter,
  hoveredTech,
  selectedTech,
}: TechUniverseSectionProps) {
  return (
    <section
      id="universe"
      aria-label="The Tech Universe — 19 Interactive Technology Cubes"
      className="relative min-h-[210svh] w-full"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="pointer-events-none relative z-20 mx-auto flex h-full max-w-[1440px] flex-col px-4 pt-20 sm:px-8 sm:pt-22">
          {/* Top-Center High-Contrast Navy Glass Header */}
          <div className="mx-auto flex max-w-2xl flex-col items-center rounded-2xl border border-[#38BDF8]/25 bg-[rgba(6,13,31,0.88)] px-5 py-3.5 text-center shadow-[0_18px_45px_rgba(2,8,24,0.85)] backdrop-blur-xl">
            <h2 className="type-cinzel-title text-[#F8FAFC] drop-shadow-[0_0_24px_rgba(56,189,248,0.35)]">
              THE TECH UNIVERSE
            </h2>
            <p className="mt-1 font-mono text-[10px] tracking-[0.08em] text-[#CBD5E1] sm:text-[11px]">
              A MULTIDISCIPLINARY DIGITAL ENVIRONMENT · CLICK ANY CUBE TO INSPECT
            </p>

            {/* Category Filter Pills */}
            <div
              role="tablist"
              aria-label="Filter technology cubes"
              className="pointer-events-auto mt-3 inline-flex flex-wrap justify-center gap-1 rounded-full border border-[#38BDF8]/20 bg-[#040814]/85 p-1"
            >
              {CATEGORIES.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    data-magnetic
                    aria-selected={active}
                    onClick={() => onChangeFilter(cat)}
                    className={`rounded-full px-3 py-1 font-mono text-[9.5px] tracking-[0.06em] transition-colors sm:text-[10px] ${
                      active
                        ? 'bg-[#38BDF8] font-semibold text-[#040814]'
                        : 'text-[#CBD5E1] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Minimal hover tooltip — appears only on 3D cube hover */}
          {hoveredTech && !selectedTech && (
            <div className="pointer-events-none mx-auto mt-4 inline-flex items-center gap-2.5 rounded-full border border-[#38BDF8]/35 bg-[rgba(6,13,31,0.92)] px-4 py-1.5 backdrop-blur-md">
              <span className="font-sans text-xs font-semibold tracking-normal text-[#F8FAFC]">
                {hoveredTech.name}
              </span>
              <span className="font-mono text-[10px] tracking-[0.06em] text-[#7DD3FC]">
                {hoveredTech.category}
              </span>
              <span className="border-l border-[#38BDF8]/25 pl-2.5 font-mono text-[9.5px] tracking-[0.06em] text-[#CBD5E1]">
                Click to inspect
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
