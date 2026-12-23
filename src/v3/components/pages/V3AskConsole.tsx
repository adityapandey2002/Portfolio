'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { parseAnswerBlocks } from '@/lib/askParser';
import {
  RAG_BRAIN_DOMAINS,
  RAG_CORE_RECORD_COUNT,
  RAG_SCOPE_OPTIONS,
  RAG_TOTAL_DOCS,
  formatRagGatewayLabel,
  parseAskSseFrame,
  resolveRagCitation,
  type RagSource,
} from '@/v3/lib/ragBrain';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  scopeSlug?: string;
  sources?: RagSource[];
  followUps?: string[];
  gateway?: 'groq' | 'local-rag';
}

const STARTERS = [
  'Walk me through Aditya’s BiharKaSwaad full-time internship architecture',
  'Summarize his Gandhi Fellowship field impact across 25 Bihar blocks (Araria & Muzaffarpur)',
  'How does the offline VHSND survey pipeline guarantee zero data egress?',
  'Explain Matru Suraksha’s 6-tier high-risk pregnancy escalation model',
];

const CORE_TOPICS = [
  { label: 'Gandhi Fellowship', prompt: 'Summarize Aditya’s Gandhi Fellowship impact across Araria and Muzaffarpur' },
  { label: 'Executive Summary', prompt: 'Give me a recruiter summary of Aditya’s top projects and roles' },
  { label: 'Tech Stack & QA', prompt: 'What is Aditya’s full-stack, data, AI, and automated testing stack?' },
  { label: 'Education & Certs', prompt: 'Where did Aditya do his MCA and technical certifications?' },
  { label: 'Contact & Hiring', prompt: 'How can I contact Aditya Pandey for an interview or collaboration?' },
] as const;

export function V3AskConsole() {
  const [projectSlug, setProjectSlug] = useState<string>('');
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'intro',
      role: 'assistant',
      content: `Ask any technical, architectural, or public-health question about Aditya Pandey. Answers are grounded in ${RAG_TOTAL_DOCS} verified portfolio records (10 shipped systems + ${RAG_CORE_RECORD_COUNT} profile dossiers) with clickable internal and GitHub citations.`,
      followUps: STARTERS,
    },
  ]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const sendQuestion = async (rawQuestion: string, explicitSlug?: string) => {
    const q = rawQuestion.trim();
    if (!q || streaming) return;

    const activeScope = explicitSlug !== undefined ? explicitSlug : projectSlug;
    if (explicitSlug !== undefined) setProjectSlug(explicitSlug);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
      scopeSlug: activeScope || undefined,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const history = messages
      .filter((m) => m.id !== 'intro')
      .slice(-4)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: 'assistant', content: '', scopeSlug: activeScope || undefined },
    ]);
    setInput('');
    setStreaming(true);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          question: q,
          projectSlug: activeScope || undefined,
          history,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error('Could not connect to the AI knowledge endpoint.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let acc = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split('\n\n');
        buffer = frames.pop() ?? '';

        for (const frame of frames) {
          const parsed = parseAskSseFrame(frame);
          if (!parsed || parsed.done) continue;
          if (parsed.text) {
            acc += parsed.text;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, content: acc } : m)),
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
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: parsed.error ?? 'Error.' } : m,
              ),
            );
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Assistant error.';
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, content: msg } : m)),
      );
    } finally {
      setStreaming(false);
    }
  };

  const activeScopeTitle = projectSlug
    ? RAG_SCOPE_OPTIONS.find((s) => s.slug === projectSlug)?.title
    : null;

  return (
    <div className="py-8 sm:py-12">
      <div className="v3-container space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span
              className="v3-mono text-[11px] font-semibold uppercase tracking-[0.18em] block"
              style={{ color: 'var(--v3-primary)' }}
            >
              Grounded Portfolio RAG Console
            </span>
            <h1
              className="v3-display v3-section-h2 font-extrabold tracking-tight"
              style={{ color: 'var(--v3-ink)' }}
            >
              Ask AI About Aditya&rsquo;s Work
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={projectSlug}
              onChange={(e) => setProjectSlug(e.target.value)}
              aria-label="Scope question to a specific project"
              data-testid="v3-ask-scope"
              className="min-h-[40px] rounded-xl px-3 text-xs outline-none"
              style={{
                backgroundColor: 'var(--v3-bg-2)',
                color: 'var(--v3-ink)',
                border: '1px solid var(--v3-line-strong)',
              }}
            >
              <option value="">Scope: All {RAG_TOTAL_DOCS} Records</option>
              {RAG_SCOPE_OPTIONS.map((sys) => (
                <option key={sys.slug} value={sys.slug}>
                  {sys.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setProjectSlug('');
                setMessages([
                  {
                    id: 'intro',
                    role: 'assistant',
                    content:
                      'Conversation cleared. Ask anything about Aditya’s systems, resume, or Araria & Muzaffarpur fieldwork.',
                    followUps: STARTERS,
                  },
                ]);
              }}
              className="v3-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* 4/8 Split: Knowledge Brain Index + Conversation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Knowledge Brain Map */}
          <aside
            aria-label="Indexed knowledge brain map"
            data-testid="v3-rag-brain-map"
            className="lg:col-span-4 v3-card overflow-hidden"
          >
            <div
              className="px-4 py-3 flex items-center justify-between"
              style={{
                backgroundColor: 'var(--v3-bg-3)',
                borderBottom: '1px solid var(--v3-line)',
              }}
            >
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" style={{ color: 'var(--v3-primary)' }} />
                <span className="v3-display text-sm font-bold" style={{ color: 'var(--v3-ink)' }}>
                  Indexed Knowledge Map
                </span>
              </div>
              <span className="v3-mono text-[10px] font-semibold" style={{ color: 'var(--v3-primary)' }}>
                {RAG_TOTAL_DOCS} docs
              </span>
            </div>

            <div className="p-4 space-y-4">
              {RAG_BRAIN_DOMAINS.map((domain) => (
                <div key={domain.id} className="space-y-1.5">
                  <div className="flex items-center justify-between v3-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
                    <span style={{ color: 'var(--v3-ink-3)' }}>{domain.label}</span>
                    <span style={{ color: 'var(--v3-primary)' }}>{domain.count}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {domain.items.map((item) => {
                      const active = projectSlug === item.slug;
                      return (
                        <button
                          key={item.slug}
                          type="button"
                          title={item.title}
                          onClick={() => {
                            const nextSlug = active ? '' : item.slug;
                            setProjectSlug(nextSlug);
                            if (nextSlug) {
                              sendQuestion(`Summarize ${item.title}'s architecture, metrics, and stack`, nextSlug);
                            }
                          }}
                          data-active={active ? 'true' : 'false'}
                          className="v3-filter-chip max-w-full"
                        >
                          <span className="truncate">{item.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div
                className="pt-3 space-y-1.5"
                style={{ borderTop: '1px solid var(--v3-line)' }}
              >
                <div className="flex items-center justify-between v3-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
                  <span style={{ color: 'var(--v3-ink-3)' }}>Core Profile Dossiers</span>
                  <span style={{ color: 'var(--v3-primary)' }}>{RAG_CORE_RECORD_COUNT}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CORE_TOPICS.map((topic) => (
                    <button
                      key={topic.label}
                      type="button"
                      onClick={() => sendQuestion(topic.prompt, '')}
                      className="rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors hover:border-[var(--v3-primary)]"
                      style={{
                        backgroundColor: 'var(--v3-bg)',
                        color: 'var(--v3-ink-2)',
                        border: '1px solid var(--v3-line-strong)',
                      }}
                    >
                      {topic.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Conversation Surface */}
          <div className="lg:col-span-8 v3-card overflow-hidden flex flex-col min-h-[540px]">
            {activeScopeTitle && (
              <div
                className="px-5 py-2 flex items-center justify-between gap-2 v3-mono text-[11px]"
                style={{
                  backgroundColor: 'var(--v3-primary-soft)',
                  borderBottom: '1px solid var(--v3-line)',
                  color: 'var(--v3-ink)',
                }}
              >
                <span>
                  Scoped to <strong style={{ color: 'var(--v3-primary)' }}>{activeScopeTitle}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setProjectSlug('')}
                  className="font-semibold hover:underline"
                  style={{ color: 'var(--v3-primary)' }}
                >
                  Clear scope
                </button>
              </div>
            )}

            <div
              ref={scrollAreaRef}
              className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 max-h-[60vh]"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-2.5 ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className="max-w-[92%] sm:max-w-[86%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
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
                        <div className="space-y-3">
                          {parseAnswerBlocks(msg.content).map((b) => (
                            <div key={b.num} className="space-y-1">
                              {b.heading && (
                                <div className="text-xs font-bold" style={{ color: 'var(--v3-primary)' }}>
                                  {b.heading}
                                </div>
                              )}
                              <p className="text-xs sm:text-sm leading-relaxed">{b.body}</p>
                            </div>
                          ))}
                          {msg.gateway && (
                            <div
                              className="pt-1 v3-mono text-[10px]"
                              style={{ color: 'var(--v3-ink-4)' }}
                            >
                              Source mode: {formatRagGatewayLabel(msg.gateway)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="v3-mono text-xs" style={{ color: 'var(--v3-ink-3)' }}>
                          Searching verified records…
                        </span>
                      )
                    ) : (
                      <span>{msg.content}</span>
                    )}
                  </div>

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap gap-2 max-w-[92%]">
                      {msg.sources.map((src, sIdx) => {
                        const resolved = resolveRagCitation(src);
                        const style = {
                          backgroundColor: resolved.isExternal ? 'var(--v3-bg-2)' : 'var(--v3-primary-soft)',
                          color: resolved.isExternal ? 'var(--v3-ink-2)' : 'var(--v3-primary)',
                          border: '1px solid var(--v3-line-strong)',
                        };
                        const body = (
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
                            className="v3-mono inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10.5px] font-medium hover:border-[var(--v3-primary)]"
                            style={style}
                          >
                            {body}
                          </a>
                        ) : (
                          <Link
                            key={`${src.href}-${sIdx}`}
                            href={resolved.href}
                            className="v3-mono inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10.5px] font-medium hover:border-[var(--v3-primary)]"
                            style={style}
                          >
                            {body}
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {msg.followUps && msg.followUps.length > 0 && !streaming && (
                    <div className="flex flex-wrap gap-2 max-w-[95%]">
                      {msg.followUps.map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => sendQuestion(f)}
                          className="rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors hover:border-[var(--v3-primary)]"
                          style={{
                            backgroundColor: 'var(--v3-bg)',
                            color: 'var(--v3-ink-2)',
                            border: '1px solid var(--v3-line-strong)',
                          }}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="flex items-center gap-2.5 p-4"
              style={{
                backgroundColor: 'var(--v3-bg)',
                borderTop: '1px solid var(--v3-line)',
              }}
            >
              <Sparkles className="hidden sm:block h-4 w-4 shrink-0" style={{ color: 'var(--v3-primary)' }} />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  activeScopeTitle
                    ? `Ask about ${activeScopeTitle}…`
                    : 'Ask about tech stack, architecture, BiharKaSwaad, or Araria fieldwork…'
                }
                aria-label="Ask AI prompt"
                data-testid="v3-ask-input"
                className="min-h-[46px] flex-1 rounded-xl px-4 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--v3-bg-2)',
                  color: 'var(--v3-ink)',
                  border: '1px solid var(--v3-line-strong)',
                }}
              />
              <button
                type="submit"
                disabled={streaming || !input.trim()}
                data-testid="v3-ask-submit"
                className="v3-btn-primary inline-flex min-h-[46px] items-center gap-2 px-5 text-xs sm:text-sm disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Ask</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
