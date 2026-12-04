'use client';

import type { ProjectMotif } from '@/data/portfolio';

/**
 * Monochrome generative SVG architecture diagrams tailored to each of Aryan's 7 builds,
 * adapting seamlessly between light and dark CSS custom property tokens.
 */
export default function ProjectVisual({
  motif,
  cover = false,
}: {
  motif: ProjectMotif;
  cover?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 800 560"
      preserveAspectRatio={cover ? 'xMidYMid slice' : 'xMidYMid meet'}
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={`grid-${motif}`}
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <path d="M40 0H0V40" fill="none" stroke="var(--line)" strokeWidth="1" />
        </pattern>
        <linearGradient id={`beam-${motif}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--fg)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--fg)" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <rect width="800" height="560" fill="var(--surface)" />
      <rect width="800" height="560" fill={`url(#grid-${motif})`} opacity="0.6" />

      {motif === 'mandi' && <MandiMotif />}
      {motif === 'air' && <AirMotif />}
      {motif === 'rpg' && <RpgMotif />}
      {motif === 'chronosphere' && <ChronoMotif />}
      {motif === 'palace' && <PalaceMotif />}
      {motif === 'sweets' && <SweetsMotif />}
      {motif === 'gestures' && <GestureMotif />}

      <style>{`
        @keyframes pv-dash { to { stroke-dashoffset: -40 } }
        @keyframes pv-blink { 0%,100% { opacity: .2 } 50% { opacity: 1 } }
        @keyframes pv-scan { 0% { transform: translateY(0) } 100% { transform: translateY(250px) } }
        @media (prefers-reduced-motion: reduce) { svg * { animation: none !important } }
      `}</style>
    </svg>
  );
}

function MandiMotif() {
  const slots = ['TOKEN #01', 'TOKEN #02', 'TOKEN #03', 'TOKEN #04'];
  return (
    <g>
      {slots.map((s, idx) => (
        <g key={s}>
          <rect
            x={100 + idx * 155}
            y={180}
            width="136"
            height="190"
            rx="12"
            fill={idx === 1 ? 'var(--fg)' : 'var(--bg)'}
            stroke="var(--line)"
          />
          <text
            x={168 + idx * 155}
            y={224}
            textAnchor="middle"
            fontFamily="var(--font-mono)"
            fontSize="11"
            fill={idx === 1 ? 'var(--bg)' : 'var(--muted)'}
          >
            {s}
          </text>
          <rect
            x={124 + idx * 155}
            y={254}
            width="88"
            height="8"
            rx="4"
            fill={idx === 1 ? 'var(--bg)' : 'var(--line)'}
          />
          <rect
            x={124 + idx * 155}
            y={276}
            width="64"
            height="6"
            rx="3"
            fill={idx === 1 ? 'var(--bg)' : 'var(--line)'}
            opacity="0.65"
          />
        </g>
      ))}
      <text x="56" y="80" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        SMART MANDI · APMC QUEUE ENGINE
      </text>
      <text x="56" y="508" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        NEXT.JS · SUPABASE · REALTIME SLOTS
      </text>
    </g>
  );
}

function AirMotif() {
  const bars = [110, 175, 145, 220, 160, 195, 130];
  return (
    <g>
      <rect x="96" y="106" width="608" height="330" rx="12" fill="var(--bg)" stroke="var(--line)" />
      {bars.map((h, idx) => (
        <rect
          key={idx}
          x={152 + idx * 74}
          y={380 - h}
          width="40"
          height={h}
          rx="6"
          fill={idx === 3 ? 'var(--fg)' : 'var(--surface-2)'}
          stroke="var(--line)"
        />
      ))}
      <g style={{ animation: 'pv-scan 3.4s ease-in-out infinite alternate' }}>
        <rect x="96" y="120" width="608" height="36" fill="url(#beam-air)" />
        <rect x="96" y="155" width="608" height="1.5" fill="var(--fg)" />
      </g>
      <text x="56" y="80" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        CIVIC AIR QUALITY · BRIEFING STUDIO
      </text>
      <text x="56" y="508" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        PROMPTWARS BHOPAL · CSV + GENAI SUMMARIES
      </text>
    </g>
  );
}

function RpgMotif() {
  return (
    <g>
      <rect x="130" y="110" width="540" height="320" rx="14" fill="var(--bg)" stroke="var(--line)" />
      <rect x="170" y="160" width="460" height="22" rx="11" fill="var(--surface-2)" stroke="var(--line)" />
      <rect x="170" y="160" width="330" height="22" rx="11" fill="var(--fg)" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect
            x="170"
            y={220 + i * 62}
            width="460"
            height="44"
            rx="8"
            fill="var(--surface)"
            stroke="var(--line)"
          />
          <circle
            cx="200"
            cy={242 + i * 62}
            r="8"
            fill={i < 2 ? 'var(--fg)' : 'none'}
            stroke="var(--fg)"
          />
          <rect x="226" y={237 + i * 62} width={180 + i * 40} height="8" rx="4" fill="var(--line)" />
        </g>
      ))}
      <text x="56" y="80" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        LIFE RPG · QUEST &amp; XP SYSTEM
      </text>
      <text x="56" y="508" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        GAMIFIED HABIT LOOP · STREAKS &amp; LEVELS
      </text>
    </g>
  );
}

function ChronoMotif() {
  return (
    <g>
      {[90, 145, 200].map((r, i) => (
        <circle
          key={r}
          cx="400"
          cy="280"
          r={r}
          fill="none"
          stroke={i === 1 ? 'var(--fg)' : 'var(--line)'}
          strokeWidth={i === 1 ? '1.6' : '1.2'}
          strokeDasharray={i === 2 ? '6 8' : undefined}
          style={i === 2 ? { animation: 'pv-dash 2s linear infinite' } : undefined}
        />
      ))}
      <circle cx="400" cy="280" r="16" fill="var(--fg)" />
      <circle cx="545" cy="280" r="7" fill="var(--fg)" style={{ animation: 'pv-blink 2s ease-in-out infinite' }} />
      <text x="56" y="80" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        3D TIME-TRAVEL DEVELOPER PORTFOLIO
      </text>
      <text x="56" y="508" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        THREE.JS · PARTICLE CONVERGENCE · WEBGL
      </text>
    </g>
  );
}

function PalaceMotif() {
  return (
    <g>
      <rect x="140" y="130" width="520" height="300" rx="10" fill="var(--bg)" stroke="var(--line)" />
      <path d="M 220 380 V 240 C 220 175 340 175 340 240 V 380 Z" fill="var(--surface-2)" stroke="var(--line)" />
      <path d="M 360 380 V 210 C 360 135 480 135 480 210 V 380 Z" fill="var(--fg)" />
      <path d="M 500 380 V 240 C 500 175 620 175 620 240 V 380 Z" fill="var(--surface-2)" stroke="var(--line)" />
      <text x="56" y="80" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        HOTEL VRINDAVAN PALACE · BIAORA
      </text>
      <text x="56" y="508" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        HOSPITALITY SHOWCASE · BOOKING INQUIRY
      </text>
    </g>
  );
}

function SweetsMotif() {
  const cards = [0, 1, 2, 3, 4, 5];
  return (
    <g>
      {cards.map((i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        return (
          <g key={i}>
            <rect
              x={145 + col * 176}
              y={136 + row * 150}
              width="156"
              height="128"
              rx="10"
              fill={i === 1 ? 'var(--fg)' : 'var(--bg)'}
              stroke="var(--line)"
            />
            <rect
              x={166 + col * 176}
              y={162 + row * 150}
              width="86"
              height="8"
              rx="4"
              fill={i === 1 ? 'var(--bg)' : 'var(--fg)'}
              opacity="0.7"
            />
          </g>
        );
      })}
      <text x="56" y="80" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        SHIV SWEETS · BHOPAL STOREFRONT
      </text>
      <text x="56" y="508" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        DIGITAL MENU · RESPONSIVE CATALOG
      </text>
    </g>
  );
}

function GestureMotif() {
  const pts = [
    [400, 390],
    [320, 290],
    [290, 210],
    [360, 155],
    [405, 130],
    [455, 150],
    [515, 200],
  ];
  return (
    <g>
      <path
        d="M400 390 L320 290 L290 210 M400 390 L360 155 M400 390 L405 130 M400 390 L455 150 M400 390 L515 200"
        fill="none"
        stroke="var(--fg)"
        strokeOpacity="0.45"
        strokeWidth="2"
      />
      {pts.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={idx === 0 ? 12 : 7}
          fill="var(--fg)"
          style={{ animation: `pv-blink 2.2s ${idx * 0.2}s ease-in-out infinite` }}
        />
      ))}
      <text x="56" y="80" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        3D HAND-GESTURE PARTICLE SYSTEM
      </text>
      <text x="56" y="508" fontFamily="var(--font-mono)" fontSize="12" fill="var(--muted)" letterSpacing="2">
        MEDIAPIPE HANDS · THREE.JS LANDMARKS
      </text>
    </g>
  );
}
