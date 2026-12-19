'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Send, Sparkles, Terminal as TerminalIcon } from 'lucide-react';
import {
  evaluateTerminalCommand,
  type TerminalLine,
  type TerminalSegmentTone,
} from '@/v3/lib/terminalEngine';
import { parseAnswerBlocks } from '@/lib/askParser';
import { toV3CitationHref, v3Href } from '@/v3/lib/routes';
import { useV3Theme } from '@/v3/components/V3ThemeProvider';
import { useV3Preloader } from '@/v3/components/V3Preloader';

const QUICK_COMMANDS = ['help', 'experience', 'skills', 'about', 'theme', 'replay'] as const;

const STARTER_CARDS = [
  {
    tag: 'Clinical Voice AI',
    prompt: 'How does the Ambient Clinical AI Scribe minimize LLM cost?',
  },
  {
    tag: 'Field Impact',
    prompt: 'Summarize Aditya’s Bihar public health field impact across Araria and Muzaffarpur',
  },
  {
    tag: 'Offline PWA',
    prompt: 'How does Matru Suraksha work offline for high-risk pregnancy tracking?',
  },
  {
    tag: 'Commerce & Data',
    prompt: 'What did Aditya build for BiharKaSwaad and India Dashboard?',
  },
] as const;

function toneColor(tone?: TerminalSegmentTone): string {
  switch (tone) {
    case 'accent':
      return 'var(--v3-accent)';
    case 'cmd':
      return 'var(--v3-primary)';
    case 'error':
      return 'var(--v3-rose)';
    case 'comment':
    case 'muted':
      return 'var(--v3-ink-3)';
    default:
      return 'var(--v3-ink)';
  }
}

export function V3ConsoleSection() {
  const router = useRouter();
  const { toggleTheme } = useV3Theme();
  const { replayPreloader } = useV3Preloader();
  const [mode, setMode] = useState<'ask' | 'shell'>('ask');

  // Terminal state
  const [cmdInput, setCmdInput] = useState('');
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 'init-1',
      segments: [
        { text: 'Welcome to Aditya Pandey shell — type ', tone: 'comment' },
        { text: 'help', tone: 'cmd' },
        { text: ' or click a quick command below.', tone: 'comment' },
      ],
    },
  ]);
  const termScrollRef = useRef<HTMLDivElement>(null);

  // Grounded Ask AI state
  const [aiQuestion, setAiQuestion] = useState('');
  const [askedQuestion, setAskedQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiSources, setAiSources] = useState<Array<{ id: string; title: string; href: string }>>([]);
  const [aiStreaming, setAiStreaming] = useState(false);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const result = evaluateTerminalCommand(trimmed);
    if (result.effect?.type === 'clear') {
      setLines([]);
      setCmdInput('');
      return;
    }

    const baseId = Date.now();
    const nextLines: TerminalLine[] = [
      { id: `in-${baseId}`, input: trimmed },
      ...result.lines.map((l, idx) => ({
        id: `out-${baseId}-${idx}`,
        segments: l.segments,
      })),
    ];

    setLines((prev) => [...prev, ...nextLines]);
    setCmdInput('');

    window.setTimeout(() => {
      if (termScrollRef.current) {
        termScrollRef.current.scrollTop = termScrollRef.current.scrollHeight;
      }
    }, 20);

    if (result.effect) {
      if (result.effect.type === 'navigate') {
        router.push(result.effect.href);
      } else if (result.effect.type === 'toggle-theme') {
        toggleTheme();
      } else if (result.effect.type === 'replay-preloader') {
        replayPreloader();
      }
    }
  };

  const askQuickAi = async (qText: string) => {
    const q = qText.trim();
    if (!q || aiStreaming) return;
    setMode('ask');
    setAskedQuestion(q);
    setAiQuestion('');
    setAiAnswer('');
    setAiSources([]);
    setAiStreaming(true);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });
      if (!res.ok || !res.body) throw new Error('Unable to reach AI endpoint.');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      let acc = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const frames = buf.split('\n\n');
        buf = frames.pop() ?? '';

        for (const frame of frames) {
          const line = frame.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload) as {
              text?: string;
              meta?: { sources?: Array<{ id: string; title: string; href: string }> };
            };
            if (parsed.text) {
              acc += parsed.text;
              setAiAnswer(acc);
            }
            if (parsed.meta?.sources) {
              setAiSources(parsed.meta.sources);
            }
          } catch {
            // ignore partial chunk
          }
        }
      }
    } catch {
      setAiAnswer('Could not stream a response right now. Try the full Ask AI page.');
    } finally {
      setAiStreaming(false);
    }
  };

  return (
    <section id="console" className="v3-section scroll-mt-24">
      <div className="v3-container space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span
              className="v3-mono text-[11px] font-semibold uppercase tracking-[0.18em] block"
              style={{ color: 'var(--v3-primary)' }}
            >
              06 &middot; Ask Anything &amp; Shell
            </span>
            <h2
              className="v3-display v3-section-h2 font-bold tracking-tight"
              style={{ color: 'var(--v3-ink)' }}
            >
              Query the Portfolio Directly
            </h2>
          </div>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Query mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'ask'}
              data-active={mode === 'ask' ? 'true' : 'false'}
              onClick={() => setMode('ask')}
              className="v3-filter-chip"
            >
              <Sparkles className="h-3 w-3" />
              <span>Ask AI</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'shell'}
              data-active={mode === 'shell' ? 'true' : 'false'}
              onClick={() => setMode('shell')}
              className="v3-filter-chip"
            >
              <TerminalIcon className="h-3 w-3" />
              <span>Interactive Shell</span>
            </button>
          </div>
        </div>

        {/* V2-style 4/8 Split: Left Starter Cards / Right Primary Assistant or Shell */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 4 cols */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4">
            <p className="text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
              Every answer is grounded in Aditya&rsquo;s verified resume, 10 system case studies,
              and Bihar fieldwork records — with direct source links.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 flex-1">
              {STARTER_CARDS.map((card) => (
                <button
                  key={card.tag}
                  type="button"
                  onClick={() => askQuickAi(card.prompt)}
                  className="v3-card v3-card-interactive p-3.5 text-left space-y-1 transition-colors hover:border-[var(--v3-primary)]"
                >
                  <div
                    className="v3-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                    style={{ color: 'var(--v3-primary)' }}
                  >
                    {card.tag}
                  </div>
                  <div className="text-xs font-medium leading-snug" style={{ color: 'var(--v3-ink)' }}>
                    {card.prompt}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right 8 cols */}
          <div className="lg:col-span-8 flex flex-col">
            {mode === 'ask' ? (
              <div className="v3-card flex-1 flex flex-col overflow-hidden">
                <div
                  className="flex items-center justify-between px-5 py-3.5"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    borderBottom: '1px solid var(--v3-line)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" style={{ color: 'var(--v3-primary)' }} />
                    <span className="v3-display text-sm font-bold" style={{ color: 'var(--v3-ink)' }}>
                      Portfolio Assistant
                    </span>
                  </div>
                  <Link
                    href={v3Href('/ask')}
                    className="v3-mono inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
                    style={{ color: 'var(--v3-primary)' }}
                  >
                    <span>Open Full Console</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Streaming Answer Area */}
                <div
                  className="flex-1 min-h-[250px] p-5 sm:p-6 space-y-4 overflow-y-auto"
                  style={{ backgroundColor: 'var(--v3-bg)' }}
                >
                  {!askedQuestion && !aiAnswer && !aiStreaming ? (
                    <div className="h-full flex flex-col items-start justify-center space-y-2 py-8">
                      <p className="v3-display text-base font-bold" style={{ color: 'var(--v3-ink)' }}>
                        Pick a starter question or ask anything below.
                      </p>
                      <p className="text-xs sm:text-sm max-w-[54ch]" style={{ color: 'var(--v3-ink-3)' }}>
                        Ask about architectures, Razorpay security, offline IndexedDB syncing, Araria
                        field audits, or role fit for data and engineering teams.
                      </p>
                    </div>
                  ) : (
                    <>
                      {askedQuestion && (
                        <div
                          className="rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold"
                          style={{
                            backgroundColor: 'var(--v3-primary-soft)',
                            color: 'var(--v3-ink)',
                            border: '1px solid var(--v3-line)',
                          }}
                        >
                          {askedQuestion}
                        </div>
                      )}

                      {aiAnswer ? (
                        <div className="space-y-3">
                          {parseAnswerBlocks(aiAnswer).map((b) => (
                            <div key={b.num} className="space-y-1">
                              {b.heading && (
                                <div
                                  className="text-xs sm:text-sm font-bold"
                                  style={{ color: 'var(--v3-primary)' }}
                                >
                                  {b.heading}
                                </div>
                              )}
                              <p
                                className="text-xs sm:text-sm leading-relaxed"
                                style={{ color: 'var(--v3-ink-2)' }}
                              >
                                {b.body}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="v3-mono text-xs" style={{ color: 'var(--v3-ink-3)' }}>
                          Retrieving grounded answer…
                        </span>
                      )}

                      {aiSources.length > 0 && (
                        <div
                          className="flex flex-wrap gap-2 pt-3"
                          style={{ borderTop: '1px solid var(--v3-line)' }}
                        >
                          {aiSources.map((src) => (
                            <Link
                              key={src.id}
                              href={toV3CitationHref(src.href)}
                              className="v3-mono inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10.5px] font-medium hover:underline"
                              style={{
                                backgroundColor: 'var(--v3-bg-2)',
                                color: 'var(--v3-primary)',
                                border: '1px solid var(--v3-line-strong)',
                              }}
                            >
                              <span>{src.title}</span>
                              <ArrowUpRight className="h-3 w-3" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Composer */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    askQuickAi(aiQuestion);
                  }}
                  className="flex items-center gap-2 px-4 py-3"
                  style={{
                    backgroundColor: 'var(--v3-bg-2)',
                    borderTop: '1px solid var(--v3-line)',
                  }}
                >
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    placeholder="Ask about any system, tech stack, or field outcome…"
                    aria-label="Ask AI question"
                    className="min-h-[42px] flex-1 rounded-xl px-3.5 text-xs sm:text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--v3-bg)',
                      color: 'var(--v3-ink)',
                      border: '1px solid var(--v3-line-strong)',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={aiStreaming || !aiQuestion.trim()}
                    aria-label="Send question"
                    className="v3-btn-primary inline-flex h-[42px] items-center justify-center gap-1.5 px-4 text-xs disabled:opacity-45"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Ask</span>
                  </button>
                </form>
              </div>
            ) : (
              <div
                data-testid="v3-terminal"
                className="v3-card flex-1 overflow-hidden flex flex-col"
              >
                <div
                  className="flex items-center justify-between px-4 py-3"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    borderBottom: '1px solid var(--v3-line)',
                  }}
                >
                  <div className="flex items-center gap-2 v3-mono text-xs font-semibold">
                    <TerminalIcon className="h-3.5 w-3.5" style={{ color: 'var(--v3-primary)' }} />
                    <span style={{ color: 'var(--v3-ink)' }}>aditya@portfolio:~$</span>
                  </div>
                  <span className="v3-mono text-[10px]" style={{ color: 'var(--v3-ink-3)' }}>
                    commands: help, experience, skills, theme
                  </span>
                </div>

                <div
                  ref={termScrollRef}
                  data-testid="v3-terminal-output"
                  className="v3-mono flex-1 min-h-[250px] max-h-[320px] overflow-y-auto p-4 space-y-2 text-xs leading-relaxed"
                  style={{ backgroundColor: 'var(--v3-bg)' }}
                >
                  {lines.map((line) => (
                    <div key={line.id} className="whitespace-pre-wrap break-words">
                      {line.input !== undefined ? (
                        <div>
                          <span style={{ color: 'var(--v3-primary)' }}>aditya@portfolio:~$ </span>
                          <span style={{ color: 'var(--v3-ink)' }}>{line.input}</span>
                        </div>
                      ) : (
                        <div>
                          {line.segments?.map((seg, idx) => (
                            <span key={idx} style={{ color: toneColor(seg.tone) }}>
                              {seg.text}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div
                  className="px-4 py-2.5 flex flex-wrap items-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--v3-bg-2)',
                    borderTop: '1px solid var(--v3-line)',
                  }}
                >
                  {QUICK_COMMANDS.map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => runCommand(cmd)}
                      className="v3-filter-chip"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runCommand(cmdInput);
                  }}
                  className="flex items-center gap-2 px-4 py-3"
                  style={{
                    backgroundColor: 'var(--v3-bg)',
                    borderTop: '1px solid var(--v3-line)',
                  }}
                >
                  <span
                    className="v3-mono text-xs font-bold shrink-0"
                    style={{ color: 'var(--v3-primary)' }}
                  >
                    $
                  </span>
                  <input
                    type="text"
                    value={cmdInput}
                    onChange={(e) => setCmdInput(e.target.value)}
                    placeholder="Type help, experience, skills, theme, replay…"
                    aria-label="Terminal command input"
                    data-testid="v3-terminal-input"
                    className="v3-mono min-h-[38px] flex-1 bg-transparent text-xs outline-none"
                    style={{ color: 'var(--v3-ink)' }}
                  />
                  <button
                    type="submit"
                    className="v3-mono rounded-lg px-3 py-1.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--v3-primary)',
                      color: 'var(--v3-primary-ink)',
                    }}
                  >
                    Run
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
