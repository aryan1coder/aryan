export const PALETTE = {
  void: '#040814',
  obsidian: '#060D1F',
  navyElevated: '#091326',
  crimson: '#38BDF8',
  amber: '#7DD3FC',
  orange: '#BAE6FD',
  cyan: '#38BDF8',
  white: '#F8FAFC',
  muted: '#CBD5E1',
} as const;

export const SCENE_CONFIG = {
  camera: {
    fov: 42,
    near: 0.2,
    far: 160,
  },
  universe: {
    arcRadii: [3.2, 4.4, 5.5] as const,
    arcSpan: Math.PI * 0.92,
  },
  gallery: {
    arcRadius: 6.4,
    arcSpan: Math.PI * 0.96,
    cardWidth: 2.38,
    cardHeight: 1.34,
  },
  timeline: {
    dialRadius: 3.05,
    startAngle: Math.PI * 1.16,
    endAngle: -Math.PI * 0.12,
  },
  about: {
    portraitScaleMin: 0.72,
    portraitScaleMax: 1.08,
  },
} as const;
