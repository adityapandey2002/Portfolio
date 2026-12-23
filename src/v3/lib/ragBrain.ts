import { PORTFOLIO_SYSTEMS } from '@/lib/data/systems';
import { toV3CitationHref } from '@/v3/lib/routes';

export interface RagSource {
  title: string;
  href: string;
  tag: string;
  external?: boolean;
}

export interface RagStreamMeta {
  sources?: RagSource[];
  followUps?: string[];
  gateway?: 'groq' | 'local-rag';
}

export interface RagStreamEvent {
  text?: string;
  error?: string;
  meta?: RagStreamMeta;
  done?: boolean;
}

export interface RagTopicGroup {
  id: 'health-field' | 'clinical-ai' | 'full-stack' | 'data-ml' | 'profile';
  label: string;
  shortLabel: string;
  description: string;
  defaultScope?: string;
  prompts: Array<{
    tag: string;
    prompt: string;
    projectSlug?: string;
  }>;
}

export const RAG_CORE_RECORD_COUNT = 5;
export const RAG_TOTAL_DOCS = PORTFOLIO_SYSTEMS.length + RAG_CORE_RECORD_COUNT;

export const RAG_SCOPE_OPTIONS = PORTFOLIO_SYSTEMS.map((sys) => ({
  slug: sys.slug,
  title: sys.title,
  categoryLabel: sys.categoryLabel,
}));

export const RAG_TOPIC_GROUPS: readonly RagTopicGroup[] = [
  {
    id: 'health-field',
    label: 'Health & Field',
    shortLabel: 'Field',
    description: 'Gandhi Fellowship impact across 25 Bihar blocks (Araria & Muzaffarpur), ASHAs, and NQAS audits.',
    prompts: [
      {
        tag: 'Field Impact',
        prompt: 'Summarize Aditya’s Gandhi Fellowship impact across Araria and Muzaffarpur',
      },
      {
        tag: 'Clinical Training',
        prompt: 'What did the 185-hour Clinical Skills Refresher cover for nurses and doctors?',
      },
      {
        tag: 'ODK to MIS',
        prompt: 'How does Aditya turn ODK field surveys into district review decisions?',
      },
    ],
  },
  {
    id: 'clinical-ai',
    label: 'Clinical AI',
    shortLabel: 'AI',
    description: 'Offline-first maternal care PWA, ambient voice scribe, and encrypted survey cleaning.',
    prompts: [
      {
        tag: 'Voice AI',
        prompt: 'How does the Ambient Clinical AI Scribe minimize LLM cost?',
        projectSlug: 'ambient-clinical-scribe',
      },
      {
        tag: 'Offline PWA',
        prompt: 'How does Matru Suraksha work offline for high-risk pregnancy tracking?',
        projectSlug: 'matru-suraksha',
      },
      {
        tag: 'Zero Egress',
        prompt: 'How does the offline VHSND survey pipeline guarantee zero data egress?',
        projectSlug: 'vhsnd-pipeline',
      },
    ],
  },
  {
    id: 'full-stack',
    label: 'Full-Stack',
    shortLabel: 'Apps',
    description: 'Live commerce, District Hospital Araria portal, and production API security.',
    prompts: [
      {
        tag: 'Commerce',
        prompt: 'Walk me through BiharKaSwaad’s architecture and Razorpay security',
        projectSlug: 'biharkaswaad',
      },
      {
        tag: 'Hospital API',
        prompt: 'Tell me about District Hospital Araria’s dual-ORM backend and 86 tests',
        projectSlug: 'araria-hospital',
      },
      {
        tag: 'Web Platform',
        prompt: 'What is the tech stack and architecture behind Consultancy Wala?',
        projectSlug: 'consultancywala',
      },
    ],
  },
  {
    id: 'data-ml',
    label: 'Data & ML',
    shortLabel: 'Data',
    description: '252k+ macro indicators, SpaceX Falcon 9 ML capstone, and automated QA suites.',
    prompts: [
      {
        tag: 'Optimization',
        prompt: 'How did India in the World Dashboard reduce DB trips by 97%?',
        projectSlug: 'india-dashboard',
      },
      {
        tag: 'ML Capstone',
        prompt: 'Summarize Aditya’s SpaceX Falcon 9 IBM Data Science capstone',
      },
      {
        tag: 'QA Rigor',
        prompt: 'Which projects showcase Aditya’s automated testing and security rigor?',
      },
    ],
  },
  {
    id: 'profile',
    label: 'Bio & Hiring',
    shortLabel: 'Bio',
    description: 'Background, Pondicherry MCA, certifications, role fit, and direct contact details.',
    prompts: [
      {
        tag: 'All Systems',
        prompt: 'Compare Aditya’s top projects for a software or data engineering recruiter',
      },
      {
        tag: 'Education',
        prompt: 'Where did Aditya do his MCA and technical certifications?',
      },
      {
        tag: 'Contact',
        prompt: 'How can I contact Aditya Pandey for an interview or collaboration?',
      },
    ],
  },
] as const;

export const RAG_BRAIN_DOMAINS = [
  {
    id: 'health-ai',
    label: 'Health & Clinical AI',
    count: PORTFOLIO_SYSTEMS.filter((s) => s.category === 'health-ai').length,
    items: PORTFOLIO_SYSTEMS.filter((s) => s.category === 'health-ai').map((s) => ({
      slug: s.slug,
      title: s.title,
    })),
  },
  {
    id: 'commerce',
    label: 'Commerce',
    count: PORTFOLIO_SYSTEMS.filter((s) => s.category === 'commerce').length,
    items: PORTFOLIO_SYSTEMS.filter((s) => s.category === 'commerce').map((s) => ({
      slug: s.slug,
      title: s.title,
    })),
  },
  {
    id: 'data-ml',
    label: 'Data & ML',
    count: PORTFOLIO_SYSTEMS.filter((s) => s.category === 'data-ml').length,
    items: PORTFOLIO_SYSTEMS.filter((s) => s.category === 'data-ml').map((s) => ({
      slug: s.slug,
      title: s.title,
    })),
  },
  {
    id: 'specialized',
    label: 'Full-Stack & Lab',
    count: PORTFOLIO_SYSTEMS.filter((s) => s.category === 'specialized').length,
    items: PORTFOLIO_SYSTEMS.filter((s) => s.category === 'specialized').map((s) => ({
      slug: s.slug,
      title: s.title,
    })),
  },
] as const;

/**
 * Resolves a citation link from `/api/ask` into either a safe external URL
 * (e.g., GitHub repository) or a V3-scoped internal route.
 */
export function resolveRagCitation(source: RagSource): {
  href: string;
  isExternal: boolean;
} {
  const isExternal = Boolean(source.external) || /^https?:\/\//i.test(source.href);
  return {
    href: isExternal ? source.href : toV3CitationHref(source.href),
    isExternal,
  };
}

/**
 * Parses a single Server-Sent Event frame emitted by `/api/ask`.
 */
export function parseAskSseFrame(frame: string): RagStreamEvent | null {
  const line = frame
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.startsWith('data:'));
  if (!line) return null;

  const payload = line.slice(5).trim();
  if (!payload) return null;
  if (payload === '[DONE]') return { done: true };

  try {
    const parsed = JSON.parse(payload) as RagStreamEvent;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Extracts a project slug when the visitor is currently viewing `/v3/work/[slug]`
 * (or `/work/[slug]`) so the floating AI drawer automatically scopes context.
 */
export function detectProjectSlugFromPath(pathname: string | null | undefined): string {
  if (!pathname) return '';
  const match = pathname.match(/^(?:\/v3)?\/work\/([^/?#]+)/);
  if (!match) return '';
  const slug = decodeURIComponent(match[1]);
  return PORTFOLIO_SYSTEMS.some((s) => s.slug === slug) ? slug : '';
}

export function formatRagGatewayLabel(gateway?: 'groq' | 'local-rag'): string {
  return gateway === 'groq' ? 'LLM + Verified Knowledge' : 'Verified Knowledge Base';
}
