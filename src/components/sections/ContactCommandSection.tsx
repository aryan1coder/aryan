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
      className="relative min-h-[115svh] w-full"
    >
      <div className="pointer-events-none relative z-20 mx-auto flex min-h-[115svh] max-w-[1440px] flex-col justify-between px-4 pb-6 pt-24 sm:px-8">
        {/* Asymmetric layout: left title + open space for 3D deck & side pose + right form */}
        <div className="my-auto grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left + Center: subtle title + open space for 3D floating glass deck & silhouette */}
          <div className="self-start lg:col-span-8">
            <p className="font-mono text-xs tracking-[0.08em] text-[#FFB800]">
              FLOATING
              <span className="block text-white">CONTACT COMMAND</span>
              <span className="block text-white">DECK</span>
            </p>
            <div className="mt-2 h-[2px] w-10 bg-[#FF3B00]" />
          </div>

          {/* Right: Smoked-Glass Quick Signal Form */}
          <div className="pointer-events-auto lg:col-span-4">
            <div className="glass-obsidian rounded-3xl p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.08em] text-[#FFB800]">
                    TRANSMISSION BRIEF
                  </p>
                  <h2 className="mt-0.5 font-sans text-lg font-bold tracking-tight text-white">
                    SUBMIT A SIGNAL
                  </h2>
                </div>
                <span className="rounded-full border border-white/12 bg-[#050505] px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.06em] text-[#9A9A9A]">
                  MAILTO READY
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[10px] tracking-[0.08em] text-[#9A9A9A]"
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
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#050505]/90 px-3.5 py-2.5 font-sans text-sm tracking-normal text-white placeholder-[#9A9A9A]/60 focus:border-[#FF8A00] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[10px] tracking-[0.08em] text-[#9A9A9A]"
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
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#050505]/90 px-3.5 py-2.5 font-sans text-sm tracking-normal text-white placeholder-[#9A9A9A]/60 focus:border-[#FF8A00] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[10px] tracking-[0.08em] text-[#9A9A9A]"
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
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#050505]/90 px-3.5 py-2.5 font-sans text-sm tracking-normal text-white placeholder-[#9A9A9A]/60 focus:border-[#FF8A00] focus:outline-none"
                  />
                </div>

                <div aria-live="polite" className="min-h-[1.25rem]">
                  {submitState.status === 'error' && (
                    <div className="rounded-xl border border-[#FF3B00]/55 bg-[#FF3B00]/12 p-3 text-xs text-white">
                      <p>{submitState.error}</p>
                      {submitState.mailtoUrl && (
                        <a
                          href={submitState.mailtoUrl}
                          className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10.5px] text-[#FFB800] underline"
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
                    <div className="rounded-xl border border-[#FFB800]/50 bg-[#FFB800]/12 p-3 text-xs text-white">
                      <p className="font-mono text-[10px] font-semibold tracking-[0.06em] text-[#FFB800]">
                        MAILTO FALLBACK ACTIVE
                      </p>
                      <p className="mt-1 text-white/90">{submitState.message}</p>
                      <a
                        href={submitState.mailtoUrl}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#FFB800] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.06em] text-[#050505]"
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
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#FF8A00]/80 bg-gradient-to-r from-[#FF3B00] to-[#FF8A00] px-5 py-2.5 font-mono text-xs font-bold tracking-[0.08em] text-white shadow-[0_0_24px_rgba(255,59,0,0.45)] transition-all hover:brightness-110 disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submitState.status === 'loading' ? 'SENDING...' : 'SEND SIGNAL'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Footer Signature */}
        <div className="flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
          <p className="font-mono text-[10.5px] tracking-[0.06em] text-[#9A9A9A]">
            © 2026 {PROFILE.brandName.toUpperCase()} · {PROFILE.location.toUpperCase()}
          </p>
          <p className="font-mono text-[10.5px] tracking-[0.06em] text-[#FFB800]">
            {PROFILE.statement}
          </p>
        </div>
      </div>
    </footer>
  );
}
