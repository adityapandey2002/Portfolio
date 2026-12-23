'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowUpRight,
  ExternalLink,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { parseAnswerBlocks } from '@/lib/askParser';
import {
  RAG_SCOPE_OPTIONS,
  RAG_TOTAL_DOCS,
  detectProjectSlugFromPath,
  formatRagGatewayLabel,
  parseAskSseFrame,
  resolveRagCitation,
  type RagSource,
} from '@/v3/lib/ragBrain';
import { v3Href } from '@/v3/lib/routes';

interface DrawerMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: RagSource[];
  followUps?: string[];
  gateway?: 'groq' | 'local-rag';
}

const STARTER_PROMPTS = [
  'Summarize Aditya’s production systems & BiharKaSwaad',
  'Tell me about his Gandhi Fellowship impact in Araria & Muzaffarpur',
  'What is his offline VHSND survey pipeline?',
];

export function V3AiDrawer() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [projectSlug, setProjectSlug] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [messages, setMessages] = useState<DrawerMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Ask anything across ${RAG_TOTAL_DOCS} verified portfolio records — full-stack systems, BiharKaSwaad, offline clinical AI, or Bihar fieldwork.`,
      followUps: STARTER_PROMPTS,
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  const isAskPage = pathname === v3Href('/ask') || pathname?.startsWith(`${v3Href('/ask')}/`);

  // Automatically scope drawer context when visiting a project detail page
  useEffect(() => {
    const detected = detectProjectSlugFromPath(pathname);
    setProjectSlug(detected);
  }, [pathname]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (isAskPage) return null;

  const activeScopeTitle = projectSlug
    ? RAG_SCOPE_OPTIONS.find((s) => s.slug === projectSlug)?.title
    : null;

  const ask = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || streaming) return;

    const userMsg: DrawerMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const history = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-4)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: 'assistant', content: '' },
    ]);
    setInput('');
    setStreaming(true);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          question: q,
          projectSlug: projectSlug || undefined,
          history,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error('Could not reach AI assistant right now.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const evt of events) {
          const parsed = parseAskSseFrame(evt);
          if (!parsed || parsed.done) continue;
          if (parsed.text) {
            accText += parsed.text;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, content: accText } : m)),
            );
          }
          if (parsed.meta) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      sources: parsed.meta?.sources ?? [],
                      followUps: parsed.meta?.followUps ?? [],
                      gateway: parsed.meta?.gateway,
                    }
                  : m,
              ),
            );
          }
          if (parsed.error) {
            accText = parsed.error;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, content: accText } : m)),
            );
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Assistant temporarily unavailable.';
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, content: msg } : m)),
      );
    } finally {
      setStreaming(false);
    }
  };

  return (
    <>
      {/* Floating launcher button docked cleanly above mobile bottom tab bar */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          data-testid="v3-ai-launcher"
          aria-label="Open portfolio AI assistant"
          className="v3-ai-launcher-pos fixed right-3 md:right-6 z-40 inline-flex h-11 w-11 md:h-auto md:w-auto md:min-h-[44px] items-center justify-center gap-2 rounded-full md:rounded-2xl md:px-4 md:py-2.5 text-xs font-semibold shadow-lg transition-transform hover:-translate-y-0.5"
          style={{
            backgroundColor: 'var(--v3-primary)',
            color: 'var(--v3-primary-ink)',
            boxShadow: '0 12px 28px -8px var(--v3-primary-glow)',
          }}
        >
          <Sparkles className="h-4 w-4" />
          <span className="hidden md:inline">Ask AI</span>
        </button>
      )}

      {/* Slide-over AI Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-[80] flex justify-end"
          style={{ backgroundColor: 'rgba(5, 8, 15, 0.5)', backdropFilter: 'blur(4px)' }}
          onClick={() => setOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio AI assistant drawer"
            data-testid="v3-ai-drawer"
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col"
            style={{
              backgroundColor: 'var(--v3-bg-2)',
              borderLeft: '1px solid var(--v3-line-strong)',
              boxShadow: 'var(--v3-shadow-lg)',
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-3.5"
              style={{ borderBottom: '1px solid var(--v3-line)' }}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ backgroundColor: 'var(--v3-primary-soft)', color: 'var(--v3-primary)' }}
                >
                  <MessageSquareText className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="v3-display text-sm font-bold" style={{ color: 'var(--v3-ink)' }}>
                    Portfolio AI Assistant
                  </h2>
                  <p className="v3-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--v3-ink-3)' }}>
                    {RAG_TOTAL_DOCS} verified records
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setMessages([
                      {
                        id: 'welcome',
                        role: 'assistant',
                        content:
                          'Conversation reset. Ask anything about Aditya’s systems or Bihar fieldwork.',
                        followUps: STARTER_PROMPTS,
                      },
                    ])
                  }
                  aria-label="Reset conversation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ backgroundColor: 'var(--v3-bg-3)', color: 'var(--v3-ink-2)' }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <Link
                  href={v3Href('/ask')}
                  onClick={() => setOpen(false)}
                  className="v3-mono inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    color: 'var(--v3-ink-2)',
                  }}
                >
                  <span>Full view</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI drawer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ backgroundColor: 'var(--v3-bg-3)', color: 'var(--v3-ink-2)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Context Scope Bar (auto-scopes on /v3/work/[slug]) */}
            <div
              className="flex items-center justify-between gap-2 px-4 py-2"
              style={{
                backgroundColor: projectSlug ? 'var(--v3-primary-soft)' : 'var(--v3-bg-3)',
                borderBottom: '1px solid var(--v3-line)',
              }}
            >
              <label
                htmlFor="v3-drawer-scope"
                className="v3-mono text-[10px] font-semibold uppercase tracking-wider shrink-0"
                style={{ color: projectSlug ? 'var(--v3-primary)' : 'var(--v3-ink-3)' }}
              >
                Scope
              </label>
              <select
                id="v3-drawer-scope"
                value={projectSlug}
                onChange={(e) => setProjectSlug(e.target.value)}
                data-testid="v3-drawer-scope"
                className="h-7 flex-1 rounded-md px-2 text-[11px] font-medium outline-none"
                style={{
                  backgroundColor: 'var(--v3-bg-2)',
                  color: 'var(--v3-ink)',
                  border: '1px solid var(--v3-line-strong)',
                }}
              >
                <option value="">All {RAG_TOTAL_DOCS} portfolio records</option>
                {RAG_SCOPE_OPTIONS.map((opt) => (
                  <option key={opt.slug} value={opt.slug}>
                    {opt.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-2 ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className="max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed"
                    style={
                      msg.role === 'user'
                        ? {
                            backgroundColor: 'var(--v3-primary)',
                            color: 'var(--v3-primary-ink)',
                          }
                        : {
                            backgroundColor: 'var(--v3-bg-3)',
                            color: 'var(--v3-ink)',
                            border: '1px solid var(--v3-line)',
                          }
                    }
                  >
                    {msg.role === 'assistant' ? (
                      msg.content ? (
                        <div className="space-y-2.5">
                          {parseAnswerBlocks(msg.content).map((block) => (
                            <div key={block.num} className="space-y-0.5">
                              {block.heading && (
                                <div className="text-xs font-bold" style={{ color: 'var(--v3-primary)' }}>
                                  {block.heading}
                                </div>
                              )}
                              <p className="text-xs sm:text-sm leading-relaxed">{block.body}</p>
                            </div>
                          ))}
                          {msg.gateway && (
                            <div
                              className="pt-0.5 v3-mono text-[9.5px]"
                              style={{ color: 'var(--v3-ink-4)' }}
                            >
                              {formatRagGatewayLabel(msg.gateway)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="v3-mono text-xs" style={{ color: 'var(--v3-ink-3)' }}>
                          Searching {activeScopeTitle ? `${activeScopeTitle} docs` : 'verified records'}…
                        </span>
                      )
                    ) : (
                      <span>{msg.content}</span>
                    )}
                  </div>

                  {/* Verified Citations */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                      {msg.sources.map((src, sIdx) => {
                        const resolved = resolveRagCitation(src);
                        const chipStyle = {
                          backgroundColor: resolved.isExternal ? 'var(--v3-bg-3)' : 'var(--v3-primary-soft)',
                          color: resolved.isExternal ? 'var(--v3-ink-2)' : 'var(--v3-primary)',
                          border: '1px solid var(--v3-line)',
                        };
                        const body = (
                          <>
                            <span className="font-semibold">{src.title}</span>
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
                            className="v3-mono inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium transition-colors"
                            style={chipStyle}
                          >
                            {body}
                          </a>
                        ) : (
                          <Link
                            key={`${src.href}-${sIdx}`}
                            href={resolved.href}
                            onClick={() => setOpen(false)}
                            className="v3-mono inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium transition-colors"
                            style={chipStyle}
                          >
                            {body}
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {/* Follow-up Prompts */}
                  {msg.followUps && msg.followUps.length > 0 && !streaming && (
                    <div className="flex flex-wrap gap-1.5 max-w-[95%] pt-0.5">
                      {msg.followUps.slice(0, 3).map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => ask(prompt)}
                          className="rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors hover:border-[var(--v3-primary)]"
                          style={{
                            backgroundColor: 'var(--v3-bg)',
                            color: 'var(--v3-ink-2)',
                            border: '1px solid var(--v3-line-strong)',
                          }}
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="flex items-center gap-2 p-3"
              style={{
                borderTop: '1px solid var(--v3-line)',
                backgroundColor: 'var(--v3-bg)',
              }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  activeScopeTitle
                    ? `Ask about ${activeScopeTitle}…`
                    : 'Ask about projects, skills, or Bihar fieldwork…'
                }
                aria-label="Ask AI question"
                className="min-h-[44px] flex-1 rounded-xl px-3.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--v3-bg-2)',
                  color: 'var(--v3-ink)',
                  border: '1px solid var(--v3-line-strong)',
                }}
              />
              <button
                type="submit"
                disabled={streaming || !input.trim()}
                aria-label="Send question"
                className="v3-btn-primary inline-flex h-11 w-11 shrink-0 items-center justify-center disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </aside>
        </div>
      )}
    </>
  );
}
