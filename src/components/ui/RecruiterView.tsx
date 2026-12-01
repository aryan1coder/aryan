'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Calendar,
  ExternalLink,
  Layers,
  Mail,
  MapPin,
  Sparkles,
} from 'lucide-react';
import {
  CONTACT_INFO,
  CONTACT_ITEMS,
  MILESTONES,
  PROFILE,
  PROJECTS,
  TECHNOLOGIES,
  TIMELINE_ARC_MARKERS,
  TIMELINE_FILTERS,
} from '@/data/portfolio';
import LogoMark from '@/components/shared/LogoMark';
import type { Milestone, Project, TechCategory, Technology, TimelineCategory } from '@/types';

interface RecruiterViewProps {
  onSwitchTo3D: () => void;
  onSelectProject: (idx: number) => void;
  onSelectTech: (tech: Technology) => void;
  onSelectMilestone: (milestone: Milestone) => void;
}

const TECH_FILTER_TABS: ('ALL' | TechCategory)[] = [
  'ALL',
  'DEVELOPMENT',
  'AI / CREATIVE',
  'INFRASTRUCTURE',
];

/**
 * Clean, fast, non-3D scannable Recruiter / Classic layout with direct project links,
 * crisp dark-navy glass cards, and zero WebGL overhead.
 */
export default function RecruiterView({
  onSwitchTo3D,
  onSelectProject,
  onSelectTech,
  onSelectMilestone,
}: RecruiterViewProps) {
  const [techFilter, setTechFilter] = useState<'ALL' | TechCategory>('ALL');
  const [timelineFilter, setTimelineFilter] = useState<TimelineCategory>('ALL');
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(PROJECTS[0]?.id ?? null);

  const visibleTech = useMemo(() => {
    if (techFilter === 'ALL') return TECHNOLOGIES;
    return TECHNOLOGIES.filter((t) => t.category === techFilter);
  }, [techFilter]);

  const visibleMilestones = useMemo(() => {
    if (timelineFilter === 'ALL') return MILESTONES;
    return MILESTONES.filter((m) => m.category === timelineFilter);
  }, [timelineFilter]);

  return (
    <main
      id="recruiter-main"
      className="relative min-h-screen bg-[radial-gradient(circle_at_15%_10%,rgba(56,189,248,0.12),transparent_42%),radial-gradient(circle_at_85%_20%,rgba(125,211,252,0.08),transparent_38%),linear-gradient(180deg,#040814_0%,#071021_50%,#091326_100%)] pb-24 pt-28 text-[#F8FAFC]"
    >
      <div className="mx-auto max-w-6xl space-y-20 px-4 sm:px-6 lg:px-8">
        {/* Home / Hero Overview */}
        <section
          id="hero"
          className="rounded-3xl border border-[#38BDF8]/25 bg-[rgba(6,13,31,0.88)] p-6 shadow-[0_24px_64px_rgba(2,8,24,0.85)] backdrop-blur-md sm:p-10"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#040814]/80 px-3.5 py-1 font-mono text-[11px] tracking-[0.12em] text-[#7DD3FC]">
                <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>CLASSIC / RECRUITER MODE · FAST SCANNABLE BRIEF</span>
              </div>

              <h1 className="font-sans text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
                {PROFILE.brandName}
              </h1>
              <p className="text-base font-medium text-[#7DD3FC] sm:text-lg">
                {PROFILE.roles.join(' · ')} · Founder of MP Web Studios
              </p>
              <p className="text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                {PROFILE.statement} Shipping production civic AI systems, full-stack Next.js
                MVPs, client storefronts, and interactive WebGL software from {PROFILE.location}.
              </p>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#38BDF8] px-4 py-2 font-mono text-xs font-semibold tracking-[0.08em] text-[#040814] transition-colors hover:bg-[#BAE6FD]"
                >
                  <span>VIEW 8 PROJECTS</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={CONTACT_INFO.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/30 bg-[#040814]/85 px-4 py-2 font-mono text-xs tracking-[0.08em] text-[#F8FAFC] transition-colors hover:border-[#38BDF8]"
                >
                  <LogoMark src="/logos/github.svg" alt="" needsLightTreatment className="h-3.5 w-3.5" />
                  <span>GITHUB</span>
                </a>
                <a
                  href={CONTACT_INFO.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/30 bg-[#040814]/85 px-4 py-2 font-mono text-xs tracking-[0.08em] text-[#F8FAFC] transition-colors hover:border-[#38BDF8]"
                >
                  <LogoMark src="/logos/linkedin.svg" alt="" className="h-3.5 w-3.5" />
                  <span>LINKEDIN</span>
                </a>
                <button
                  type="button"
                  onClick={onSwitchTo3D}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#7DD3FC]/40 bg-[#38BDF8]/12 px-4 py-2 font-mono text-xs tracking-[0.08em] text-[#BAE6FD] transition-colors hover:bg-[#38BDF8]/22"
                >
                  <span>LAUNCH 3D CHRONOSPHERE</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:w-[320px] lg:shrink-0">
              <div className="rounded-2xl border border-[#38BDF8]/20 bg-[#040814]/80 p-4">
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#7DD3FC]">
                  SHIPPED PROJECTS
                </p>
                <p className="mt-1 font-sans text-2xl font-bold text-[#F8FAFC]">
                  {PROJECTS.length}+
                </p>
                <p className="mt-0.5 text-xs text-[#CBD5E1]">3 SaaS & 15 agency sites</p>
              </div>
              <div className="rounded-2xl border border-[#38BDF8]/20 bg-[#040814]/80 p-4">
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#7DD3FC]">
                  MILESTONES
                </p>
                <p className="mt-1 font-sans text-2xl font-bold text-[#F8FAFC]">
                  {MILESTONES.length}
                </p>
                <p className="mt-0.5 text-xs text-[#CBD5E1]">Hackathons & certs</p>
              </div>
              <div className="rounded-2xl border border-[#38BDF8]/20 bg-[#040814]/80 p-4">
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#7DD3FC]">
                  TECH STACK
                </p>
                <p className="mt-1 font-sans text-2xl font-bold text-[#F8FAFC]">
                  {TECHNOLOGIES.length}
                </p>
                <p className="mt-0.5 text-xs text-[#CBD5E1]">Full-stack, AI & 3D</p>
              </div>
              <div className="rounded-2xl border border-[#38BDF8]/20 bg-[#040814]/80 p-4">
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#7DD3FC]">
                  BASE
                </p>
                <p className="mt-1 font-sans text-base font-bold text-[#F8FAFC]">
                  Bhopal, IN
                </p>
                <p className="mt-0.5 text-xs text-[#CBD5E1]">B.Tech AI/DS</p>
              </div>
            </div>
          </div>
        </section>

        {/* About */}
        <section
          id="about"
          className="rounded-3xl border border-[#38BDF8]/25 bg-[rgba(6,13,31,0.88)] p-6 shadow-[0_20px_50px_rgba(2,8,24,0.8)] backdrop-blur-md sm:p-8"
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-3">
              <p className="font-mono text-xs tracking-[0.14em] text-[#7DD3FC]">
                02 // ABOUT &amp; BUILDER PHILOSOPHY
              </p>
              <h2 className="font-sans text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                {PROFILE.roles.join(' · ')}
              </h2>
              <p className="max-w-3xl text-sm leading-relaxed text-[#E2E8F0] sm:text-base">
                Co-founder of CivicSense AI and Founder of {PROFILE.brandName}, focused on
                practical AI engineering, clean frontend craft, and reliable full-stack delivery
                across live SaaS MVPs and commercial deployments.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PROFILE.philosophy.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[#38BDF8]/30 bg-[#040814]/85 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] text-[#BAE6FD]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Projects */}
        <section id="projects" className="space-y-6">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#38BDF8]/25 bg-[rgba(6,13,31,0.88)] p-5 backdrop-blur-md sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.14em] text-[#7DD3FC]">
                03 // SELECTED WORK &amp; PRODUCTION RELEASES
              </p>
              <h2 className="mt-1 font-sans text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                Projects ({PROJECTS.length})
              </h2>
            </div>
            <p className="font-mono text-xs text-[#CBD5E1]">
              Click any project card to expand stack &amp; features or inspect full dossier
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {PROJECTS.map((project: Project, idx: number) => {
              const expanded = expandedProjectId === project.id;
              return (
                <article
                  key={project.id}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#38BDF8]/25 bg-[rgba(6,13,31,0.9)] shadow-[0_20px_48px_rgba(2,8,24,0.8)] backdrop-blur-md transition-colors hover:border-[#38BDF8]/55"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedProjectId((prev) => (prev === project.id ? null : project.id))
                      }
                      className="w-full text-left"
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#38BDF8]/20 bg-[#040814]">
                        <Image
                          src={project.posterPath}
                          alt={`${project.title} preview`}
                          width={1280}
                          height={714}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                        />
                        <span className="absolute left-3 top-3 rounded-full border border-[#38BDF8]/35 bg-[#040814]/90 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.12em] text-[#BAE6FD]">
                          {project.indexLabel} · {project.status}
                        </span>
                      </div>
                      <div className="p-5 pb-3">
                        <h3 className="font-sans text-xl font-bold text-[#F8FAFC]">
                          {project.title}
                        </h3>
                        <p className="mt-1 font-mono text-xs text-[#7DD3FC]">
                          {project.tagline}
                        </p>
                      </div>
                    </button>

                    {expanded && (
                      <div className="space-y-3 px-5 pb-4">
                        <p className="text-sm leading-relaxed text-[#E2E8F0]">
                          {project.description}
                        </p>
                        <ul className="space-y-1.5">
                          {project.features.map((feat) => (
                            <li
                              key={feat}
                              className="flex items-center gap-2 text-xs text-[#CBD5E1]"
                            >
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {project.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-[#38BDF8]/25 bg-[#040814] px-2.5 py-0.5 font-mono text-[10.5px] text-[#CBD5E1]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#38BDF8]/15 px-5 py-3.5">
                    <div className="flex flex-wrap gap-2">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#38BDF8] px-3.5 py-1.5 font-mono text-[10.5px] font-semibold tracking-[0.08em] text-[#040814] transition-colors hover:bg-[#BAE6FD]"
                        >
                          <span>LIVE DEMO</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/30 bg-[#040814] px-3.5 py-1.5 font-mono text-[10.5px] tracking-[0.08em] text-[#F8FAFC] transition-colors hover:border-[#38BDF8]"
                        >
                          <LogoMark src="/logos/github.svg" alt="" needsLightTreatment className="h-3 w-3" />
                          <span>GITHUB</span>
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(idx)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/12 px-3 py-1.5 font-mono text-[10.5px] font-semibold tracking-[0.08em] text-[#BAE6FD] hover:bg-[#38BDF8]/22"
                    >
                      <Layers className="h-3 w-3" />
                      <span>{expanded ? 'FULL DOSSIER' : 'EXPAND'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Tech Stack */}
        <section id="universe" className="space-y-5">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#38BDF8]/25 bg-[rgba(6,13,31,0.88)] p-5 backdrop-blur-md sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-xs tracking-[0.14em] text-[#7DD3FC]">
                04 // CORE TECHNOLOGIES
              </p>
              <h2 className="mt-1 font-sans text-2xl font-bold text-[#F8FAFC]">
                Tech Universe ({visibleTech.length})
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TECH_FILTER_TABS.map((tab) => {
                const active = techFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setTechFilter(tab)}
                    className={`rounded-full px-3 py-1 font-mono text-[10.5px] tracking-[0.08em] transition-colors ${
                      active
                        ? 'bg-[#38BDF8] font-semibold text-[#040814]'
                        : 'border border-[#38BDF8]/20 bg-[#040814]/80 text-[#CBD5E1] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTech.map((tech) => (
              <button
                key={tech.id}
                type="button"
                onClick={() => onSelectTech(tech)}
                className="flex items-start gap-3.5 rounded-2xl border border-[#38BDF8]/20 bg-[rgba(6,13,31,0.88)] p-4 text-left transition-colors hover:border-[#38BDF8]/55"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#38BDF8]/25 bg-[#040814] p-2">
                  <LogoMark
                    src={tech.logoPath}
                    alt={tech.name}
                    needsLightTreatment={tech.needsLightTreatment}
                    className="h-6 w-6"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-sans text-base font-semibold text-[#F8FAFC]">
                      {tech.name}
                    </h3>
                    <span className="font-mono text-[9.5px] tracking-[0.08em] text-[#7DD3FC]">
                      {tech.category}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#CBD5E1]">
                    {tech.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Timeline & Credentials */}
        <section id="timeline" className="space-y-5">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#38BDF8]/25 bg-[rgba(6,13,31,0.88)] p-5 backdrop-blur-md sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-xs tracking-[0.14em] text-[#7DD3FC]">
                05 // CHRONOLOGY &amp; VERIFIED CERTIFICATES
              </p>
              <h2 className="mt-1 font-sans text-2xl font-bold text-[#F8FAFC]">
                Milestones ({visibleMilestones.length})
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TIMELINE_FILTERS.map((f) => {
                const active = timelineFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTimelineFilter(f.id)}
                    className={`rounded-full px-3 py-1 font-mono text-[10.5px] tracking-[0.08em] transition-colors ${
                      active
                        ? 'bg-[#38BDF8] font-semibold text-[#040814]'
                        : 'border border-[#38BDF8]/20 bg-[#040814]/80 text-[#CBD5E1] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleMilestones.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between rounded-2xl border border-[#38BDF8]/20 bg-[rgba(6,13,31,0.88)] p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] tracking-[0.1em] text-[#7DD3FC]">
                      {TIMELINE_ARC_MARKERS[m.arcIndex]} · {m.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#CBD5E1]">
                      <Calendar className="h-3 w-3 text-[#38BDF8]" />
                      {m.dateLabel}
                    </span>
                  </div>
                  <h3 className="mt-2 font-sans text-lg font-bold text-[#F8FAFC]">
                    {m.title}
                  </h3>
                  <p className="mt-0.5 font-mono text-xs text-[#38BDF8]">{m.subtitle}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#E2E8F0]">{m.summary}</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#CBD5E1]">
                    <MapPin className="h-3 w-3 text-[#7DD3FC]" />
                    {m.locationOrIssuer}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#38BDF8]/15 pt-3">
                  {m.certificateUrl && (
                    <a
                      href={m.certificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#38BDF8] px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] text-[#040814] hover:bg-[#BAE6FD]"
                    >
                      <span>VERIFY CREDENTIAL</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectMilestone(m)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/25 bg-[#040814] px-3 py-1 font-mono text-[10px] tracking-[0.06em] text-[#F8FAFC] hover:border-[#38BDF8]"
                  >
                    <Award className="h-3 w-3 text-[#7DD3FC]" />
                    <span>DETAILS</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section
          id="contact"
          className="rounded-3xl border border-[#38BDF8]/25 bg-[rgba(6,13,31,0.9)] p-6 shadow-[0_24px_64px_rgba(2,8,24,0.85)] backdrop-blur-md sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <p className="font-mono text-xs tracking-[0.14em] text-[#7DD3FC]">
                06 // DIRECT CHANNELS
              </p>
              <h2 className="font-sans text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                Connect with {PROFILE.brandName}
              </h2>
              <p className="text-sm text-[#CBD5E1]">
                Available for AI Engineering, Full-Stack product roles, and WebGL freelance commissions.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {CONTACT_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#040814]/90 px-4 py-2 font-mono text-xs text-[#F8FAFC] transition-colors hover:border-[#38BDF8] hover:text-[#7DD3FC]"
                >
                  {item.id === 'email' ? (
                    <Mail className="h-3.5 w-3.5 text-[#38BDF8]" />
                  ) : (
                    <Briefcase className="h-3.5 w-3.5 text-[#7DD3FC]" />
                  )}
                  <span>
                    {item.label}: {item.displayValue}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
