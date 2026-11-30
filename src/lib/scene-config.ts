export const PALETTE = {
  void: '#050505',
  obsidian: '#0B0B0F',
  crimson: '#FF3B00',
  amber: '#FFB800',
  orange: '#FF8A00',
  cyan: '#38BDF8',
  white: '#FFFFFF',
  muted: '#9A9A9A',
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
    portraitScaleMin: 0.65,
    portraitScaleMax: 1.15,
  },
} as const;
