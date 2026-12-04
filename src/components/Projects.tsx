'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, Code2, ExternalLink, X } from 'lucide-react';
import { projects, type Project } from '@/data/portfolio';
import { lockScroll } from '@/lib/scroll';
import ProjectVisual from '@/components/ProjectVisual';
import SectionLabel from '@/components/ui/SectionLabel';
import SplitText from '@/components/ui/SplitText';
import Reveal from '@/components/ui/Reveal';

const EASE = [0.16, 1, 0.3, 1] as const;

function ProjectCard({
  p,
  i,
  onOpen,
}: {
  p: Project;
  i: number;
  onOpen: () => void;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 150, damping: 18 });
  const sry = useSpring(ry, { stiffness: 150, damping: 18 });
  const lx = useMotionValue(0);
  const ly = useMotionValue(0);
  const tagX = useSpring(lx, { stiffness: 300, damping: 30 });
  const tagY = useSpring(ly, { stiffness: 300, damping: 30 });
  const shineX = useTransform(sry, [-8, 8], ['20%', '80%']);
  const shine = useTransform(
    shineX,
    (v) => `radial-gradient(600px circle at ${v} 30%, var(--glow), transparent 60%)`
  );
  const [hover, setHover] = useState(false);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 10);
    rx.set(-py * 8);
    lx.set(e.clientX - r.left);
    ly.set(e.clientY - r.top);
  };

  const onLeave = () => {
    rx.set(0);
    ry.set(0);
    setHover(false);
  };

  return (
    <Reveal as="li" delay={(i % 3) * 0.08} className="flex flex-col">
      <article className="flex h-full flex-col">
        <div style={{ perspective: 1200 }}>
          <motion.button
            ref={ref}
            type="button"
            onClick={onOpen}
            onPointerMove={onMove}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={onLeave}
            aria-label={`Open case study: ${p.title}`}
            style={{ rotateX: srx, rotateY: sry, transformStyle: 'preserve-3d' }}
            className="group relative block aspect-[16/11] w-full overflow-hidden rounded-[3px] border border-line text-left"
          >
            <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]">
              <ProjectVisual motif={p.motif} cover />
            </div>
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{ background: shine }}
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 hidden font-mono text-[10px] tracking-[0.2em] text-fg uppercase md:block"
              style={{ x: tagX, y: tagY, opacity: hover ? 1 : 0 }}
            >
              <span className="ml-12 block translate-y-5 rounded-full border border-line bg-bg px-3 py-1.5 whitespace-nowrap">
                Open case study
              </span>
            </motion.div>
            <span className="absolute top-3 left-3 rounded-full border border-line bg-bg px-2.5 py-0.5 font-mono text-[10px] tracking-[0.18em] text-muted">
              {p.index}
            </span>
          </motion.button>
        </div>

        <div className="flex flex-1 flex-col pt-6">
          <div className="flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
            <span>{p.kind}</span>
            <span>{p.year}</span>
          </div>
          <h3 className="mt-3 text-[clamp(1.45rem,1.9vw,1.85rem)] leading-[1.08] font-medium tracking-[-0.035em]">
            {p.title}
          </h3>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{p.summary}</p>
          <div className="mt-5 flex items-baseline gap-3 border-t border-line pt-4">
            <span className="text-2xl font-medium tracking-[-0.04em]">
              {p.metrics[0]?.value}
            </span>
            <span className="text-sm text-muted">{p.metrics[0]?.label}</span>
          </div>
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
            {p.stack.map((s) => (
              <li
                key={s}
                className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10.5px] text-muted"
              >
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap items-center gap-5 pt-6">
            <button
              type="button"
              onClick={onOpen}
              className="group inline-flex items-center gap-2 border-b border-fg pb-0.5 text-sm font-medium"
            >
              Case study
              <ArrowRight
                size={14}
                className="transition-transform duration-500 group-hover:translate-x-1"
              />
            </button>
            {p.live && (
              <a
                href={p.live}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
              >
                <ExternalLink size={14} /> Live site
              </a>
            )}
            {p.github && (
              <a
                href={p.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
              >
                <Code2 size={14} /> Source
              </a>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function CaseStudy({
  p,
  onClose,
  onNext,
}: {
  p: Project;
  onClose: () => void;
  onNext: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const currentIdx = projects.findIndex((item) => item.id === p.id);
  const next = projects[(currentIdx + 1) % projects.length] ?? projects[0]!;

  useEffect(() => {
    lockScroll(true);
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [p.id]);

  return (
    <motion.div
      className="fixed inset-0 z-[80]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { delay: 0.25 } }}
    >
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-title"
        data-lenis-prevent
        initial={{ y: '100%' }}
        animate={{ y: '0%' }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-x-0 bottom-0 h-[94svh] overflow-y-auto overscroll-contain rounded-t-[20px] border-t border-line bg-bg"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg/90 px-4 py-4 backdrop-blur md:px-10">
          <span className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
            Case study {p.index} / {String(projects.length).padStart(2, '0')}
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="grid h-10 w-10 place-items-center rounded-full border border-line transition-colors hover:bg-fg hover:text-bg"
          >
            <X size={16} />
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="px-4 pt-10 pb-20 md:px-10 md:pt-16"
          >
            <div className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
              {p.kind} · {p.year}
            </div>
            <h2
              id="case-title"
              className="mt-4 text-[clamp(2.4rem,7vw,6.8rem)] leading-[0.92] font-medium tracking-[-0.055em]"
            >
              {p.title}
            </h2>
            <p className="mt-8 max-w-[54ch] text-[clamp(1.1rem,1.6vw,1.4rem)] leading-[1.45] text-muted">
              {p.summary}
            </p>

            <div className="mt-12 grid gap-6 md:grid-cols-12">
              <div
                className={`overflow-hidden rounded-[3px] border border-line ${
                  p.poster ? 'md:col-span-7 aspect-[16/10]' : 'md:col-span-12 aspect-[21/9]'
                }`}
              >
                <ProjectVisual motif={p.motif} cover />
              </div>
              {p.poster && (
                <div className="relative aspect-[16/10] overflow-hidden rounded-[3px] border border-line bg-surface md:col-span-5">
                  <Image
                    src={p.poster}
                    alt={`${p.title} interface preview`}
                    width={1280}
                    height={714}
                    className="h-full w-full object-cover"
                    style={{ filter: 'var(--portrait-filter)' }}
                  />
                </div>
              )}
            </div>

            <dl className="mt-14 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 md:grid-cols-4">
              {p.metrics.map((m) => (
                <div key={m.label} className="flex flex-col-reverse bg-bg p-6">
                  <dt className="mt-3 text-sm text-muted">{m.label}</dt>
                  <dd className="text-[clamp(1.85rem,3vw,2.8rem)] leading-none font-medium tracking-[-0.045em]">
                    {m.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-16 grid gap-12 md:grid-cols-12 md:gap-6">
              <div className="md:col-span-4">
                <h3 className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
                  Engineering notes
                </h3>
              </div>
              <ul className="space-y-6 md:col-span-8">
                {p.contribution.map((c, idx) => (
                  <li
                    key={idx}
                    className="grid grid-cols-[auto_1fr] gap-5 border-t border-line pt-6 text-[clamp(1.05rem,1.4vw,1.25rem)] leading-[1.55]"
                  >
                    <span className="font-mono text-xs text-faint">0{idx + 1}</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-16 grid gap-12 md:grid-cols-12 md:gap-6">
              <div className="md:col-span-4">
                <h3 className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
                  Highlights &amp; stack
                </h3>
              </div>
              <div className="md:col-span-8">
                <ul className="grid gap-3 sm:grid-cols-2">
                  {p.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-3 text-lg tracking-[-0.02em]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-fg" />
                      {f}
                    </li>
                  ))}
                </ul>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <li
                      key={s}
                      className="rounded-full border border-line px-3.5 py-1.5 font-mono text-xs text-muted"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="mt-10 flex flex-wrap gap-3">
                  {p.live && (
                    <a
                      href={p.live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 text-sm font-medium text-bg"
                    >
                      Live site <ArrowUpRight size={14} />
                    </a>
                  )}
                  {p.github && (
                    <a
                      href={p.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm"
                    >
                      <Code2 size={15} /> View on GitHub <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onNext}
              className="group mt-24 flex w-full items-end justify-between gap-6 border-t border-line pt-8 text-left"
              aria-label={`Next case study: ${next.title}`}
            >
              <span>
                <span className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
                  Next project
                </span>
                <span className="mt-3 block text-[clamp(2rem,5vw,4.2rem)] leading-[0.95] font-medium tracking-[-0.05em] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-3">
                  {next.title}
                </span>
              </span>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line transition-colors group-hover:bg-fg group-hover:text-bg">
                <ArrowRight size={18} />
              </span>
            </button>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

export default function Projects() {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = projects.find((p) => p.id === openId) ?? null;

  return (
    <section
      id="projects"
      className="relative px-4 py-24 md:px-8 md:py-32"
      aria-labelledby="projects-title"
    >
      <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionLabel index="03">Selected projects</SectionLabel>
          <h2
            id="projects-title"
            className="mt-6 text-[clamp(2rem,4vw,3.6rem)] leading-[0.98] font-medium tracking-[-0.045em]"
          >
            <SplitText text="Systems I've built" className="block" />
            <SplitText
              text="and shipped."
              delay={0.12}
              className="block font-serif font-normal tracking-[-0.03em] italic"
            />
          </h2>
        </div>
        <p className="max-w-[36ch] text-sm text-muted md:text-right">
          {projects.length} real-world full-stack, GenAI, civic, and 3D builds. Open any card to inspect details and live links.
        </p>
      </div>

      <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p, i) => (
          <ProjectCard
            key={p.id}
            p={p}
            i={i}
            onOpen={() => setOpenId(p.id)}
          />
        ))}
      </ul>

      <AnimatePresence>
        {open && (
          <CaseStudy
            p={open}
            onClose={() => setOpenId(null)}
            onNext={() => {
              const nextIdx =
                (projects.findIndex((item) => item.id === open.id) + 1) %
                projects.length;
              setOpenId(projects[nextIdx]!.id);
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
