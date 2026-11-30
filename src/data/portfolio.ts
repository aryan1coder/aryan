import type {
  Certificate,
  ContactItem,
  Milestone,
  NavSection,
  Project,
  Technology,
  TimelineCategory,
} from '@/types';

const TWO_PI = Math.PI * 2;

function angleAt(index: number, total: number, offset = 0): number {
  return (index / total) * TWO_PI + offset;
}

export const PROFILE = {
  brandName: 'Aryan Saxena',
  monogram: 'ARYAN',
  heroTopRole: 'FULL-STACK & AI BUILDER',
  heroWelcome: 'WELCOME TO MY WORLD',
  heroBadge: 'BUILDER ARYAN',
  roles: ['FULL-STACK WEB DEVELOPER', 'AI BUILDER', 'FOUNDER'] as const,
  location: 'Bhopal, India',
  statement: 'CODE THAT SHIPS LOUDER.',
  philosophy: ['IDEAS', 'SYSTEMS', 'AI PRODUCTS', 'REAL IMPACT'] as const,
  projectsSubtitles: ['IDEAS', 'INTERFACES', 'EXPERIENCES', 'REAL IMPACT'] as const,
  portraits: {
    cutout: '/me/aryan-cutout.png',
    silhouette: '/me/aryan-silhouette.png',
    floatingBack: '/me/aryan-floating-back.png',
    floatingSide: '/me/aryan-floating-side.png',
  },
  seo: {
    title: 'Aryan Saxena | Full-Stack Developer & AI Builder',
    description:
      'The Creative Universe of Aryan Saxena — Full-Stack Web Developer, AI Builder, and Founder from Bhopal, India. Interactive 3D portfolio showcasing AI products, SaaS MVPs, hackathons, and engineering milestones.',
    siteUrl: 'https://aryansaxena.dev',
  },
} as const;

/**
 * Spatial chamber Y offsets inside the continuous 3D exhibition world.
 */
export const CHAMBER_Y = {
  hero: 0,
  universe: -28,
  timeline: -56,
  projects: -84,
  manifesto: -112,
  contact: -140,
} as const;

export const NAV_SECTIONS: NavSection[] = [
  { id: 'universe', number: '02', label: 'UNIVERSE' },
  { id: 'timeline', number: '03', label: 'TIMELINE' },
  { id: 'projects', number: '04', label: 'WORK' },
  { id: 'about', number: '05', label: 'ABOUT' },
  { id: 'contact', number: '06', label: 'CONTACT' },
];

export const ALL_SECTION_IDS = [
  'hero',
  'universe',
  'timeline',
  'projects',
  'about',
  'contact',
] as const;

/**
 * Chronological epochs matching the Giant Golden Clock sweep.
 */
export const TIMELINE_ARC_MARKERS = [
  '2025',
  'FEB 26',
  'JUN 26',
  'SEP 26',
  'OCT 26',
  'NOV 26',
] as const;

export const TIMELINE_FILTERS: { id: TimelineCategory; label: string }[] = [
  { id: 'ALL', label: 'ALL' },
  { id: 'HACKATHONS', label: 'HACKATHONS' },
  { id: 'LEADERSHIP', label: 'LEADERSHIP' },
  { id: 'STARTUPS', label: 'STARTUPS' },
  { id: 'CERTS', label: 'CERTS' },
];

/**
 * All 8 real projects — no invented metrics or fake screenshots.
 */
export const PROJECTS: Project[] = [
  {
    id: 'civic-air-quality',
    indexLabel: '01',
    title: 'CIVIC AIR QUALITY BRIEFING STUDIO',
    tagline: 'AI-powered civic air quality briefing platform',
    description:
      'An AI-powered civic intelligence studio that ingests air quality datasets, validates tabular records, computes ward-level statistical summaries, and produces actionable civic briefings via the Gemini API.',
    status: 'Live & Active',
    isMaintained: true,
    stack: ['Next.js', 'TypeScript', 'Gemini API', 'Tailwind CSS', 'Vercel'],
    features: [
      'CSV validation',
      'Pasted-table validation',
      'Statistical analysis',
      'Gemini API integration',
      'Ward-level civic briefings',
      'Public advisory generation',
    ],
    liveUrl: 'https://civic-air-wine.vercel.app/',
    githubUrl: 'https://github.com/aryan1coder/warm-up',
    accentColor: '#FF3B00',
    posterPath: '/projects/civic-air.png',
    previewKind: 'civic-air',
  },
  {
    id: 'smart-mandi',
    indexLabel: '02',
    title: 'SMART MANDI',
    tagline: 'Full-stack APMC mandi slot-booking MVP',
    description:
      'A full-stack agricultural market (APMC) mandi slot-booking MVP engineered to streamline farmer arrival scheduling, reduce congestion, and manage yard capacity cleanly.',
    status: 'Live MVP',
    isMaintained: true,
    stack: ['Next.js', 'Supabase', 'TypeScript', 'Vercel'],
    features: [
      'APMC mandi slot-booking workflow',
      'Supabase database persistence',
      'Responsive operational dashboard',
      'Vercel production deployment',
    ],
    liveUrl: 'https://smart-mandi-iota.vercel.app/',
    accentColor: '#FF8A00',
    posterPath: '/projects/smart-mandi.png',
    previewKind: 'smart-mandi',
  },
  {
    id: 'shiv-sweets-bhopal',
    indexLabel: '03',
    title: 'SHIV SWEETS BHOPAL',
    tagline: 'Commercial website and digital showcase',
    description:
      'Custom-engineered commercial web presence and product showcase crafted for Shiv Sweets in Bhopal, balancing heritage brand warmth with modern web performance.',
    status: 'Live Commercial Site',
    isMaintained: true,
    stack: ['Next.js', 'React', 'Tailwind CSS', 'Vercel'],
    features: [
      'Brand-tailored commercial showcase',
      'Responsive mobile-first layout',
      'Fast edge delivery on Vercel',
    ],
    liveUrl: 'https://shiv-sweets-bhopal.vercel.app/',
    accentColor: '#FFB800',
    posterPath: '/projects/shiv-sweets.png',
    previewKind: 'shiv-sweets',
  },
  {
    id: 'hotel-vrindavan-palace',
    indexLabel: '04',
    title: 'HOTEL VRINDAVAN PALACE, BIAORA',
    tagline: 'Custom hospitality website and booking-ready experience',
    description:
      'Bespoke hospitality web platform for Hotel Vrindavan Palace in Biaora featuring room showcases, amenity highlights, and a booking-ready conversion experience.',
    status: 'Live Hospitality Site',
    isMaintained: true,
    stack: ['Next.js', 'React', 'Tailwind CSS', 'Vercel'],
    features: [
      'Hospitality room & amenity showcase',
      'Booking-ready inquiry & conversion flow',
      'Responsive multi-device architecture',
    ],
    liveUrl: 'https://hotel-vrindavan-palace-biaora.vercel.app/',
    accentColor: '#FF3B00',
    posterPath: '/projects/vrindavan-palace.png',
    previewKind: 'vrindavan',
  },
  {
    id: 'habit-tracker',
    indexLabel: '05',
    title: 'HABIT TRACKER',
    tagline: 'Next.js habit tracking application',
    description:
      'A clean, focused Next.js habit tracking application built to measure daily consistency, streak momentum, and personal routine execution.',
    status: 'Open Source Repository',
    isMaintained: false,
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    features: [
      'Daily habit check-ins & streak tracking',
      'Modular Next.js component architecture',
      'Open-source codebase on GitHub',
    ],
    githubUrl: 'https://github.com/aryan1coder/Habit-Tracker',
    accentColor: '#38BDF8',
    posterPath: '/projects/habit-tracker.png',
    previewKind: 'habit',
  },
  {
    id: 'tapdish',
    indexLabel: '06',
    title: 'TAPDISH',
    tagline: 'Smart QR menu SaaS for restaurants',
    description:
      'A smart QR digital menu SaaS built for restaurants to modernize table-side discovery and menu management. Preserved as an archived product exploration.',
    status: 'Archived / Discontinued',
    isMaintained: false,
    stack: ['Next.js', 'React', 'SaaS Architecture'],
    features: [
      'QR-driven digital menu experience',
      'Restaurant catalog structuring',
      'Archived product experiment',
    ],
    accentColor: '#9A9A9A',
    posterPath: '/projects/tapdish.png',
    previewKind: 'tapdish',
  },
  {
    id: 'farewell-web-portal',
    indexLabel: '07',
    title: 'FAREWELL WEB PORTAL',
    tagline: 'Password-protected interactive farewell portal & title cards',
    description:
      'A private, password-protected interactive farewell web portal delivering personalized digital title cards and commemorative moments for approximately 70–85 Class 12 seniors.',
    status: 'Archived Event Release',
    isMaintained: false,
    stack: ['Web Frontend', 'Interactive Cards', 'Access Gating'],
    features: [
      'Password-protected cohort access',
      'Personalized digital title cards for ~70–85 Class 12 seniors',
      'Interactive commemorative presentation',
    ],
    accentColor: '#FFB800',
    posterPath: '/projects/farewell-portal.png',
    previewKind: 'farewell',
  },
  {
    id: 'mp-web-studios-archive',
    indexLabel: '08',
    title: 'MP WEB STUDIOS & PROJECT ARCHIVE',
    tagline: '3 SaaS applications & 15 e-commerce/showcase websites',
    description:
      'The broader engineering and agency archive spanning MP Web Studios client builds, 3 SaaS applications, and 15 e-commerce and commercial showcase websites — including Satakshi Ayurveda and Satakshi Jewellery brand assets.',
    status: 'Agency & GitHub Archive',
    isMaintained: true,
    stack: ['Next.js', 'React', 'Node.js', 'Supabase', 'Vercel'],
    features: [
      '3 SaaS applications engineered end-to-end',
      '15 e-commerce and commercial showcase websites',
      'Includes Satakshi Ayurveda & Satakshi Jewellery assets',
      'Public repositories and experiments on GitHub',
    ],
    highlights: ['Satakshi Ayurveda', 'Satakshi Jewellery', 'MP Web Studios'],
    githubUrl: 'https://github.com/aryan1coder',
    accentColor: '#FF3B00',
    posterPath: '/projects/mp-web-studios.png',
    previewKind: 'archive',
  },
];

/**
 * All 17 real milestones & certifications — no fabricated records or links.
 */
export const MILESTONES: Milestone[] = [
  // HACKATHONS (6)
  {
    id: 'avinya-iit-guwahati',
    title: 'IIT Guwahati — Avinya Hackathon',
    subtitle: 'Round 1 Qualified',
    category: 'HACKATHONS',
    dateLabel: '2025 – 2026 Cycle',
    arcIndex: 0,
    locationOrIssuer: 'IIT Guwahati',
    summary:
      'Qualified Round 1 in the Avinya Hackathon hosted by IIT Guwahati.',
    highlights: [
      'Round 1 Qualified',
      'Evaluated on product feasibility, problem framing, and technical architecture.',
    ],
  },
  {
    id: 'tech-zephyr-iit-bbs',
    title: 'IIT Bhubaneswar — Tech Zephyr 4.0',
    subtitle: 'Solo Participant · Round 2 Offline Qualifier',
    category: 'HACKATHONS',
    dateLabel: '2025 – 2026 Cycle',
    arcIndex: 0,
    locationOrIssuer: 'IIT Bhubaneswar',
    summary:
      'Competed as a solo participant and qualified for Round 2, the offline Agentic AI round.',
    highlights: [
      'Solo participant competing independently end-to-end',
      'Qualified for Round 2 — offline Agentic AI round',
    ],
  },
  {
    id: 'defcon-nit-warangal',
    title: "DEFCON 2.0 — Technozion '26",
    subtitle: 'NIT Warangal · Verified Participation',
    category: 'HACKATHONS',
    dateLabel: 'October 2026',
    arcIndex: 4,
    locationOrIssuer: 'NIT Warangal · Technozion ’26',
    summary:
      'Competed in DEFCON 2.0 during Technozion ’26 at NIT Warangal with verified Unstop credentials.',
    highlights: [
      'Official Technozion ’26 competition track at NIT Warangal',
      'Verified digital certificate on Unstop',
    ],
    certificateUrl:
      'https://unstop.com/certificate-preview/475fd09b-7851-4127-b759-c0e691a514a3',
    certificateLabel: 'Verify Unstop Certificate',
  },
  {
    id: 'gambitor-iit-roorkee',
    title: 'GambitoR 5.0 — IIT Roorkee',
    subtitle: 'Inception Exam Qualified / Completed',
    category: 'HACKATHONS',
    dateLabel: 'October 2026',
    arcIndex: 4,
    locationOrIssuer: 'IIT Roorkee',
    summary:
      'Qualified and completed the online inception exam for GambitoR 5.0 by IIT Roorkee.',
    highlights: [
      'October 2026',
      'Qualified / completed online inception exam',
    ],
  },
  {
    id: 'promptwars-bhopal',
    title: 'PromptWars Bhopal — Google for Developers × Hack2skill',
    subtitle: 'Offline AI Hackathon at RICR Bhopal',
    category: 'HACKATHONS',
    dateLabel: '14 November 2026',
    arcIndex: 5,
    locationOrIssuer: 'RICR Bhopal · Google for Developers × Hack2skill',
    summary:
      'Participated in the offline AI hackathon at RICR Bhopal organized by Google for Developers and Hack2skill.',
    highlights: [
      '14 November 2026 · Offline AI hackathon in Bhopal',
      'Verification ID: 2026H2S11PWBPL-P00041',
    ],
    verificationId: '2026H2S11PWBPL-P00041',
    certificateUrl:
      'https://certificate.hack2skill.com/verify/2026H2S11PWBPL-P00041',
    certificateLabel: 'Verify Hack2skill Certificate',
  },
  {
    id: 'vibex-codes-26',
    title: "VibeX Codes '26 — Unstop",
    subtitle: 'Competition Participation & Submission',
    category: 'HACKATHONS',
    dateLabel: 'November 2026',
    arcIndex: 5,
    locationOrIssuer: 'Unstop',
    summary:
      "Participated and submitted a build in VibeX Codes '26 hosted on Unstop.",
    highlights: [
      'November 2026',
      'Completed competition participation and project submission',
    ],
  },

  // LEADERSHIP (4)
  {
    id: 'mlsa-community',
    title: 'Microsoft Learn Student Ambassadors',
    subtitle: 'Student Ambassador & Technical Community',
    category: 'LEADERSHIP',
    dateLabel: '2025 – 2026',
    arcIndex: 0,
    locationOrIssuer: 'Microsoft Learn Student Ambassadors',
    summary:
      'Engaged in peer technical enablement, developer community learning, and cloud/AI skill growth.',
    highlights: [
      'Microsoft Learn Student Ambassadors ecosystem participation',
      'Peer engineering & builder community engagement',
    ],
  },
  {
    id: 'techfest-iit-bombay',
    title: 'Techfest, IIT Bombay',
    subtitle: 'Official College Ambassador',
    category: 'LEADERSHIP',
    dateLabel: 'September 2026',
    arcIndex: 3,
    locationOrIssuer: 'IIT Bombay',
    summary:
      'Served as Official College Ambassador for Techfest, IIT Bombay, representing campus outreach and technical initiatives.',
    highlights: [
      'Official College Ambassador',
      'Ambassador ID: CA-110518184067',
    ],
    verificationId: 'CA-110518184067',
  },
  {
    id: 'google-cloud-arcade',
    title: 'Google Cloud Arcade',
    subtitle: 'Cloud Arcade Contributor',
    category: 'LEADERSHIP',
    dateLabel: 'September – November 2026',
    arcIndex: 3,
    locationOrIssuer: 'Google Cloud',
    summary:
      'Active Google Cloud Arcade contributor completing hands-on cloud labs and infrastructure challenges.',
    highlights: [
      'Google Cloud Arcade contributor',
      'Hands-on cloud architecture and AI lab execution',
    ],
  },
  {
    id: 'gdg-devfest-bhopal-2026',
    title: 'GDG DevFest Bhopal 2026',
    subtitle: 'Google Cloud ADK & Vertex AI Workshop Labs',
    category: 'LEADERSHIP',
    dateLabel: '22 November 2026',
    arcIndex: 5,
    locationOrIssuer: 'Minto Hall, Bhopal · GDG Bhopal',
    summary:
      'Attended GDG DevFest Bhopal 2026 at Minto Hall and completed hands-on Google Cloud ADK and Vertex AI workshop labs.',
    highlights: [
      '22 November 2026 · Minto Hall, Bhopal',
      'Completed Google Cloud Agent Development Kit (ADK) and Vertex AI workshop labs',
    ],
  },

  // STARTUPS (2)
  {
    id: 'satakshi-ayurveda',
    title: 'Founder — Satakshi Ayurveda',
    subtitle: 'Product Branding, E-Commerce & Digital Marketing',
    category: 'STARTUPS',
    dateLabel: '2025 – 2026',
    arcIndex: 0,
    locationOrIssuer: 'Satakshi Ayurveda',
    summary:
      'Founded Satakshi Ayurveda, leading brand identity, online commerce presence, and digital marketing execution.',
    highlights: [
      'Product branding & packaging visual direction',
      'E-commerce storefront and digital marketing funnels',
    ],
  },
  {
    id: 'mp-web-studios',
    title: 'Co-Founder — MP Web Studios',
    subtitle: 'Custom Web Development Agency',
    category: 'STARTUPS',
    dateLabel: 'June 2026',
    arcIndex: 2,
    locationOrIssuer: 'Bhopal & Indore, India',
    summary:
      'Co-founded MP Web Studios in June 2026 with an Indore partner to engineer custom commercial websites, SaaS MVPs, and digital showcases.',
    highlights: [
      'Launched June 2026 with Indore co-founder',
      'Custom web development agency delivering production client sites and SaaS MVPs',
    ],
  },

  // CERTIFICATIONS (5)
  {
    id: 'deloitte-forage-feb26',
    title: 'Deloitte Australia Data Analytics Job Simulation',
    subtitle: 'Forage Industry Simulation',
    category: 'CERTS',
    dateLabel: 'February 2026',
    arcIndex: 1,
    locationOrIssuer: 'Deloitte Australia × Forage',
    summary:
      'Completed practical data analysis and forensic business insights tasks in the Deloitte Australia simulation on Forage.',
    highlights: [
      'February 2026',
      'Data modeling, analytical problem solving, and structured insights reporting',
    ],
  },
  {
    id: 'google-skillshop-ads-feb26',
    title: 'Google Skillshop AI-Powered Performance Ads',
    subtitle: 'Digital Growth & AI Optimization',
    category: 'CERTS',
    dateLabel: 'February 2026',
    arcIndex: 1,
    locationOrIssuer: 'Google Skillshop',
    summary:
      'Certified in Google Skillshop AI-Powered Performance Ads strategy and campaign automation.',
    highlights: [
      'February 2026',
      'Applied to e-commerce growth and digital marketing campaigns',
    ],
  },
  {
    id: 'google-cloud-genai-agents-feb26',
    title: 'Google Cloud Gen AI Agents: Transform Your Organization',
    subtitle: 'Generative AI Agent Architecture',
    category: 'CERTS',
    dateLabel: 'February 2026',
    arcIndex: 1,
    locationOrIssuer: 'Google Cloud',
    summary:
      'Completed Google Cloud training on designing and deploying Generative AI agents for real organizational workflows.',
    highlights: [
      'February 2026',
      'Agent architecture, grounding, and workflow integration',
    ],
  },
  {
    id: 'infosys-python-concurrent-feb26',
    title: 'Infosys Springboard Python Concurrent Programming',
    subtitle: 'Concurrency, Threading & Async Python',
    category: 'CERTS',
    dateLabel: 'February 2026',
    arcIndex: 1,
    locationOrIssuer: 'Infosys Springboard',
    summary:
      'Completed Infosys Springboard certification focused on concurrent programming concepts in Python.',
    highlights: [
      'February 2026',
      'Multithreading, multiprocessing, and concurrent execution patterns',
    ],
  },
  {
    id: 'google-cloud-five-badges',
    title: 'Five Google Cloud Skill Badges',
    subtitle: 'Cloud Infrastructure & Generative AI Labs',
    category: 'CERTS',
    dateLabel: 'October – November 2026',
    arcIndex: 4,
    locationOrIssuer: 'Google Cloud Skills Boost',
    summary:
      'Earned five verified Google Cloud Skill Badges across October and November 2026 through hands-on lab assessments.',
    highlights: [
      'October–November 2026',
      'Five verified hands-on Google Cloud Skill Badges',
    ],
  },
];

/**
 * Verified certificates derived from MILESTONES.
 */
export const CERTIFICATES: Certificate[] = MILESTONES.filter(
  (m): m is Milestone & { certificateUrl: string } => Boolean(m.certificateUrl)
).map((m) => ({
  id: m.id,
  label: m.certificateLabel ?? m.title,
  url: m.certificateUrl,
  verificationId: m.verificationId,
  issuer: m.locationOrIssuer,
}));

/**
 * All 19 real technologies preserved with SVG paths and metadata.
 */
export const TECHNOLOGIES: Technology[] = [
  // AI / CREATIVE (10)
  {
    id: 'claude',
    name: 'Claude',
    category: 'AI / CREATIVE',
    logoPath: '/logos/claude.svg',
    brandColor: '#D97757',
    glowColor: '#FF8A00',
    description:
      'Frontier reasoning and engineering partner used for system architecture, refactoring, and structured AI workflows.',
    technicalContext:
      'Applied across multi-step reasoning tasks, code synthesis, and prompt architecture design.',
    verifiedProjects: ['AI Engineering Workflows', 'The Creative Universe'],
    orbitLayer: 0,
    orbitAngle: angleAt(0, 6, 0.25),
  },
  {
    id: 'openai',
    name: 'OpenAI',
    category: 'AI / CREATIVE',
    logoPath: '/logos/openai.svg',
    brandColor: '#FFFFFF',
    glowColor: '#FF8A00',
    needsLightTreatment: true,
    description:
      'Foundational LLM APIs and structured JSON outputs for intelligent developer and product interfaces.',
    technicalContext:
      'Used in exploring agentic patterns, tool-calling flows, and rapid AI product prototyping.',
    verifiedProjects: ['Agentic AI Prototypes', 'Hackathon Builds'],
    orbitLayer: 1,
    orbitAngle: angleAt(0, 7, 0.1),
  },
  {
    id: 'gemini',
    name: 'Gemini',
    category: 'AI / CREATIVE',
    logoPath: '/logos/gemini.svg',
    brandColor: '#38BDF8',
    glowColor: '#FFB800',
    description:
      'Multimodal Google AI models powering real-world civic briefings, statistical summarization, and Google Cloud ADK agents.',
    technicalContext:
      'Integrated via Gemini API for structured civic air-quality briefings and Vertex AI / ADK workshop implementations.',
    verifiedProjects: [
      'Civic Air Quality Briefing Studio',
      'PromptWars Bhopal',
      'GDG DevFest Bhopal 2026 Labs',
    ],
    orbitLayer: 0,
    orbitAngle: angleAt(1, 6, 0.25),
  },
  {
    id: 'midjourney',
    name: 'Midjourney',
    category: 'AI / CREATIVE',
    logoPath: '/logos/midjourney.svg',
    brandColor: '#FFB800',
    glowColor: '#FF3B00',
    needsLightTreatment: true,
    description:
      'Generative visual exploration tool for moodboarding lighting direction, material studies, and editorial art concepts.',
    technicalContext:
      'Utilized for visual art direction, dark luxury color grading references, and brand concept exploration.',
    verifiedProjects: ['Brand Visual Exploration', 'Satakshi Ayurveda Creative'],
    orbitLayer: 2,
    orbitAngle: angleAt(0, 6, 0.45),
  },
  {
    id: 'cursor',
    name: 'Cursor',
    category: 'AI / CREATIVE',
    logoPath: '/logos/cursor.svg',
    brandColor: '#EDECEC',
    glowColor: '#FF3B00',
    description:
      'AI-native code editor accelerating full-stack velocity from rapid hackathon builds to production web systems.',
    technicalContext:
      'Core daily IDE environment for high-speed TypeScript, Next.js, and iterative full-stack shipping.',
    verifiedProjects: ['MP Web Studios Builds', 'Full-Stack Rapid Delivery'],
    orbitLayer: 1,
    orbitAngle: angleAt(1, 7, 0.1),
  },
  {
    id: 'google-antigravity',
    name: 'Google Antigravity',
    category: 'AI / CREATIVE',
    logoPath: '/logos/google-antigravity.svg',
    brandColor: '#38BDF8',
    glowColor: '#FF8A00',
    description:
      'Agentic AI engineering environment for autonomous architecture, multi-step verification, and creative web systems.',
    technicalContext:
      'Central agentic studio environment used for planning, orchestrating, and testing complex engineering deliverables.',
    verifiedProjects: ['The Creative Universe', 'Agentic AI Workflows'],
    orbitLayer: 0,
    orbitAngle: angleAt(2, 6, 0.25),
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'AI / CREATIVE',
    logoPath: '/logos/figma.svg',
    brandColor: '#F24E1E',
    glowColor: '#FF8A00',
    description:
      'Interface design, layout grids, typographic hierarchy, and component specification before production code.',
    technicalContext:
      'Used to structure responsive client sites, agency design tokens, and e-commerce storefront systems.',
    verifiedProjects: [
      'MP Web Studios & Project Archive',
      'Shiv Sweets Bhopal',
      'Hotel Vrindavan Palace, Biaora',
    ],
    orbitLayer: 2,
    orbitAngle: angleAt(1, 6, 0.45),
  },
  {
    id: 'framer',
    name: 'Framer',
    category: 'AI / CREATIVE',
    logoPath: '/logos/framer.svg',
    brandColor: '#FFFFFF',
    glowColor: '#FF3B00',
    needsLightTreatment: true,
    description:
      'Motion-driven web prototyping and expressive interactive micro-animation language across React interfaces.',
    technicalContext:
      'Framer Motion powers HUD state transitions, layout indicators, and accessible modal choreography.',
    verifiedProjects: ['The Creative Universe', 'Interactive Web Experiences'],
    orbitLayer: 1,
    orbitAngle: angleAt(2, 7, 0.1),
  },
  {
    id: 'spline',
    name: 'Spline',
    category: 'AI / CREATIVE',
    logoPath: '/logos/spline.svg',
    brandColor: '#FFB800',
    glowColor: '#FFB800',
    needsLightTreatment: true,
    description:
      'Spatial 3D composition and material exploration for interactive web scenes and dimensional storytelling.',
    technicalContext:
      'Informs lighting, beveled glass proportions, and real-time web 3D spatial aesthetics.',
    verifiedProjects: ['3D Spatial Concepts', 'The Creative Universe'],
    orbitLayer: 2,
    orbitAngle: angleAt(2, 6, 0.45),
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'AI / CREATIVE',
    logoPath: '/logos/notion.svg',
    brandColor: '#FFFFFF',
    glowColor: '#FFB800',
    description:
      'Central operating system for product roadmaps, hackathon specs, agency client briefs, and knowledge bases.',
    technicalContext:
      'Manages sprint scopes, technical documentation, and agency delivery pipelines for MP Web Studios.',
    verifiedProjects: ['MP Web Studios Operations', 'Hackathon Planning'],
    orbitLayer: 2,
    orbitAngle: angleAt(3, 6, 0.45),
  },

  // DEVELOPMENT (7)
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'DEVELOPMENT',
    logoPath: '/logos/nextjs.svg',
    brandColor: '#FFFFFF',
    glowColor: '#FF3B00',
    description:
      'Primary full-stack React framework with App Router, Server Components, and high-performance production delivery.',
    technicalContext:
      'Backbone of civic AI tools, full-stack booking MVPs, commercial client websites, and this 3D portfolio.',
    verifiedProjects: [
      'Civic Air Quality Briefing Studio',
      'Smart Mandi',
      'Habit Tracker',
      'The Creative Universe',
    ],
    orbitLayer: 0,
    orbitAngle: angleAt(3, 6, 0.25),
  },
  {
    id: 'react',
    name: 'React',
    category: 'DEVELOPMENT',
    logoPath: '/logos/react.svg',
    brandColor: '#38BDF8',
    glowColor: '#38BDF8',
    description:
      'Declarative UI architecture powering both 2D interactive HUDs and real-time 3D scene graphs via React Three Fiber.',
    technicalContext:
      'Built with strict hooks discipline, memoized scene actors, and clean Server/Client component boundaries.',
    verifiedProjects: [
      'Civic Air Quality Briefing Studio',
      'Smart Mandi',
      'Habit Tracker',
      'The Creative Universe',
    ],
    orbitLayer: 1,
    orbitAngle: angleAt(3, 7, 0.1),
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'DEVELOPMENT',
    logoPath: '/logos/typescript.svg',
    brandColor: '#3178C6',
    glowColor: '#38BDF8',
    description:
      'Strict static typing ensuring reliable schemas across data pipelines, APIs, UI state, and Three.js uniforms.',
    technicalContext:
      'Enforced in strict mode across component props, validation schemas, and 3D scene configuration.',
    verifiedProjects: [
      'Civic Air Quality Briefing Studio',
      'Smart Mandi',
      'The Creative Universe',
    ],
    orbitLayer: 0,
    orbitAngle: angleAt(4, 6, 0.25),
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'DEVELOPMENT',
    logoPath: '/logos/tailwind.svg',
    brandColor: '#38BDF8',
    glowColor: '#38BDF8',
    description:
      'Utility-first styling system for rapid, token-consistent responsive layouts and precision HUD interfaces.',
    technicalContext:
      'Drives responsive typography scales, obsidian surfaces, hairline borders, and mobile-first layouts.',
    verifiedProjects: [
      'Civic Air Quality Briefing Studio',
      'Smart Mandi',
      'Shiv Sweets Bhopal',
      'Hotel Vrindavan Palace, Biaora',
    ],
    orbitLayer: 1,
    orbitAngle: angleAt(4, 7, 0.1),
  },
  {
    id: 'threejs',
    name: 'Three.js',
    category: 'DEVELOPMENT',
    logoPath: '/logos/threejs.svg',
    brandColor: '#FF8A00',
    glowColor: '#FF3B00',
    needsLightTreatment: true,
    description:
      'Real-time WebGL graphics engine powering custom GLSL shaders, reflective stages, orbital rigs, and camera choreography.',
    technicalContext:
      'Implemented through React Three Fiber & Drei with adaptive DPR, instanced particles, and explicit GPU cleanup.',
    verifiedProjects: ['The Creative Universe'],
    orbitLayer: 0,
    orbitAngle: angleAt(5, 6, 0.25),
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'DEVELOPMENT',
    logoPath: '/logos/nodejs.svg',
    brandColor: '#539E43',
    glowColor: '#FF8A00',
    description:
      'Server-side JavaScript runtime handling API routes, backend integrations, build tooling, and full-stack logic.',
    technicalContext:
      'Powers Next.js server handlers, form validation endpoints, and agency full-stack project architectures.',
    verifiedProjects: ['Smart Mandi', 'MP Web Studios & Project Archive'],
    orbitLayer: 2,
    orbitAngle: angleAt(4, 6, 0.45),
  },
  {
    id: 'python',
    name: 'Python',
    category: 'DEVELOPMENT',
    logoPath: '/logos/python.svg',
    brandColor: '#FFB800',
    glowColor: '#FFB800',
    description:
      'Data processing, statistical workflows, concurrent programming, and AI agent experimentation.',
    technicalContext:
      'Backed by Infosys Springboard Python Concurrent Programming training and AI/data tooling.',
    verifiedProjects: [
      'Infosys Springboard Python Concurrent Programming',
      'AI & Data Scripting',
    ],
    orbitLayer: 1,
    orbitAngle: angleAt(5, 7, 0.1),
  },

  // INFRASTRUCTURE (2)
  {
    id: 'supabase',
    name: 'Supabase',
    category: 'INFRASTRUCTURE',
    logoPath: '/logos/supabase.svg',
    brandColor: '#3ECF8E',
    glowColor: '#3ECF8E',
    description:
      'Postgres database, authentication, and real-time backend infrastructure for rapid full-stack shipping.',
    technicalContext:
      'Powers relational slot-booking workflows, structured persistence, and auth in production MVPs.',
    verifiedProjects: ['Smart Mandi'],
    orbitLayer: 1,
    orbitAngle: angleAt(6, 7, 0.1),
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'INFRASTRUCTURE',
    logoPath: '/logos/vercel.svg',
    brandColor: '#FFFFFF',
    glowColor: '#FF3B00',
    description:
      'Edge-first deployment platform delivering instant previews and production hosting for web applications.',
    technicalContext:
      'Hosts live civic AI apps, full-stack MVPs, and commercial client deployments.',
    verifiedProjects: [
      'Civic Air Quality Briefing Studio',
      'Smart Mandi',
      'Shiv Sweets Bhopal',
      'Hotel Vrindavan Palace, Biaora',
    ],
    orbitLayer: 2,
    orbitAngle: angleAt(5, 6, 0.45),
  },
];

export const CONTACT_INFO = {
  phoneRaw: '+919752259961',
  phoneDisplay: '+91 9752259961',
  telHref: 'tel:+919752259961',
  whatsappHref: 'https://wa.me/919752259961',
  email: 'saxenaarya305@gmail.com',
  mailtoHref: 'mailto:saxenaarya305@gmail.com',
  githubUrl: 'https://github.com/aryan1coder',
  githubHandle: 'github.com/aryan1coder',
  linkedinUrl: 'https://www.linkedin.com/in/aryansaxena1009',
  linkedinHandle: 'linkedin.com/in/aryansaxena1009',
  location: 'Bhopal, Madhya Pradesh, India',
} as const;

export const CONTACT_ITEMS: ContactItem[] = [
  {
    id: 'github',
    label: 'GITHUB',
    value: 'aryan1coder',
    displayValue: CONTACT_INFO.githubHandle,
    href: CONTACT_INFO.githubUrl,
    external: true,
    logoPath: '/logos/github.svg',
    accentColor: '#FF3B00',
  },
  {
    id: 'linkedin',
    label: 'LINKEDIN',
    value: 'aryansaxena1009',
    displayValue: CONTACT_INFO.linkedinHandle,
    href: CONTACT_INFO.linkedinUrl,
    external: true,
    logoPath: '/logos/linkedin.svg',
    accentColor: '#38BDF8',
  },
  {
    id: 'whatsapp',
    label: 'WHATSAPP',
    value: '919752259961',
    displayValue: CONTACT_INFO.phoneDisplay,
    href: CONTACT_INFO.whatsappHref,
    copyValue: CONTACT_INFO.phoneDisplay,
    external: true,
    accentColor: '#FF8A00',
  },
  {
    id: 'email',
    label: 'GMAIL',
    value: CONTACT_INFO.email,
    displayValue: CONTACT_INFO.email,
    href: CONTACT_INFO.mailtoHref,
    copyValue: CONTACT_INFO.email,
    accentColor: '#FF3B00',
  },
  {
    id: 'phone',
    label: 'CALL',
    value: CONTACT_INFO.phoneRaw,
    displayValue: CONTACT_INFO.phoneDisplay,
    href: CONTACT_INFO.telHref,
    copyValue: CONTACT_INFO.phoneDisplay,
    accentColor: '#FFB800',
  },
];
