export type ExperienceTrack = 'all' | 'health' | 'engineering';

export interface ExperienceHighlight {
  lead: string;
  detail: string;
}

export interface ExperienceMetric {
  value: string;
  label: string;
}

export interface ExperienceLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface Experience {
  id: string;
  index: string;
  role: string;
  org: string;
  location: string;
  period: string;
  current: boolean;
  featured?: boolean;
  track: Exclude<ExperienceTrack, 'all'>;
  trackLabel: string;
  accentClass: string;
  summary: string;
  highlights: ExperienceHighlight[];
  metrics?: ExperienceMetric[];
  skills: string[];
  links: ExperienceLink[];
}

export const EXPERIENCE_TRACKS: { id: ExperienceTrack; label: string }[] = [
  { id: 'all', label: 'All Roles' },
  { id: 'health', label: 'Public Health' },
  { id: 'engineering', label: 'Engineering' },
];

export const experience: Experience[] = [
  {
    id: 'gandhi-fellowship',
    index: '01',
    role: 'Gandhi Fellow — Health System Strengthening',
    org: 'Piramal Foundation',
    location: 'Muzaffarpur & Araria, Bihar',
    period: 'Jul 2025 – Present',
    current: true,
    featured: true,
    track: 'health',
    trackLabel: 'Public Health & Field Systems',
    accentClass: 'bg-secondary',
    summary:
      'Strengthening maternal-child health across 16 North Bihar blocks while shipping offline data pipelines and clinical tools.',
    highlights: [
      {
        lead: 'Frontline Training',
        detail:
          'Mentored 700+ ASHA workers on M-ASHA and co-delivered a 185-hour Clinical Skills Refresher for 16 nurses & doctors.',
      },
      {
        lead: 'Facility & NQAS Audits',
        detail:
          'Audited 154 Sub-Centres and PHCs, reconciling physical registers against state digital portals.',
      },
      {
        lead: 'Offline Data & Clinical Tools',
        detail:
          'Shipped the 253-column VHSND cleaning pipeline, Matru Suraksha offline PWA, Araria Hospital portal, and Clinical AI Scribe.',
      },
    ],
    metrics: [
      { value: '700+', label: 'ASHAs Trained' },
      { value: '154', label: 'Facilities Audited' },
      { value: '185-hr', label: 'Clinical Refresher' },
      { value: '13,627', label: 'Field KM Logged' },
    ],
    skills: ['ODK & District MIS', 'NQAS Audits', 'Python & Pandas', 'Clinical AI & Offline PWA'],
    links: [
      { label: 'Health Field Ledger', href: '/health' },
      { label: 'Health Tech Builds', href: '/work' },
    ],
  },
  {
    id: 'biharkaswaad',
    index: '02',
    role: 'Full-Stack Developer — Full-Time Internship',
    org: 'BiharKaSwaad',
    location: 'D2C Commerce · India',
    period: 'Jan 2025 – Jul 2025',
    current: false,
    track: 'engineering',
    trackLabel: 'Full-Time Internship · E-Commerce',
    accentClass: 'bg-primary-container dark:bg-[#facc15]',
    summary:
      'Built and shipped a live D2C regional food storefront end-to-end during a 6-month full-time engineering internship.',
    highlights: [
      {
        lead: 'Secure Checkout',
        detail:
          'Razorpay HMAC SHA-256 verification, server-side price checks, and webhook reconciliation.',
      },
      {
        lead: 'Order & QA Ops',
        detail:
          'Admin CMS, Shiprocket dispatch, 11 MySQL indexes, and 29/29 passing Playwright E2E tests.',
      },
      {
        lead: 'Automated Notifications',
        detail:
          'Transactional order confirmation and courier tracking emails across variant inventory.',
      },
    ],
    skills: ['React', 'Node.js', 'MySQL', 'Razorpay', 'Playwright'],
    links: [
      { label: 'Case Study', href: '/work/biharkaswaad' },
      { label: 'Live Site', href: 'https://biharkaswaad.in/', external: true },
    ],
  },
  {
    id: 'prodigy-infotech',
    index: '03',
    role: 'Full-Stack Web Developer Intern',
    org: 'Prodigy InfoTech',
    location: 'Remote · Engineering',
    period: 'Jun – Jul 2025',
    current: false,
    track: 'engineering',
    trackLabel: 'Full-Stack & APIs',
    accentClass: 'bg-tertiary',
    summary:
      'Built MERN full-stack apps and real-time messaging modules in agile sprints.',
    highlights: [
      {
        lead: 'Auth & REST APIs',
        detail:
          'JWT & OAuth login, role-protected CRUD routes, and normalized MongoDB schemas.',
      },
      {
        lead: 'Real-Time Chat',
        detail:
          'WebSocket messaging modules with live state sync and clean reconnect handling.',
      },
      {
        lead: 'Git Delivery',
        detail:
          'Structured pull-request reviews and API verification across multi-app milestones.',
      },
    ],
    skills: ['MongoDB', 'Express', 'React', 'Node.js', 'WebSockets'],
    links: [
      { label: 'GitHub Profile', href: 'https://github.com/adityapandey2002', external: true },
    ],
  },
  {
    id: 'auroville-fablab',
    index: '04',
    role: 'Sustainable-Tech & Hardware Intern',
    org: 'Auroville FabLab & MinVayu',
    location: 'Auroville, Tamil Nadu',
    period: 'Sep – Nov 2024',
    current: false,
    track: 'engineering',
    trackLabel: 'Open Hardware & Lab',
    accentClass: 'bg-on-surface dark:bg-on-surface-variant',
    summary:
      'Prototyped open-source 3D printers, eco-composites, and small wind-turbine CAD.',
    highlights: [
      {
        lead: 'Large-Format 3D Printers',
        detail:
          'Assembled and calibrated open-source printers using sand, rice husk, and lime blends.',
      },
      {
        lead: 'MinVayu Wind CAD',
        detail:
          'Contributed 3D CAD modeling and open-source automation for rural wind-turbine tests.',
      },
      {
        lead: 'Material Prototyping',
        detail:
          'Tested low-carbon structural print mixes for affordable local fabrication.',
      },
    ],
    skills: ['3D Printing', 'CAD & Fabrication', 'Open Hardware', 'Automation'],
    links: [
      { label: 'Hardware Case Study', href: '/work/auroville-minvayu-hardware' },
    ],
  },
];

export function filterExperience(items: Experience[], track: ExperienceTrack): Experience[] {
  if (track === 'all') return items;
  return items.filter((item) => item.track === track);
}
