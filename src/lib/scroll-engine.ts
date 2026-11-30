import { CHAMBER_Y } from '@/data/portfolio';
import type { SceneProgress } from '@/types';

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

/**
 * Computes continuous 3D camera Y coordinate across the 6 vertical spatial chambers.
 * Dwells stably inside each sticky installation while gliding smoothly along connecting
 * energy ribbons during chamber transitions.
 */
export function computeChamberCameraY(scrollY: number, vh: number): {
  activeCameraY: number;
  progress: SceneProgress;
} {
  if (typeof document === 'undefined') {
    return { activeCameraY: CHAMBER_Y.hero, progress: { ...INITIAL_SCENE_PROGRESS } };
  }

  const ids = ['hero', 'universe', 'timeline', 'projects', 'about', 'contact'] as const;
  const worldYs = [
    CHAMBER_Y.hero,
    CHAMBER_Y.universe,
    CHAMBER_Y.timeline,
    CHAMBER_Y.projects,
    CHAMBER_Y.manifesto,
    CHAMBER_Y.contact,
  ];

  const docH = Math.max(1, document.documentElement.scrollHeight - vh);
  const overall = Math.max(0, Math.min(1, scrollY / docH));

  const sectionProgress: Record<string, number> = {};
  const anchors: { center: number; top: number; bottom: number; worldY: number }[] = [];

  for (let i = 0; i < ids.length; i++) {
    const el = document.getElementById(ids[i]!);
    if (!el) {
      sectionProgress[ids[i]!] = 0;
      continue;
    }
    const top = el.offsetTop;
    const height = Math.max(vh, el.offsetHeight);
    const runway = Math.max(1, height - vh);
    const rawP = (scrollY - top) / runway;
    sectionProgress[ids[i]!] = Math.max(0, Math.min(1, rawP));
    anchors.push({
      top,
      bottom: top + runway,
      center: top + runway * 0.5,
      worldY: worldYs[i]!,
    });
  }

  let activeCameraY: number = CHAMBER_Y.hero;
  if (anchors.length > 0) {
    if (scrollY <= anchors[0]!.bottom) {
      activeCameraY = anchors[0]!.worldY;
    } else if (scrollY >= anchors[anchors.length - 1]!.top) {
      activeCameraY = anchors[anchors.length - 1]!.worldY;
    } else {
      for (let i = 0; i < anchors.length - 1; i++) {
        const curr = anchors[i]!;
        const next = anchors[i + 1]!;
        // Between end of sticky runway i and start of sticky chamber i+1: glide smoothly in Y
        if (scrollY >= curr.bottom && scrollY <= next.top) {
          const span = Math.max(1, next.top - curr.bottom);
          const t = Math.max(0, Math.min(1, (scrollY - curr.bottom) / span));
          // Smoothstep easing for cinematic vertical portal travel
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
