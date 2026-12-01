'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  CONTACT_INFO,
  MILESTONES,
  PROJECTS,
  TECHNOLOGIES,
  TIMELINE_ARC_MARKERS,
} from '@/data/portfolio';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import {
  computeChamberCameraY,
  INITIAL_SCENE_PROGRESS,
} from '@/lib/scroll-engine';
import type {
  Milestone,
  SceneProgress,
  TechCategory,
  Technology,
  TimelineCategory,
} from '@/types';
import CinemaWallScene from '@/components/canvas/CinemaWallScene';
import ContactCommandScene from '@/components/canvas/ContactCommandScene';
import GoldenClockScene from '@/components/canvas/GoldenClockScene';
import HeroFlyThroughScene from '@/components/canvas/HeroFlyThroughScene';
import PortraitSpotlightScene from '@/components/canvas/PortraitSpotlightScene';
import SceneCanvas from '@/components/canvas/SceneCanvas';
import TechUniverseScene from '@/components/canvas/TechUniverseScene';
import ContactCommandSection from '@/components/sections/ContactCommandSection';
import HeroSection from '@/components/sections/HeroSection';
import JourneyTimelineSection from '@/components/sections/JourneyTimelineSection';
import PortraitSpotlightSection from '@/components/sections/PortraitSpotlightSection';
import ProjectsWallSection from '@/components/sections/ProjectsWallSection';
import TechUniverseSection from '@/components/sections/TechUniverseSection';
import CertificateVerifyModal from '@/components/ui/CertificateVerifyModal';
import { AudioProvider } from '@/components/ui/AudioController';
import MagneticCursor from '@/components/ui/MagneticCursor';
import Navbar from '@/components/ui/Navbar';
import ProjectDetailModal from '@/components/ui/ProjectDetailModal';
import RecruiterView from '@/components/ui/RecruiterView';
import ScrollAwakeningOverlay, {
  type ScrollAwakeningHandle,
} from '@/components/ui/ScrollAwakeningOverlay';
import TechInspectDrawer from '@/components/ui/TechInspectDrawer';

gsap.registerPlugin(ScrollTrigger);

export default function PortfolioExperience() {
  const profile = useDeviceProfile();
  useSmoothScroll(!profile.prefersReducedMotion);

  const rootRef = useRef<HTMLDivElement>(null);
  const awakeningRef = useRef<ScrollAwakeningHandle>(null);
  const sceneProgressRef = useRef<SceneProgress>({ ...INITIAL_SCENE_PROGRESS });
  const prevTimelineEpochRef = useRef(0);
  const epochOverrideRef = useRef<{ active: boolean; atProgress: number }>({
    active: false,
    atProgress: 0,
  });
  const prevProjectIdxRef = useRef(0);
  const projectOverrideRef = useRef<{ active: boolean; atProgress: number }>({
    active: false,
    atProgress: 0,
  });

  const [viewMode, setViewMode] = useState<'3d' | 'recruiter'>('3d');
  const [techFilter, setTechFilter] = useState<'ALL' | TechCategory>('ALL');
  const [hoveredTech, setHoveredTech] = useState<Technology | null>(null);
  const [inspectingTech, setInspectingTech] = useState<Technology | null>(null);

  // Timeline state (17 milestones across 6 chronological epochs)
  const [timelineFilter, setTimelineFilter] = useState<TimelineCategory>('ALL');
  const [selectedArcIndex, setSelectedArcIndex] = useState<number | null>(null);
  const [scrollEpochIndex, setScrollEpochIndex] = useState(0);
  const [recordOffset, setRecordOffset] = useState(0);
  const [verifyingMilestone, setVerifyingMilestone] = useState<Milestone | null>(null);

  // Projects Cinema Gallery state (8 exhibits)
  const [selectedProjectIndex, setSelectedProjectIndex] = useState(0);
  const [projectDossierOpen, setProjectDossierOpen] = useState(false);

  const filteredMilestones = useMemo(() => {
    const byCat =
      timelineFilter === 'ALL'
        ? MILESTONES
        : MILESTONES.filter((m) => m.category === timelineFilter);
    if (selectedArcIndex !== null) {
      const exact = byCat.filter((m) => m.arcIndex === selectedArcIndex);
      if (exact.length > 0) return exact;
    }
    return byCat;
  }, [timelineFilter, selectedArcIndex]);

  const effectiveEpoch = selectedArcIndex ?? scrollEpochIndex;

  const epochMilestones = useMemo(() => {
    const exact = filteredMilestones.filter((m) => m.arcIndex === effectiveEpoch);
    return exact.length > 0 ? exact : filteredMilestones;
  }, [filteredMilestones, effectiveEpoch]);

  const focusedMilestone =
    epochMilestones[recordOffset % Math.max(1, epochMilestones.length)] ??
    filteredMilestones[0] ??
    MILESTONES[0]!;

  const selectedProject = PROJECTS[selectedProjectIndex] ?? PROJECTS[0]!;

  // Unified GSAP ScrollTrigger + native scroll coordinate engine (deduplicated per scrollY)
  useEffect(() => {
    if (viewMode !== '3d') return;
    let lastScrollY = -1;
    const ctx = gsap.context(() => {
      const sync = (force = false) => {
        const currentY = window.scrollY;
        if (!force && currentY === lastScrollY) return;
        lastScrollY = currentY;
        const vh = Math.max(1, window.innerHeight);
        const { activeCameraY, progress } = computeChamberCameraY(currentY, vh);
        sceneProgressRef.current = { ...progress, activeCameraY };
        awakeningRef.current?.updateProgress(progress.overall);

        if (
          epochOverrideRef.current.active &&
          Math.abs(progress.timeline - epochOverrideRef.current.atProgress) > 0.08
        ) {
          epochOverrideRef.current.active = false;
          setSelectedArcIndex(null);
        }

        const nextEpoch = Math.min(
          TIMELINE_ARC_MARKERS.length - 1,
          Math.max(0, Math.round(progress.timeline * (TIMELINE_ARC_MARKERS.length - 1)))
        );
        if (prevTimelineEpochRef.current !== nextEpoch) {
          prevTimelineEpochRef.current = nextEpoch;
          setScrollEpochIndex(nextEpoch);
          setRecordOffset(0);
        }

        if (
          projectOverrideRef.current.active &&
          Math.abs(progress.projects - projectOverrideRef.current.atProgress) > 0.08
        ) {
          projectOverrideRef.current.active = false;
        }

        if (!projectOverrideRef.current.active) {
          const nextProj = Math.min(
            PROJECTS.length - 1,
            Math.max(0, Math.round(progress.projects * (PROJECTS.length - 1)))
          );
          if (prevProjectIdxRef.current !== nextProj) {
            prevProjectIdxRef.current = nextProj;
            setSelectedProjectIndex(nextProj);
          }
        }
      };

      const onScroll = () => sync(false);
      const onResize = () => sync(true);

      sync(true);
      const trigger = ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: onScroll,
      });

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });

      return () => {
        trigger.kill();
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
      };
    }, rootRef);

    return () => ctx.revert();
  }, [viewMode]);

  const handleStepTech = useCallback(
    (delta: number) => {
      if (!inspectingTech) return;
      const list =
        techFilter === 'ALL'
          ? TECHNOLOGIES
          : TECHNOLOGIES.filter((t) => t.category === techFilter);
      const pool = list.length > 0 ? list : TECHNOLOGIES;
      const idx = pool.findIndex((t) => t.id === inspectingTech.id);
      const next = pool[(Math.max(0, idx) + delta + pool.length) % pool.length];
      if (next) setInspectingTech(next);
    },
    [inspectingTech, techFilter]
  );

  const handleChangeTimelineFilter = useCallback((cat: TimelineCategory) => {
    setTimelineFilter(cat);
    setSelectedArcIndex(null);
    setRecordOffset(0);
    epochOverrideRef.current.active = false;
  }, []);

  const handleSelectEpoch = useCallback((arcIndex: number | null) => {
    if (arcIndex === null) {
      epochOverrideRef.current.active = false;
      setSelectedArcIndex(null);
      return;
    }
    epochOverrideRef.current = {
      active: true,
      atProgress: sceneProgressRef.current.timeline,
    };
    setRecordOffset(0);
    setSelectedArcIndex((prev) => (prev === arcIndex ? null : arcIndex));
  }, []);

  const handleStepRecord = useCallback(
    (delta: number) => {
      const len = Math.max(1, epochMilestones.length);
      setRecordOffset((prev) => (prev + delta + len) % len);
    },
    [epochMilestones.length]
  );

  const handleFocusProject = useCallback((idx: number, openModal = false) => {
    const normalized = ((idx % PROJECTS.length) + PROJECTS.length) % PROJECTS.length;
    projectOverrideRef.current = {
      active: true,
      atProgress: sceneProgressRef.current.projects,
    };
    prevProjectIdxRef.current = normalized;
    setSelectedProjectIndex(normalized);
    if (openModal) {
      setProjectDossierOpen(true);
    }
  }, []);

  const handleStepProject = useCallback((delta: number) => {
    setSelectedProjectIndex((prev) => {
      const next = (prev + delta + PROJECTS.length) % PROJECTS.length;
      projectOverrideRef.current = {
        active: true,
        atProgress: sceneProgressRef.current.projects,
      };
      prevProjectIdxRef.current = next;
      return next;
    });
  }, []);

  const handleContactChannel = useCallback(
    (id: 'github' | 'linkedin' | 'whatsapp' | 'email') => {
      if (id === 'github') {
        window.open(CONTACT_INFO.githubUrl, '_blank', 'noopener,noreferrer');
      } else if (id === 'linkedin') {
        window.open(CONTACT_INFO.linkedinUrl, '_blank', 'noopener,noreferrer');
      } else if (id === 'whatsapp') {
        window.open(CONTACT_INFO.whatsappHref, '_blank', 'noopener,noreferrer');
      } else if (id === 'email') {
        window.location.href = CONTACT_INFO.mailtoHref;
      }
    },
    []
  );

  const handleToggleViewMode = useCallback(() => {
    setViewMode((prev) => (prev === '3d' ? 'recruiter' : '3d'));
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  return (
    <AudioProvider>
      <div ref={rootRef} className="relative min-h-screen bg-[#040814] text-[#F8FAFC]">
        <div
          aria-hidden="true"
          className="film-grain-overlay fixed inset-0 z-[60] opacity-60"
        />

        {viewMode === '3d' && <ScrollAwakeningOverlay ref={awakeningRef} />}

        <MagneticCursor />
        <Navbar viewMode={viewMode} onToggleViewMode={handleToggleViewMode} />

        {viewMode === '3d' ? (
          <>
            {/* Unified Fixed Full-Screen 3D WebGL Chronosphere */}
            <SceneCanvas
              sceneProgressRef={sceneProgressRef}
              selectedProjectIndex={selectedProjectIndex}
            >
              <HeroFlyThroughScene sceneProgressRef={sceneProgressRef} />

              <TechUniverseScene
                sceneProgressRef={sceneProgressRef}
                categoryFilter={techFilter}
                selectedTechId={inspectingTech?.id ?? null}
                onHoverTech={setHoveredTech}
                onSelectTech={setInspectingTech}
              />

              <GoldenClockScene
                sceneProgressRef={sceneProgressRef}
                milestones={MILESTONES}
                allFilteredMilestones={filteredMilestones}
                selectedArcIndex={selectedArcIndex}
                focusedEpochIndex={effectiveEpoch}
                selectedMilestoneId={focusedMilestone.id}
                onSelectEpoch={(idx) => handleSelectEpoch(idx)}
                onSelectMilestone={setVerifyingMilestone}
              />

              <CinemaWallScene
                sceneProgressRef={sceneProgressRef}
                selectedIndex={selectedProjectIndex}
                onSelectProject={(idx) => handleFocusProject(idx, true)}
              />

              <PortraitSpotlightScene sceneProgressRef={sceneProgressRef} />

              <ContactCommandScene
                sceneProgressRef={sceneProgressRef}
                onSelectChannel={handleContactChannel}
              />
            </SceneCanvas>

            {/* Scrollable Spatial Section Overlays */}
            <main id="universe-main" className="pointer-events-none relative z-20">
              <HeroSection />

              <TechUniverseSection
                categoryFilter={techFilter}
                onChangeFilter={setTechFilter}
                hoveredTech={hoveredTech}
                selectedTech={inspectingTech}
                onSelectTech={setInspectingTech}
              />

              <JourneyTimelineSection
                activeFilter={timelineFilter}
                onChangeFilter={handleChangeTimelineFilter}
                filteredMilestones={filteredMilestones}
                focusedMilestone={focusedMilestone}
                effectiveEpoch={effectiveEpoch}
                selectedArcIndex={selectedArcIndex}
                onSelectEpoch={handleSelectEpoch}
                onSelectMilestone={setVerifyingMilestone}
                onStepRecord={handleStepRecord}
              />

              <ProjectsWallSection
                selectedIndex={selectedProjectIndex}
                selectedProject={selectedProject}
                onSelectIndex={(idx) => handleFocusProject(idx, false)}
                onOpenModal={() => setProjectDossierOpen(true)}
              />

              <PortraitSpotlightSection />

              <ContactCommandSection />
            </main>
          </>
        ) : (
          <RecruiterView
            onSwitchTo3D={handleToggleViewMode}
            onSelectProject={(idx) => handleFocusProject(idx, true)}
            onSelectTech={setInspectingTech}
            onSelectMilestone={setVerifyingMilestone}
          />
        )}

        {/* Accessible Drawers & Modals */}
        <TechInspectDrawer
          tech={inspectingTech}
          onClose={() => setInspectingTech(null)}
          onStep={handleStepTech}
        />

        <ProjectDetailModal
          project={projectDossierOpen ? selectedProject : null}
          totalCount={PROJECTS.length}
          onClose={() => setProjectDossierOpen(false)}
          onStep={handleStepProject}
        />

        <CertificateVerifyModal
          milestone={verifyingMilestone}
          onClose={() => setVerifyingMilestone(null)}
        />
      </div>
    </AudioProvider>
  );
}
