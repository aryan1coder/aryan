'use client';

import React, { useEffect, useRef } from 'react';
import { Calendar, ExternalLink, MapPin, ShieldCheck, X } from 'lucide-react';
import { TIMELINE_ARC_MARKERS } from '@/data/portfolio';
import type { Milestone } from '@/types';

interface CertificateVerifyModalProps {
  milestone: Milestone | null;
  onClose: () => void;
}

export default function CertificateVerifyModal({
  milestone,
  onClose,
}: CertificateVerifyModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!milestone) return;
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
  }, [milestone, onClose]);

  if (!milestone) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-verify-title"
        onClick={(e) => e.stopPropagation()}
        className="glass-obsidian max-h-[84vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#38BDF8]/20 pb-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.22em] text-[#7DD3FC]">
              {milestone.category} · {TIMELINE_ARC_MARKERS[milestone.arcIndex]}
            </span>
            <h3
              id="certificate-verify-title"
              className="mt-1 font-sans text-xl font-bold text-[#F8FAFC]"
            >
              {milestone.title}
            </h3>
            <p className="mt-0.5 font-mono text-xs text-[#38BDF8]">
              {milestone.subtitle}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close milestone verification modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#38BDF8]/25 bg-[#040814] text-[#CBD5E1] hover:border-[#38BDF8] hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-4 font-mono text-xs text-[#CBD5E1]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#7DD3FC]" />
              {milestone.dateLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#38BDF8]" />
              {milestone.locationOrIssuer}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[#E2E8F0]">{milestone.summary}</p>

          <ul className="space-y-2 rounded-2xl border border-[#38BDF8]/20 bg-[#040814]/85 p-4">
            {milestone.highlights.map((hl) => (
              <li
                key={hl}
                className="flex items-start gap-2 text-xs leading-relaxed text-[#CBD5E1]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                <span>{hl}</span>
              </li>
            ))}
          </ul>

          {milestone.verificationId && (
            <div className="flex items-center gap-2 rounded-xl border border-[#38BDF8]/35 bg-[#38BDF8]/12 px-3.5 py-2.5 font-mono text-xs text-[#BAE6FD]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>VERIFICATION ID: {milestone.verificationId}</span>
            </div>
          )}

          {milestone.certificateUrl ? (
            <a
              href={milestone.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#38BDF8] px-4 py-2.5 font-mono text-xs font-semibold tracking-[0.16em] text-[#040814] transition-colors hover:bg-[#BAE6FD]"
            >
              <span>{milestone.certificateLabel ?? 'OPEN VERIFIED CERTIFICATE'}</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : (
            <div className="rounded-xl border border-[#38BDF8]/20 bg-[#040814]/80 px-3.5 py-2.5 text-center font-mono text-[10px] tracking-[0.16em] text-[#CBD5E1]">
              CREDENTIAL ARCHIVE ENTRY · NO EXTERNAL CERTIFICATE URL ATTACHED
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
