export const profile = {
  fullName: 'Aryan Saxena',
  name: 'Aryan Saxena',
  first: 'Aryan',
  handle: 'aryan1coder',
  email: 'saxenaarya305@gmail.com',
  location: 'Bhopal, Madhya Pradesh, India',
  timezone: 'Asia/Kolkata',
  tagline: 'Full-Stack Web Developer | AI & GenAI Builder | Hackathon Finalist',
  bio: '17-year-old Class 12 PCM student and full-stack developer in Bhopal building web apps, AI prototypes, and 3D experiences using Next.js, React, TypeScript, Tailwind CSS, Three.js, Supabase, and Firebase.',
  links: {
    github: 'https://github.com/aryan1coder',
    githubSecondary: 'https://github.com/aryansaxena1009',
    linkedin: 'https://www.linkedin.com/in/aryansaxena1009',
    domain: 'https://aryan1coder.runs-on.dev',
  },
  portrait: {
    src: '/me/aryan-cutout.png',
    throneSrc: '/me/aryan-throne-cutout.webp',
    width: 1024,
    height: 1371,
    alt: 'Portrait of Aryan Saxena',
  },
  roles: [
    'Full-Stack Web Developer',
    'AI & GenAI Builder',
    'Hackathon Finalist',
    '3D Web Experience Builder',
  ],
  availability: 'Available for collaborations & builds',
} as const;

// Preserved exports used by sitemap.ts, robots.ts, and /api/contact route handler
export const PROFILE = {
  brandName: profile.name,
  seo: {
    title: `${profile.name} (${profile.handle}) — ${profile.tagline}`,
    description: profile.bio,
    siteUrl: profile.links.domain,
  },
} as const;

export const CONTACT_INFO = {
  email: profile.email,
  mailtoHref: `mailto:${profile.email}`,
  githubUrl: profile.links.github,
  githubSecondaryUrl: profile.links.githubSecondary,
  linkedinUrl: profile.links.linkedin,
  location: profile.location,
} as const;

export const stats = [
  { value: 7, decimals: 0, suffix: '', label: 'Featured shipped builds' },
  { value: 4, decimals: 0, suffix: '+', label: 'Hackathons & tech leadership' },
  { value: 15, decimals: 0, suffix: '+', label: 'Cloud & industry certifications' },
  { value: 17, decimals: 0, suffix: '', label: 'Years old · Class 12 PCM · Bhopal' },
] as const;

export type SkillCategory = {
  id: string;
  index: string;
  title: string;
  blurb: string;
  skills: string[];
};

export const skillCategories: SkillCategory[] = [
  {
    id: 'frontend-3d',
    index: '01',
    title: 'Frontend & 3D',
    blurb:
      'Production React and Next.js interfaces paired with WebGL Three.js scenes and real-time MediaPipe tracking.',
    skills: [
      'Next.js',
      'React',
      'TypeScript',
      'JavaScript',
      'Tailwind CSS',
      'HTML5',
      'CSS3',
      'Three.js',
      'MediaPipe Hands',
    ],
  },
  {
    id: 'backend-cloud',
    index: '02',
    title: 'Backend & Cloud',
    blurb:
      'Database persistence, serverless edge APIs, and multi-platform cloud deployment pipelines.',
    skills: ['Supabase', 'Firebase', 'Vercel', 'Railway', 'REST APIs', 'Python'],
  },
  {
    id: 'ai-devtools',
    index: '03',
    title: 'AI & Dev Tools',
    blurb:
      'Agentic AI workflows, Vertex AI evaluation, rapid prototyping environments, and developer tooling.',
    skills: [
      'Google Cloud Vertex AI',
      'Agent Development Kit',
      'Gen AI Agents',
      'Google AI Studio',
      'Cursor',
      'Git & GitHub',
      'Kali Linux',
    ],
  },
];

export type Metric = { value: string; label: string };
export type ProjectMotif = 'mandi' | 'air' | 'rpg' | 'chronosphere' | 'palace' | 'sweets' | 'gestures';

export type Project = {
  id: string;
  index: string;
  title: string;
  year: string;
  kind: string;
  summary: string;
  stack: string[];
  contribution: string[];
  features: string[];
  metrics: Metric[];
  live?: string;
  github?: string;
  poster?: string;
  motif: ProjectMotif;
};

export const projects: Project[] = [
  {
    id: 'smart-mandi',
    index: '01',
    title: 'Smart Mandi',
    year: '2026',
    kind: 'Civic Agritech · Full-Stack SaaS',
    summary:
      'Digital slot-booking and token management platform for agricultural mandis built to streamline farmer queues and mandi operations.',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    contribution: [
      'Designed an end-to-end agricultural mandi slot-booking workflow enabling organized farmer arrival scheduling and digital gate token management.',
      'Connected Supabase relational tables for real-time queue visibility, yard capacity tracking, and responsive browser delivery on mobile and desktop.',
    ],
    features: [
      'Digital farmer slot booking',
      'Token queue management',
      'Supabase data persistence',
      'Responsive field UI',
    ],
    metrics: [
      { value: 'Slot', label: 'Digital arrival scheduling' },
      { value: 'Live', label: 'Supabase state persistence' },
      { value: 'Queue', label: 'Tokenized yard flow' },
      { value: 'Web', label: 'Edge deployed on Vercel' },
    ],
    live: 'https://smart-mandi-iota.vercel.app',
    poster: '/projects/smart-mandi.png',
    motif: 'mandi',
  },
  {
    id: 'civic-air-quality',
    index: '02',
    title: 'Civic Air Quality Briefing Studio',
    year: '2026',
    kind: 'GenAI · Civic Intelligence',
    summary:
      'AI-powered civic air-quality analysis and briefing web app built solo during PromptWars in Bhopal.',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'AI APIs'],
    contribution: [
      'Built solo during PromptWars Bhopal to validate municipal air quality records and turn raw pollutant tables into clear public advisories.',
      'Integrated generative AI summarization pipelines with structured CSV/table validation and clean ward-level briefing outputs.',
    ],
    features: [
      'Solo PromptWars build',
      'CSV & table data checks',
      'AI civic advisory studio',
      'Ward-level summaries',
    ],
    metrics: [
      { value: 'Solo', label: 'Built live at PromptWars' },
      { value: 'AI', label: 'Automated policy briefings' },
      { value: 'CSV', label: 'Dataset validation flow' },
      { value: 'Live', label: 'Deployed on Vercel' },
    ],
    live: 'https://civic-air-wine.vercel.app',
    poster: '/projects/civic-air.png',
    motif: 'air',
  },
  {
    id: 'life-rpg',
    index: '03',
    title: 'Life RPG',
    year: '2026',
    kind: 'Productivity · Gamified Web App',
    summary:
      'Gamified personal productivity and habit-tracking web app turning daily goals into RPG quests and progression.',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    contribution: [
      'Modeled personal goals and recurring routines as structured RPG quests with XP progression, streaks, and daily completion loops.',
      'Crafted a clean, responsive Next.js + TypeScript interface built for frictionless daily check-ins.',
    ],
    features: [
      'Quest-based habit tracking',
      'XP & progression system',
      'Typed Next.js state',
      'Mobile-ready UI',
    ],
    metrics: [
      { value: 'Quests', label: 'Goal & habit loop' },
      { value: 'XP', label: 'Level-up progression' },
      { value: 'TS', label: 'Strict TypeScript architecture' },
      { value: 'Live', label: 'Deployed on Vercel' },
    ],
    live: 'https://life-rpg-ten-tau.vercel.app',
    poster: '/projects/habit-tracker.png',
    motif: 'rpg',
  },
  {
    id: '3d-portfolio',
    index: '04',
    title: '3D Time-Travel Developer Portfolio',
    year: '2026',
    kind: 'WebGL · 3D Architecture',
    summary:
      'Interactive 3D portfolio featuring particle-convergence visuals, glassmorphic cards, and smooth WebGL rendering.',
    stack: ['Next.js', 'Three.js', 'React', 'Tailwind CSS'],
    contribution: [
      'Engineered multi-chamber vertical camera transitions, custom WebGL shaders, and GPU-tiered particle systems for desktop and mobile browsers.',
      'Combined interactive 3D canvases with accessible semantic overlays and recruiter-friendly fast switching.',
    ],
    features: [
      'Custom Three.js shaders',
      'Particle convergence visuals',
      'Glassmorphic spatial HUD',
      'Adaptive performance tiers',
    ],
    metrics: [
      { value: '3D', label: 'Real-time WebGL stages' },
      { value: '60fps', label: 'GPU-tiered frame budget' },
      { value: 'Next', label: 'App Router architecture' },
      { value: 'Live', label: 'Hosted on aryan1coder.runs-on.dev' },
    ],
    live: 'https://aryan1coder.runs-on.dev',
    github: 'https://github.com/aryan1coder',
    poster: '/projects/mp-web-studios.png',
    motif: 'chronosphere',
  },
  {
    id: 'hotel-vrindavan-palace',
    index: '05',
    title: 'Hotel Vrindavan Palace Biaora',
    year: '2026',
    kind: 'Hospitality · Commercial Build',
    summary:
      'Responsive hospitality showcase and booking inquiry site for a real hotel in Biaora.',
    stack: ['React', 'Tailwind CSS', 'Vercel'],
    contribution: [
      'Designed and shipped a commercial web platform showcasing rooms, venue facilities, and direct booking inquiries for guests in Biaora.',
      'Optimized media sizing and responsive layouts for fast loading on mobile cellular networks.',
    ],
    features: [
      'Room & venue showcase',
      'Booking inquiry flow',
      'Mobile-first layout',
      'Edge hosting on Vercel',
    ],
    metrics: [
      { value: 'Real', label: 'Production hospitality client' },
      { value: 'Biaora', label: 'Regional MP deployment' },
      { value: 'Fast', label: 'Edge CDN delivery' },
      { value: 'Live', label: 'Deployed on Vercel' },
    ],
    live: 'https://hotel-vrindavan-palace-biaora.vercel.app',
    poster: '/projects/vrindavan-palace.png',
    motif: 'palace',
  },
  {
    id: 'shiv-sweets-bhopal',
    index: '06',
    title: 'Shiv Sweets Bhopal',
    year: '2026',
    kind: 'Retail Storefront · Web Showcase',
    summary:
      'Modern responsive digital storefront and menu showcase for a local sweets brand in Bhopal.',
    stack: ['React', 'Tailwind CSS', 'Vercel'],
    contribution: [
      'Created a fast, structured digital menu and brand storefront highlighting signature sweets and seasonal offerings in Bhopal.',
      'Built clean component templates styled with Tailwind CSS for instant cross-device browsing.',
    ],
    features: [
      'Structured digital menu',
      'Brand storefront showcase',
      'Responsive grid layout',
      'Vercel production build',
    ],
    metrics: [
      { value: 'Bhopal', label: 'Local retail brand' },
      { value: 'Menu', label: 'Scannable product showcase' },
      { value: 'UI', label: 'Tailwind component system' },
      { value: 'Live', label: 'Deployed on Vercel' },
    ],
    live: 'https://shiv-sweets-bhopal.vercel.app',
    poster: '/projects/shiv-sweets.png',
    motif: 'sweets',
  },
  {
    id: 'hand-gesture-particles',
    index: '07',
    title: '3D Hand-Gesture Particle System',
    year: '2026',
    kind: 'Computer Vision · 3D Graphics',
    summary:
      'Real-time interactive 3D particle simulation controlled via webcam hand tracking.',
    stack: ['Three.js', 'MediaPipe Hands', 'JavaScript'],
    contribution: [
      'Coupled browser webcam landmark inference from MediaPipe Hands directly to real-time 3D particle attraction and dispersion forces in Three.js.',
      'Tuned frame-by-frame coordinate smoothing and particle updates for responsive touchless gesture interaction.',
    ],
    features: [
      'Live webcam hand landmarks',
      'Three.js particle physics',
      'Zero-controller gesture input',
      'Real-time 60fps loop',
    ],
    metrics: [
      { value: '21', label: 'Tracked hand landmarks' },
      { value: '3D', label: 'WebGL particle field' },
      { value: 'CV', label: 'On-device MediaPipe ML' },
      { value: 'Open', label: 'Source on GitHub' },
    ],
    github: 'https://github.com/aryan1coder',
    motif: 'gestures',
  },
];

export type TimelineItem = {
  period: string;
  title: string;
  org: string;
  place?: string;
  kind: string;
  points: string[];
};

export const timeline: TimelineItem[] = [
  {
    period: '2025 — Present',
    title: 'Class 12 PCM Student & Full-Stack Builder',
    org: 'Bhopal, Madhya Pradesh',
    place: 'India',
    kind: 'Education & Building',
    points: [
      'Balancing Class 12 Physics, Chemistry, and Mathematics with shipping production full-stack web apps and AI prototypes.',
      'Shipping Next.js, TypeScript, Supabase, Firebase, and Three.js projects for real civic and local commercial clients.',
    ],
  },
  {
    period: '2026',
    title: 'Offline Round 2 Finalist — TechZephyr 4.0',
    org: 'IIT Bhubaneswar',
    place: 'National Hackathon',
    kind: 'Hackathon',
    points: [
      'Qualified for the offline Round 2 finale at IIT Bhubaneswar TechZephyr 4.0.',
    ],
  },
  {
    period: '2026',
    title: 'Solo Hackathon Builder — PromptWars Bhopal',
    org: 'Hack2skill × Google for Developers',
    place: 'Bhopal',
    kind: 'Hackathon',
    points: [
      'Competed solo and shipped Civic Air Quality Briefing Studio end-to-end during the live build window.',
    ],
  },
  {
    period: '2026',
    title: 'Official Campus Ambassador & Community Member',
    org: 'IIT Bombay Techfest · GDG DevFest Bhopal 2026',
    place: 'National & Bhopal',
    kind: 'Leadership',
    points: [
      'Served as Official Campus Ambassador for IIT Bombay Techfest (ID: CA-110518184067).',
      'Active developer participant at GDG DevFest Bhopal 2026.',
    ],
  },
];

export type Recognition = {
  title: string;
  org: string;
  detail: string;
  kind: string;
  link?: string;
};

export const recognitions: Recognition[] = [
  {
    title: 'IIT Bhubaneswar TechZephyr 4.0',
    org: 'IIT Bhubaneswar',
    kind: 'Round 2 Finalist',
    detail: 'Qualified for the offline Round 2 finale.',
  },
  {
    title: 'PromptWars Hackathon (Bhopal)',
    org: 'Hack2skill × Google for Developers',
    kind: 'Solo Builder',
    detail: 'Competed solo and built Civic Air Quality Briefing Studio.',
    link: 'https://certificate.hack2skill.com/verify/2026H2S11PWBPL-P00041',
  },
  {
    title: 'IIT Bombay Techfest',
    org: 'Techfest, IIT Bombay',
    kind: 'Campus Ambassador',
    detail: 'Official Campus Ambassador (CA-110518184067).',
  },
  {
    title: 'GDG DevFest Bhopal 2026',
    org: 'Google Developer Group Bhopal',
    kind: 'Community',
    detail: 'Participant and active developer community member.',
  },
];

export type Certification = {
  issuer: string;
  name: string;
  link?: string;
};

export const certifications: Certification[] = [
  {
    issuer: 'Google Cloud',
    name: 'Vertex AI — MLOps & Model Evaluation',
    link: 'https://www.skills.google/public_profiles/52af75ce-28c6-4375-82a3-569650b1cd2a/badges/22608306',
  },
  {
    issuer: 'Google Cloud',
    name: 'Gen AI Agents & Agent Development Kit (ADK)',
    link: 'https://www.skills.google/public_profiles/52af75ce-28c6-4375-82a3-569650b1cd2a/badges/22608019',
  },
  {
    issuer: 'Google Cloud',
    name: 'Manage Kubernetes & Google Cloud Compute',
    link: 'https://www.skills.google/public_profiles/b4b20e48-3cf3-47de-89d2-5fa03612fd09/badges/29010314',
  },
  {
    issuer: 'Google Cloud',
    name: 'Google Data Cloud & Speech API Workflows',
    link: 'https://www.skills.google/public_profiles/b4b20e48-3cf3-47de-89d2-5fa03612fd09/badges/29010843',
  },
  {
    issuer: 'Google Skillshop',
    name: 'AI-Powered Performance Ads Certification',
    link: 'https://skillshop.credential.net/8d5a663f-2a3f-4e77-bcc3-eb96a0fc08ab',
  },
  {
    issuer: 'HubSpot Academy',
    name: 'SEO Certification',
    link: 'https://app-na2.hubspot.com/academy/achievements/dx20jq6p/en/1/aryan-saxena/seo',
  },
  {
    issuer: 'Deloitte Australia · Forage',
    name: 'Data Analytics Job Simulation',
  },
  {
    issuer: 'Infosys Springboard',
    name: 'Python Concurrent Programming',
    link: 'https://skillsoft.digitalbadges.skillsoft.com/bdab3945-2a0b-4ea2-88ab-d92233c44549',
  },
];

export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
] as const;

export function projectsUsing(skill: string): string[] {
  const normalized = skill.toLowerCase().replace(/\.js$/, '');
  return projects
    .filter((p) =>
      p.stack.some((t) => {
        const tl = t.toLowerCase().replace(/\.js$/, '');
        if (tl === normalized) return true;
        if (normalized === 'html5' || normalized === 'css3') return tl.includes('react') || tl.includes('tailwind');
        if (normalized.includes('ai') && tl.includes('ai')) return true;
        return false;
      })
    )
    .map((p) => p.title);
}
