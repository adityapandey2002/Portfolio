'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  RotateCcw,
  Send,
  Sparkles,
  Terminal as TerminalIcon,
} from 'lucide-react';
import {
  evaluateTerminalCommand,
  type TerminalLine,
  type TerminalSegmentTone,
} from '@/v3/lib/terminalEngine';
import { parseAnswerBlocks } from '@/lib/askParser';
import {
  RAG_SCOPE_OPTIONS,
  RAG_TOPIC_GROUPS,
  RAG_TOTAL_DOCS,
  formatRagGatewayLabel,
  parseAskSseFrame,
  resolveRagCitation,
  type RagSource,
} from '@/v3/lib/ragBrain';
import { v3Href } from '@/v3/lib/routes';
import { useV3Theme } from '@/v3/components/V3ThemeProvider';
import { useV3Preloader } from '@/v3/components/V3Preloader';

const QUICK_COMMANDS = ['help', 'experience', 'skills', 'about', 'theme', 'replay'] as const;

interface QaTurn {
  id: string;
  question: string;
  scopeSlug?: string;
  answer: string;
  sources: RagSource[];
  followUps: string[];
  gateway?: 'groq' | 'local-rag';
  error?: boolean;
}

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

  // RAG Brain Explorer & Assistant state
  const [activeTopicId, setActiveTopicId] = useState<string>(RAG_TOPIC_GROUPS[0].id);
  const [projectSlug, setProjectSlug] = useState<string>('');
  const [aiQuestion, setAiQuestion] = useState('');
  const [turns, setTurns] = useState<QaTurn[]>([]);
  const [aiStreaming, setAiStreaming] = useState(false);
  const qaScrollRef = useRef<HTMLDivElement>(null);

  const activeTopic =
    RAG_TOPIC_GROUPS.find((g) => g.id === activeTopicId) ?? RAG_TOPIC_GROUPS[0];
  const latestTurn = turns[turns.length - 1];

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

  const scrollQaToBottom = () => {
    window.setTimeout(() => {
      if (qaScrollRef.current) {
        qaScrollRef.current.scrollTop = qaScrollRef.current.scrollHeight;
      }
    }, 25);
  };

  const askQuickAi = async (qText: string, explicitSlug?: string) => {
    const q = qText.trim();
    if (!q || aiStreaming) return;

    const scope = explicitSlug !== undefined ? explicitSlug : projectSlug;
    if (explicitSlug !== undefined) setProjectSlug(explicitSlug);

    const turnId = `turn-${Date.now()}`;
    const history = turns.slice(-2).flatMap((t) => [
      { role: 'user' as const, content: t.question },
      { role: 'assistant' as const, content: t.answer },
    ]);

    setMode('ask');
    setAiQuestion('');
    setAiStreaming(true);
    setTurns((prev) => [
      ...prev,
      {
        id: turnId,
        question: q,
        scopeSlug: scope || undefined,
        answer: '',
        sources: [],
        followUps: [],
      },
    ]);
    scrollQaToBottom();

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          question: q,
          projectSlug: scope || undefined,
          history,
        }),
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
          const parsed = parseAskSseFrame(frame);
          if (!parsed || parsed.done) continue;
          if (parsed.text) {
            acc += parsed.text;
            setTurns((prev) =>
              prev.map((t) => (t.id === turnId ? { ...t, answer: acc } : t)),
            );
          }
          if (parsed.meta) {
            setTurns((prev) =>
              prev.map((t) =>
                t.id === turnId
                  ? {
                      ...t,
                      sources: parsed.meta?.sources ?? [],
                      followUps: parsed.meta?.followUps ?? [],
                      gateway: parsed.meta?.gateway,
                    }
                  : t,
              ),
            );
          }
          if (parsed.error) {
            setTurns((prev) =>
              prev.map((t) =>
                t.id === turnId ? { ...t, answer: parsed.error ?? 'Error.', error: true } : t,
              ),
            );
          }
        }
      }
      scrollQaToBottom();
    } catch {
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                answer: 'Could not stream a response right now. Open the full Ask AI page to retry.',
                error: true,
              }
            : t,
        ),
      );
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

        {/* 4/8 Split: Left Topic-Guided RAG Brain Explorer / Right Grounded Assistant or Shell */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 4 cols */}
          <div className="lg:col-span-4 flex flex-col gap-3.5">
            <div className="space-y-2">
              <p className="text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                Search across <strong style={{ color: 'var(--v3-ink)' }}>{RAG_TOTAL_DOCS} verified records</strong>{' '}
                (10 shipped systems + 5 fellowship, skill, education &amp; contact docs) — every answer
                links straight back to source pages and GitHub repos.
              </p>

              {/* Topic switcher matching actual RAG knowledge groups */}
              <div
                className="flex flex-wrap gap-1.5"
                role="tablist"
                aria-label="Knowledge base topics"
              >
                {RAG_TOPIC_GROUPS.map((group) => {
                  const active = group.id === activeTopic.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      data-active={active ? 'true' : 'false'}
                      onClick={() => setActiveTopicId(group.id)}
                      className="v3-filter-chip"
                    >
                      {group.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 flex-1">
              {activeTopic.prompts.map((card) => (
                <button
                  key={card.prompt}
                  type="button"
                  onClick={() => askQuickAi(card.prompt, card.projectSlug ?? '')}
                  className="v3-card v3-card-interactive p-3.5 text-left space-y-1 transition-colors hover:border-[var(--v3-primary)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="v3-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                      style={{ color: 'var(--v3-primary)' }}
                    >
                      {card.tag}
                    </span>
                    {card.projectSlug && (
                      <span
                        className="v3-mono text-[9.5px]"
                        style={{ color: 'var(--v3-ink-4)' }}
                      >
                        scoped
                      </span>
                    )}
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
                {/* Top bar with Scope selector & Reset */}
                <div
                  className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-5 py-3"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    borderBottom: '1px solid var(--v3-line)',
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="h-4 w-4 shrink-0" style={{ color: 'var(--v3-primary)' }} />
                    <span className="v3-display text-sm font-bold truncate" style={{ color: 'var(--v3-ink)' }}>
                      Portfolio Assistant
                    </span>
                    {latestTurn?.gateway && (
                      <span
                        className="hidden sm:inline v3-mono text-[10px] font-medium px-2 py-0.5 rounded-md"
                        style={{
                          backgroundColor: 'var(--v3-bg-2)',
                          color: 'var(--v3-ink-3)',
                          border: '1px solid var(--v3-line)',
                        }}
                      >
                        {formatRagGatewayLabel(latestTurn.gateway)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      value={projectSlug}
                      onChange={(e) => setProjectSlug(e.target.value)}
                      aria-label="Scope question to a specific project"
                      data-testid="v3-home-rag-scope"
                      className="h-8 max-w-[190px] rounded-lg px-2 text-[11px] font-medium outline-none"
                      style={{
                        backgroundColor: 'var(--v3-bg-2)',
                        color: 'var(--v3-ink)',
                        border: '1px solid var(--v3-line-strong)',
                      }}
                    >
                      <option value="">All {RAG_TOTAL_DOCS} records</option>
                      {RAG_SCOPE_OPTIONS.map((opt) => (
                        <option key={opt.slug} value={opt.slug}>
                          {opt.title}
                        </option>
                      ))}
                    </select>

                    {turns.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setTurns([]);
                          setProjectSlug('');
                        }}
                        aria-label="Clear conversation"
                        className="v3-mono inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[11px] font-medium transition-colors hover:border-[var(--v3-primary)]"
                        style={{
                          backgroundColor: 'var(--v3-bg-2)',
                          color: 'var(--v3-ink-2)',
                          border: '1px solid var(--v3-line-strong)',
                        }}
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span className="hidden sm:inline">Reset</span>
                      </button>
                    )}

                    <Link
                      href={v3Href('/ask')}
                      className="v3-mono inline-flex h-8 items-center gap-1 text-[11px] font-semibold hover:underline"
                      style={{ color: 'var(--v3-primary)' }}
                    >
                      <span>Full View</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Streaming Q&A Thread */}
                <div
                  ref={qaScrollRef}
                  data-testid="v3-home-rag-thread"
                  className="flex-1 min-h-[280px] max-h-[420px] p-5 sm:p-6 space-y-5 overflow-y-auto"
                  style={{ backgroundColor: 'var(--v3-bg)' }}
                >
                  {turns.length === 0 ? (
                    <div className="h-full flex flex-col items-start justify-center space-y-3 py-6">
                      <div
                        className="inline-flex items-center gap-1.5 v3-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
                        style={{ color: 'var(--v3-primary)' }}
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>{activeTopic.label}</span>
                      </div>
                      <p className="v3-display text-base sm:text-lg font-bold" style={{ color: 'var(--v3-ink)' }}>
                        Pick a topic question on the left or ask anything below.
                      </p>
                      <p className="text-xs sm:text-sm max-w-[56ch] leading-relaxed" style={{ color: 'var(--v3-ink-3)' }}>
                        {activeTopic.description} You can also lock the scope dropdown above to focus on a
                        single project&rsquo;s architecture, security gates, and stack.
                      </p>
                    </div>
                  ) : (
                    turns.map((turn, turnIdx) => {
                      const isLatest = turnIdx === turns.length - 1;
                      const scopeTitle = turn.scopeSlug
                        ? RAG_SCOPE_OPTIONS.find((o) => o.slug === turn.scopeSlug)?.title
                        : null;

                      return (
                        <div key={turn.id} className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div
                              className="rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold"
                              style={{
                                backgroundColor: 'var(--v3-primary-soft)',
                                color: 'var(--v3-ink)',
                                border: '1px solid var(--v3-line)',
                              }}
                            >
                              {turn.question}
                            </div>
                            {scopeTitle && (
                              <span
                                className="v3-mono text-[10px] font-medium"
                                style={{ color: 'var(--v3-ink-4)' }}
                              >
                                Scope: {scopeTitle}
                              </span>
                            )}
                          </div>

                          {turn.answer ? (
                            <div
                              className="space-y-3 pl-3.5"
                              style={{
                                borderLeft: `2px solid ${turn.error ? 'var(--v3-rose)' : 'var(--v3-primary)'}`,
                              }}
                            >
                              {parseAnswerBlocks(turn.answer).map((b) => (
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
                            <span className="v3-mono text-xs block" style={{ color: 'var(--v3-ink-3)' }}>
                              Searching {scopeTitle ? `${scopeTitle} docs` : `${RAG_TOTAL_DOCS} verified records`}…
                            </span>
                          )}

                          {/* Verified Citation Links (handles external GitHub repos safely) */}
                          {turn.sources.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {turn.sources.map((src, sIdx) => {
                                const resolved = resolveRagCitation(src);
                                const chipStyle = {
                                  backgroundColor: 'var(--v3-bg-2)',
                                  color: resolved.isExternal ? 'var(--v3-ink-2)' : 'var(--v3-primary)',
                                  border: '1px solid var(--v3-line-strong)',
                                };
                                const content = (
                                  <>
                                    <span className="font-semibold">{src.title}</span>
                                    <span style={{ color: 'var(--v3-ink-4)' }}>&middot; {src.tag}</span>
                                    {resolved.isExternal ? (
                                      <ExternalLink className="h-3 w-3 shrink-0" />
                                    ) : (
                                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                                    )}
                                  </>
                                );
                                return resolved.isExternal ? (
                                  <a
                                    key={`${src.href}-${sIdx}`}
                                    href={resolved.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="v3-mono inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10.5px] transition-colors hover:border-[var(--v3-primary)]"
                                    style={chipStyle}
                                  >
                                    {content}
                                  </a>
                                ) : (
                                  <Link
                                    key={`${src.href}-${sIdx}`}
                                    href={resolved.href}
                                    className="v3-mono inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10.5px] transition-colors hover:border-[var(--v3-primary)]"
                                    style={chipStyle}
                                  >
                                    {content}
                                  </Link>
                                );
                              })}
                            </div>
                          )}

                          {/* Follow-up suggestions after latest answer */}
                          {isLatest && !aiStreaming && turn.followUps.length > 0 && (
                            <div
                              className="space-y-1.5 pt-2.5"
                              style={{ borderTop: '1px solid var(--v3-line)' }}
                            >
                              <div
                                className="v3-mono text-[10px] font-semibold uppercase tracking-[0.12em]"
                                style={{ color: 'var(--v3-ink-4)' }}
                              >
                                Suggested follow-ups
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {turn.followUps.map((f) => (
                                  <button
                                    key={f}
                                    type="button"
                                    onClick={() => askQuickAi(f)}
                                    className="rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors hover:border-[var(--v3-primary)]"
                                    style={{
                                      backgroundColor: 'var(--v3-bg-2)',
                                      color: 'var(--v3-ink-2)',
                                      border: '1px solid var(--v3-line-strong)',
                                    }}
                                  >
                                    {f}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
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
                    placeholder={
                      projectSlug
                        ? `Ask specifically about ${RAG_SCOPE_OPTIONS.find((o) => o.slug === projectSlug)?.title ?? 'this system'}…`
                        : 'Ask about any system, tech stack, or Bihar field outcome…'
                    }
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
