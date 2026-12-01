'use client';

import React, { useState } from 'react';
import { ExternalLink, Mail, Send } from 'lucide-react';
import { CONTACT_INFO, PROFILE } from '@/data/portfolio';

type SubmitState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'fallback'; mailtoUrl: string; message: string }
  | { status: 'sent'; message: string }
  | { status: 'error'; error: string; mailtoUrl?: string };

/**
 * Reference 2 — Floating Contact Command Deck:
 * - Center: 3D floating glass deck with 4 floating badges (GitHub, LinkedIn, WhatsApp, Gmail)
 * - Right: Clean smoked-glass inquiry form (SUBMIT A SIGNAL)
 * - NO duplicate left-side cards (WhatsApp/Phone, Direct Gmail removed)
 */
export default function ContactCommandSection() {
  const [name, setName] = useState('');
  const [emailOrIdea, setEmailOrIdea] = useState('');
  const [message, setMessage] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedIdea = emailOrIdea.trim();
    const trimmedMsg = message.trim();

    if (trimmedName.length < 2) {
      setSubmitState({
        status: 'error',
        error: 'Please enter your name (at least 2 characters).',
      });
      return;
    }
    if (trimmedIdea.length < 3) {
      setSubmitState({
        status: 'error',
        error: 'Please include your email address or project topic (at least 3 characters).',
      });
      return;
    }
    if (trimmedMsg.length < 10) {
      setSubmitState({
        status: 'error',
        error: 'Please describe what we are building (at least 10 characters).',
      });
      return;
    }

    setSubmitState({ status: 'loading' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          projectIdea: trimmedIdea,
          message: trimmedMsg,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        mode?: string;
        mailtoUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setSubmitState({
          status: 'error',
          error: data.error ?? 'Could not process signal. Please use the email client fallback.',
          mailtoUrl: data.mailtoUrl,
        });
        return;
      }

      if (data.mode === 'server-delivered') {
        setSubmitState({
          status: 'sent',
          message: 'Signal delivered directly to Aryan Saxena.',
        });
        setName('');
        setEmailOrIdea('');
        setMessage('');
        return;
      }

      setSubmitState({
        status: 'fallback',
        mailtoUrl: data.mailtoUrl ?? CONTACT_INFO.mailtoHref,
        message:
          'No live SMTP / Resend backend is configured in this environment. Use the pre-filled mailto button below to send directly.',
      });
    } catch {
      const fallbackUrl = `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(
        `[Portfolio Signal] ${trimmedIdea} — from ${trimmedName}`
      )}&body=${encodeURIComponent(trimmedMsg)}`;
      setSubmitState({
        status: 'fallback',
        mailtoUrl: fallbackUrl,
        message:
          'Network offline or mail relay unreachable. Launch your email client pre-filled with your brief below.',
      });
    }
  };

  return (
    <footer
      id="contact"
      aria-label="Floating Contact Command Deck"
      className="pointer-events-none relative z-20 min-h-[115svh] w-full"
    >
      <div className="pointer-events-none relative z-20 mx-auto flex min-h-[115svh] max-w-[1440px] flex-col justify-between px-4 pb-6 pt-24 sm:px-8">
        {/* Asymmetric layout: left title + open space for 3D deck & side pose + right form */}
        <div className="my-auto grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left + Center: high-contrast navy glass header + open space for 3D floating deck & side pose */}
          <div className="self-start lg:col-span-8">
            <div className="inline-block rounded-2xl border border-[#38BDF8]/25 bg-[rgba(6,13,31,0.88)] px-5 py-3.5 shadow-[0_18px_45px_rgba(2,8,24,0.85)] backdrop-blur-xl">
              <p className="font-mono text-xs tracking-[0.08em] text-[#7DD3FC]">
                FLOATING
                <span className="block text-[#F8FAFC]">CONTACT COMMAND DECK</span>
              </p>
              <div className="mt-2 h-[2px] w-10 bg-[#38BDF8]" />
            </div>
          </div>

          {/* Right: Navy Glass Quick Signal Form */}
          <div className="pointer-events-auto lg:col-span-4">
            <div className="glass-obsidian rounded-3xl p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between border-b border-[#38BDF8]/20 pb-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.08em] text-[#7DD3FC]">
                    TRANSMISSION BRIEF
                  </p>
                  <h2 className="mt-0.5 font-sans text-lg font-bold tracking-tight text-[#F8FAFC]">
                    SUBMIT A SIGNAL
                  </h2>
                </div>
                <span className="rounded-full border border-[#38BDF8]/25 bg-[#040814] px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.06em] text-[#CBD5E1]">
                  MAILTO READY
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[10px] tracking-[0.08em] text-[#CBD5E1]"
                  >
                    YOUR NAME
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-xl border border-[#38BDF8]/25 bg-[#040814]/90 px-3.5 py-2.5 font-sans text-sm tracking-normal text-[#F8FAFC] placeholder-[#94A3B8]/70 focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[10px] tracking-[0.08em] text-[#CBD5E1]"
                  >
                    EMAIL ADDRESS
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="text"
                    required
                    value={emailOrIdea}
                    onChange={(e) => setEmailOrIdea(e.target.value)}
                    placeholder="Email address"
                    className="mt-1.5 w-full rounded-xl border border-[#38BDF8]/25 bg-[#040814]/90 px-3.5 py-2.5 font-sans text-sm tracking-normal text-[#F8FAFC] placeholder-[#94A3B8]/70 focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[10px] tracking-[0.08em] text-[#CBD5E1]"
                  >
                    WHAT ARE WE BUILDING?
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your project"
                    className="mt-1.5 w-full rounded-xl border border-[#38BDF8]/25 bg-[#040814]/90 px-3.5 py-2.5 font-sans text-sm tracking-normal text-[#F8FAFC] placeholder-[#94A3B8]/70 focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>

                <div aria-live="polite" className="min-h-[1.25rem]">
                  {submitState.status === 'error' && (
                    <div className="rounded-xl border border-[#38BDF8]/55 bg-[#38BDF8]/12 p-3 text-xs text-[#F8FAFC]">
                      <p>{submitState.error}</p>
                      {submitState.mailtoUrl && (
                        <a
                          href={submitState.mailtoUrl}
                          className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10.5px] text-[#7DD3FC] underline"
                        >
                          OPEN MAILTO CLIENT <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )}

                  {submitState.status === 'sent' && (
                    <div className="rounded-xl border border-[#3ECF8E]/45 bg-[#3ECF8E]/12 p-3 text-xs text-[#3ECF8E]">
                      {submitState.message}
                    </div>
                  )}

                  {submitState.status === 'fallback' && (
                    <div className="rounded-xl border border-[#38BDF8]/50 bg-[#38BDF8]/12 p-3 text-xs text-[#F8FAFC]">
                      <p className="font-mono text-[10px] font-semibold tracking-[0.06em] text-[#7DD3FC]">
                        MAILTO FALLBACK ACTIVE
                      </p>
                      <p className="mt-1 text-[#E2E8F0]">{submitState.message}</p>
                      <a
                        href={submitState.mailtoUrl}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.06em] text-[#040814]"
                      >
                        <Mail className="h-3 w-3" /> OPEN PRE-FILLED EMAIL
                      </a>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  data-magnetic
                  disabled={submitState.status === 'loading'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#7DD3FC]/80 bg-gradient-to-r from-[#0284C7] to-[#38BDF8] px-5 py-2.5 font-mono text-xs font-bold tracking-[0.08em] text-[#F8FAFC] shadow-[0_0_24px_rgba(56,189,248,0.38)] transition-all hover:brightness-110 disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submitState.status === 'loading' ? 'SENDING...' : 'SEND SIGNAL'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Footer Signature */}
        <div className="flex flex-col items-start justify-between gap-2 border-t border-[#38BDF8]/20 pt-4 sm:flex-row sm:items-center">
          <p className="font-mono text-[10.5px] tracking-[0.06em] text-[#CBD5E1]">
            © 2026 {PROFILE.brandName.toUpperCase()} · {PROFILE.location.toUpperCase()}
          </p>
          <p className="font-mono text-[10.5px] tracking-[0.06em] text-[#7DD3FC]">
            {PROFILE.statement}
          </p>
        </div>
      </div>
    </footer>
  );
}
