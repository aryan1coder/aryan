import { NextResponse } from 'next/server';
import { CONTACT_INFO } from '@/data/portfolio';

interface ContactPayload {
  name: string;
  projectIdea: string;
  message: string;
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

function buildMailtoUrl(payload: ContactPayload): string {
  const subject = encodeURIComponent(
    `[Portfolio Signal] ${payload.projectIdea} — from ${payload.name}`
  );
  const body = encodeURIComponent(
    `Name: ${payload.name}\nProject / Idea: ${payload.projectIdea}\n\nMessage:\n${payload.message}\n\n---\nSent via Aryan Saxena — The Creative Universe`
  );
  return `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON request payload.' },
      { status: 400 }
    );
  }

  const record = (typeof body === 'object' && body !== null ? body : {}) as Record<
    string,
    unknown
  >;

  const name = sanitizeText(record.name, 100);
  const projectIdea = sanitizeText(record.projectIdea, 160);
  const message = sanitizeText(record.message, 2500);

  if (name.length < 2) {
    return NextResponse.json(
      { ok: false, error: 'Please enter your name (at least 2 characters).' },
      { status: 422 }
    );
  }
  if (projectIdea.length < 3) {
    return NextResponse.json(
      { ok: false, error: 'Please summarize your project or idea (at least 3 characters).' },
      { status: 422 }
    );
  }
  if (message.length < 10) {
    return NextResponse.json(
      { ok: false, error: 'Please include a short brief (at least 10 characters).' },
      { status: 422 }
    );
  }

  const mailtoUrl = buildMailtoUrl({ name, projectIdea, message });

  // Optional Resend integration if server-side API key is configured in environment
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL ?? 'Portfolio Signal <onboarding@resend.dev>',
          to: [CONTACT_INFO.email],
          subject: `[Portfolio Signal] ${projectIdea} — ${name}`,
          text: `Name: ${name}\nProject / Idea: ${projectIdea}\n\nMessage:\n${message}`,
        }),
      });

      if (res.ok) {
        return NextResponse.json({
          ok: true,
          mode: 'server-delivered',
          mailtoUrl,
        });
      }
      // Fall through cleanly if mail relay rejected/failed
      return NextResponse.json(
        {
          ok: false,
          error:
            'Mail relay rejected delivery. Use the direct email client fallback below.',
          mailtoUrl,
        },
        { status: 502 }
      );
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Could not reach mail relay. Use the direct email client fallback below.',
          mailtoUrl,
        },
        { status: 502 }
      );
    }
  }

  // Honest fallback when no server email provider is configured
  return NextResponse.json({
    ok: true,
    mode: 'mailto-fallback',
    mailtoUrl,
  });
}
