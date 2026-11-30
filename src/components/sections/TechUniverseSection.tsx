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
          {/* Top-Center Cinzel Editorial Header */}
          <div className="flex flex-col items-center text-center">
            <h2 className="type-cinzel-title drop-shadow-[0_0_24px_rgba(255,138,0,0.38)]">
              THE TECH UNIVERSE
            </h2>
            <p className="mt-1.5 font-mono text-[10px] tracking-[0.08em] text-[#9A9A9A] sm:text-[11px]">
              A MULTIDISCIPLINARY DIGITAL ENVIRONMENT
            </p>

            {/* Category Filter Pills */}
            <div
              role="tablist"
              aria-label="Filter technology cubes"
              className="glass-pill pointer-events-auto mt-3 inline-flex flex-wrap justify-center gap-1 rounded-full p-1"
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
                        ? 'bg-[#FF3B00] text-white'
                        : 'text-[#9A9A9A] hover:text-white'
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
            <div className="glass-pill pointer-events-none mx-auto mt-4 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5">
              <span className="font-sans text-xs font-semibold tracking-normal text-white">
                {hoveredTech.name}
              </span>
              <span className="font-mono text-[10px] tracking-[0.06em] text-[#FFB800]">
                {hoveredTech.category}
              </span>
              <span className="border-l border-white/15 pl-2.5 font-mono text-[9.5px] tracking-[0.06em] text-[#9A9A9A]">
                Click to inspect
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
