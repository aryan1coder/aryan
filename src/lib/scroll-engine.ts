import { ALL_SECTION_IDS, CHAMBER_Y } from '@/data/portfolio';
import type { NavSection, SceneProgress } from '@/types';

export const INITIAL_SCENE_PROGRESS: SceneProgress = {
  hero: 0,
  universe: 0,
  timeline: 0,
  projects: 0,
  manifesto: 0,
  contact: 0,
  overall: 0,
  activeCameraY: CHAMBER_Y.hero,
};

interface CachedSectionAnchor {
  id: NavSection['id'];
  top: number;
  bottom: number;
  runway: number;
  worldY: number;
}

const WORLD_YS: readonly number[] = [
  CHAMBER_Y.hero,
  CHAMBER_Y.universe,
  CHAMBER_Y.timeline,
  CHAMBER_Y.projects,
  CHAMBER_Y.manifesto,
  CHAMBER_Y.contact,
];

let cachedAnchors: CachedSectionAnchor[] = [];
let cachedDocH = 1;
let metricsDirty = true;

export function invalidateScrollMetrics(): void {
  metricsDirty = true;
}

export function refreshScrollMetrics(vh: number): void {
  if (typeof document === 'undefined') return;
  cachedDocH = Math.max(1, document.documentElement.scrollHeight - vh);
  const next: CachedSectionAnchor[] = [];

  for (let i = 0; i < ALL_SECTION_IDS.length; i++) {
    const id = ALL_SECTION_IDS[i]!;
    const el = document.getElementById(id);
    if (!el) continue;
    const top = el.offsetTop;
    const height = Math.max(vh, el.offsetHeight);
    const runway = Math.max(1, height - vh);
    next.push({
      id,
      top,
      bottom: top + runway,
      runway,
      worldY: WORLD_YS[i] ?? CHAMBER_Y.hero,
    });
  }

  cachedAnchors = next;
  metricsDirty = false;
}

export function getActiveNavSectionId(scrollY: number, vh: number): NavSection['id'] {
  if (metricsDirty || cachedAnchors.length === 0) {
    refreshScrollMetrics(vh);
  }
  const viewportMid = scrollY + vh * 0.42;
  let current: NavSection['id'] = 'hero';
  let bestTop = -Infinity;
  for (let i = 0; i < cachedAnchors.length; i++) {
    const a = cachedAnchors[i]!;
    if (a.top <= viewportMid && a.top > bestTop) {
      bestTop = a.top;
      current = a.id;
    }
  }
  return current;
}

export function getScrollFraction(scrollY: number, vh: number): number {
  if (metricsDirty || cachedAnchors.length === 0) {
    refreshScrollMetrics(vh);
  }
  return Math.max(0, Math.min(1, scrollY / cachedDocH));
}

/**
 * Computes continuous 3D camera Y coordinate across the 6 vertical spatial chambers
 * using cached section anchors (zero forced synchronous layout reads during scroll).
 */
export function computeChamberCameraY(scrollY: number, vh: number): {
  activeCameraY: number;
  progress: SceneProgress;
} {
  if (typeof document === 'undefined') {
    return { activeCameraY: CHAMBER_Y.hero, progress: { ...INITIAL_SCENE_PROGRESS } };
  }

  if (metricsDirty || cachedAnchors.length === 0) {
    refreshScrollMetrics(vh);
  }

  const overall = Math.max(0, Math.min(1, scrollY / cachedDocH));
  const sectionProgress: Record<string, number> = {};

  for (let i = 0; i < cachedAnchors.length; i++) {
    const a = cachedAnchors[i]!;
    sectionProgress[a.id] = Math.max(0, Math.min(1, (scrollY - a.top) / a.runway));
  }

  let activeCameraY: number = CHAMBER_Y.hero;
  if (cachedAnchors.length > 0) {
    if (scrollY <= cachedAnchors[0]!.bottom) {
      activeCameraY = cachedAnchors[0]!.worldY;
    } else if (scrollY >= cachedAnchors[cachedAnchors.length - 1]!.top) {
      activeCameraY = cachedAnchors[cachedAnchors.length - 1]!.worldY;
    } else {
      for (let i = 0; i < cachedAnchors.length - 1; i++) {
        const curr = cachedAnchors[i]!;
        const next = cachedAnchors[i + 1]!;
        if (scrollY >= curr.bottom && scrollY <= next.top) {
          const span = Math.max(1, next.top - curr.bottom);
          const t = Math.max(0, Math.min(1, (scrollY - curr.bottom) / span));
          const smoothT = t * t * (3 - 2 * t);
          activeCameraY = curr.worldY + (next.worldY - curr.worldY) * smoothT;
          break;
        }
        if (scrollY >= next.top && scrollY <= next.bottom) {
          activeCameraY = next.worldY;
          break;
        }
      }
    }
  }

  return {
    activeCameraY,
    progress: {
      hero: sectionProgress.hero ?? 0,
      universe: sectionProgress.universe ?? 0,
      timeline: sectionProgress.timeline ?? 0,
      projects: sectionProgress.projects ?? 0,
      manifesto: sectionProgress.about ?? 0,
      contact: sectionProgress.contact ?? 0,
      overall,
      activeCameraY,
    },
  };
}
