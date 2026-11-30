export type DeviceTier = 'desktop' | 'tablet' | 'mobile';
export type PerformanceTier = 'high' | 'medium' | 'low';

export type TechCategory = 'AI / CREATIVE' | 'DEVELOPMENT' | 'INFRASTRUCTURE';

export interface Technology {
  id: string;
  name: string;
  category: TechCategory;
  logoPath: string;
  brandColor: string;
  glowColor: string;
  /** True when the source SVG uses dark/black fills or strokes that need light treatment on dark obsidian glass. */
  needsLightTreatment?: boolean;
  description: string;
  technicalContext: string;
  verifiedProjects: string[];
  orbitLayer: 0 | 1 | 2;
  orbitAngle: number;
}

export type TimelineCategory =
  | 'ALL'
  | 'HACKATHONS'
  | 'LEADERSHIP'
  | 'STARTUPS'
  | 'CERTS';

export interface Certificate {
  id: string;
  label: string;
  url: string;
  verificationId?: string;
  issuer: string;
}

export interface Milestone {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<TimelineCategory, 'ALL'>;
  dateLabel: string;
  /** Index into TIMELINE_ARC_MARKERS (0..5) for clock sweep synchronization. */
  arcIndex: number;
  locationOrIssuer: string;
  summary: string;
  highlights: string[];
  verificationId?: string;
  certificateUrl?: string;
  certificateLabel?: string;
}

export interface Project {
  id: string;
  indexLabel: string;
  title: string;
  tagline: string;
  description: string;
  status: string;
  isMaintained: boolean;
  stack: string[];
  features: string[];
  liveUrl?: string;
  githubUrl?: string;
  accentColor: string;
  posterPath: string;
  previewKind:
    | 'civic-air'
    | 'smart-mandi'
    | 'shiv-sweets'
    | 'vrindavan'
    | 'habit'
    | 'tapdish'
    | 'farewell'
    | 'archive';
  highlights?: string[];
}

export interface ContactItem {
  id: 'phone' | 'whatsapp' | 'email' | 'github' | 'linkedin';
  label: string;
  value: string;
  displayValue: string;
  href: string;
  copyValue?: string;
  external?: boolean;
  logoPath?: string;
  accentColor: string;
}

export interface NavSection {
  id: 'hero' | 'universe' | 'timeline' | 'projects' | 'about' | 'contact';
  number: string;
  label: string;
}

export interface SceneProgress {
  hero: number;
  universe: number;
  timeline: number;
  projects: number;
  manifesto: number;
  contact: number;
  overall: number;
  activeCameraY: number;
}

export interface DeviceProfile {
  tier: DeviceTier;
  performanceTier: PerformanceTier;
  width: number;
  height: number;
  dpr: [number, number];
  isTouch: boolean;
  prefersReducedMotion: boolean;
  particleMultiplier: number;
  reflectorResolution: number;
  reflectorBlur: [number, number];
  multisampling: number;
  enableReflector: boolean;
  enablePostprocessing: boolean;
  enableCustomCursor: boolean;
  maxOrbitCount: number;
}
