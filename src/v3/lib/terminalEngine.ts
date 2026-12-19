import { experience } from '@/lib/data/experience';
import { profile } from '@/lib/data/profile';
import { v3Href } from './routes';

export type TerminalSegmentTone = 'comment' | 'out' | 'accent' | 'cmd' | 'error' | 'muted';

export interface TerminalSegment {
  text: string;
  tone?: TerminalSegmentTone;
}

export interface TerminalLine {
  id: string;
  input?: string;
  segments?: TerminalSegment[];
}

export type TerminalEffect =
  | { type: 'navigate'; href: string }
  | { type: 'toggle-theme' }
  | { type: 'replay-preloader' }
  | { type: 'clear' };

export interface TerminalEvaluation {
  lines: Array<{ segments: TerminalSegment[] }>;
  effect?: TerminalEffect;
}

const HELP_ENTRIES: ReadonlyArray<[string, string]> = [
  ['help', 'show available commands'],
  ['about', 'profile summary & field focus'],
  ['experience', 'career & internship timeline'],
  ['projects', 'open the 10-system showcase'],
  ['skills', 'core engineering & public health stack'],
  ['health', 'open archival field health ledger'],
  ['ask', 'open grounded RAG AI assistant'],
  ['contact', 'direct email, phone & links'],
  ['hire', 'jump to contact dispatch form'],
  ['theme', 'switch dark terminal / archival paper'],
  ['replay', 'replay the V1 pipeline opening sequence'],
  ['ls', 'list home page sections'],
  ['clear', 'clear terminal output'],
];

/**
 * Pure, XSS-safe command evaluator for the V3 interactive shell (`aditya@portfolio:~$`).
 * Returns structured plain-text segments rendered strictly via React text nodes
 * (never `dangerouslySetInnerHTML`).
 */
export function evaluateTerminalCommand(rawInput: string): TerminalEvaluation {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { lines: [] };
  }

  const [head, ...rest] = trimmed.split(/\s+/);
  const cmd = head.toLowerCase();

  switch (cmd) {
    case 'help':
      return {
        lines: [
          { segments: [{ text: '# Available commands:', tone: 'comment' }] },
          ...HELP_ENTRIES.map(([name, desc]) => ({
            segments: [
              { text: `  ${name.padEnd(12, ' ')}`, tone: 'cmd' as const },
              { text: desc, tone: 'comment' as const },
            ],
          })),
        ],
      };

    case 'about':
      return {
        lines: [
          {
            segments: [
              {
                text: `${profile.name} · Gandhi Fellow (Piramal Foundation) · Full-Stack Developer · Public Health Data Engineer · Bihar, India.`,
                tone: 'out',
              },
            ],
          },
          {
            segments: [
              { text: 'Edge: ', tone: 'accent' },
              {
                text: 'Has worked directly with 700+ ASHA workers and 154 sub-centres — builds systems grounded in field reality.',
                tone: 'muted',
              },
            ],
          },
        ],
      };

    case 'experience':
      return {
        lines: experience.map((item) => ({
          segments: [
            { text: `  ${item.index} · `, tone: 'accent' as const },
            { text: `${item.org} — ${item.role} `, tone: 'out' as const },
            { text: `(${item.period})`, tone: 'comment' as const },
          ],
        })),
      };

    case 'skills':
      return {
        lines: [
          {
            segments: [
              { text: 'Full-Stack: ', tone: 'accent' },
              { text: 'TypeScript · Next.js · React · Node.js · Express · NestJS · PostgreSQL · MySQL · IndexedDB', tone: 'out' },
            ],
          },
          {
            segments: [
              { text: 'Data & AI:  ', tone: 'accent' },
              { text: 'Python · Pandas · SQL · ODK Collect/Central · RAG · Whisper · Playwright · Vitest', tone: 'out' },
            ],
          },
        ],
      };

    case 'projects':
    case 'work':
      return {
        lines: [{ segments: [{ text: 'Opening 10-system showcase (/v3/work)…', tone: 'comment' }] }],
        effect: { type: 'navigate', href: v3Href('/work') },
      };

    case 'health':
      return {
        lines: [{ segments: [{ text: 'Switching to archival field health ledger (/v3/health)…', tone: 'comment' }] }],
        effect: { type: 'navigate', href: v3Href('/health') },
      };

    case 'ask':
    case 'ai':
      return {
        lines: [{ segments: [{ text: 'Opening grounded RAG assistant (/v3/ask)…', tone: 'comment' }] }],
        effect: { type: 'navigate', href: v3Href('/ask') },
      };

    case 'contact':
      return {
        lines: [
          {
            segments: [
              { text: `Email:    ${profile.emails.personal}`, tone: 'out' },
            ],
          },
          {
            segments: [
              { text: `Phone:    ${profile.phone}`, tone: 'out' },
            ],
          },
          {
            segments: [
              { text: `GitHub:   ${profile.github}`, tone: 'comment' },
            ],
          },
        ],
      };

    case 'hire':
      return {
        lines: [{ segments: [{ text: 'Jumping to contact dispatch form…', tone: 'accent' }] }],
        effect: { type: 'navigate', href: v3Href('/#dispatch') },
      };

    case 'theme':
      return {
        lines: [{ segments: [{ text: 'Toggling Dark Terminal / Warm Archival Paper theme…', tone: 'accent' }] }],
        effect: { type: 'toggle-theme' },
      };

    case 'replay':
      return {
        lines: [{ segments: [{ text: 'Replaying V1 data-pipeline opening sequence…', tone: 'accent' }] }],
        effect: { type: 'replay-preloader' },
      };

    case 'ls':
      return {
        lines: [
          {
            segments: [
              {
                text: 'hero/  about/  experience/  systems/  education/  pipeline/  console/  dispatch/',
                tone: 'cmd',
              },
            ],
          },
        ],
      };

    case 'whoami':
      return {
        lines: [{ segments: [{ text: 'visitor@aditya-portfolio · welcome to V3.', tone: 'out' }] }],
      };

    case 'coffee':
      return {
        lines: [{ segments: [{ text: 'Brewing masala chai for field audits… ready.', tone: 'accent' }] }],
      };

    case 'date':
      return {
        lines: [{ segments: [{ text: new Date().toUTCString(), tone: 'muted' }] }],
      };

    case 'sudo':
      return {
        lines: [{ segments: [{ text: 'Permission denied: field data integrity is read-only.', tone: 'error' }] }],
      };

    case 'echo':
      return {
        lines: [{ segments: [{ text: rest.join(' ') || '', tone: 'out' }] }],
      };

    case 'clear':
      return {
        lines: [],
        effect: { type: 'clear' },
      };

    default:
      return {
        lines: [
          {
            segments: [
              { text: `command not found: ${cmd} `, tone: 'error' },
              { text: '(type "help" to list commands)', tone: 'comment' },
            ],
          },
        ],
      };
  }
}
