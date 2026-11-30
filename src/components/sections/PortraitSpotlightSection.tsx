'use client';

import React from 'react';
import { PROFILE } from '@/data/portfolio';

/**
 * Reference 6 — Portrait Spotlight / Manifesto HUD Overlay:
 * - Left vertical rail matching Ref 6:
 *   Top: "IDEAS / SYSTEMS / AI PRODUCTS / REAL IMPACT"
 *   Mid: "“CODE THAT SHIPS LOUDER.”"
 *   Bottom: "A / BUILDER'S / WORLD" + Bhopal, India
 * - Leaves center/right open so glowing ARYAN + aryan-cutout.png center-zoom shines
 */
export default function PortraitSpotlightSection() {
  return (
    <section
      id="about"
      aria-label="Manifesto Spotlight — Aryan Saxena"
      className="relative min-h-[180svh] w-full"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="pointer-events-none relative z-20 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-4 pb-8 pt-24 sm:px-8 sm:pb-10">
          {/* Top-Left Manifesto Pillar List */}
          <div className="border-l-2 border-[#FF3B00] pl-3.5">
            {PROFILE.philosophy.map((line) => (
              <p
                key={line}
                className="font-anton-display text-sm tracking-[0.06em] text-white sm:text-base"
              >
                {line}
              </p>
            ))}
          </div>

          {/* Middle-Left Bold Quote Statement matching Ref 6 */}
          <div className="my-auto max-w-[260px]">
            <p className="font-anton-display text-3xl leading-[1.02] tracking-[0.02em] text-white sm:text-4xl">
              “CODE THAT
              <span className="block">SHIPS</span>
              <span className="block text-[#FFB800]">LOUDER.”</span>
            </p>
            <div className="mt-3 h-[2px] w-10 bg-[#FF3B00]" />
          </div>

          {/* Bottom-Left Builder Stamp */}
          <div className="border-l-2 border-[#FFB800] pl-3.5">
            <p className="font-anton-display text-sm tracking-[0.06em] text-[#9A9A9A]">
              A
              <span className="block text-white">BUILDER&apos;S</span>
              <span className="block text-white">WORLD</span>
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-[#9A9A9A]">
              {PROFILE.brandName.toUpperCase()} · {PROFILE.location.toUpperCase()}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
