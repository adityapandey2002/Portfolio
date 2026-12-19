'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, RotateCcw, Send, Sparkles } from 'lucide-react';
import { PORTFOLIO_SYSTEMS } from '@/lib/data/systems';
import { parseAnswerBlocks } from '@/lib/askParser';
import { toV3CitationHref } from '@/v3/lib/routes';

interface CitationSource {
  id: string;
  title: string;
  href: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: CitationSource[];
  followUps?: string[];
}

const STARTERS = [
  'Walk me through Aditya’s BiharKaSwaad full-time internship architecture',
  'Summarize his Gandhi Fellowship field impact across 16 Bihar blocks',
  'How does the offline VHSND survey pipeline guarantee zero data egress?',
  'Explain Matru Suraksha’s 6-tier high-risk pregnancy escalation model',
];

export function V3AskConsole() {
  const [projectSlug, setProjectSlug] = useState<string>('');
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'intro',
      role: 'assistant',
      content:
        'Ask any technical, architectural, or public-health question about Aditya Pandey. Every response streams directly from the verified portfolio knowledge base with clickable source links.',
      followUps: STARTERS,
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendQuestion = async (rawQuestion: string) => {
    const q = rawQuestion.trim();
    if (!q || streaming) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const history = messages
      .filter((m) => m.id !== 'intro')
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
          const line = frame.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload) as {
              text?: string;
              error?: string;
              meta?: { sources?: CitationSource[]; followUps?: string[] };
            };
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
          } catch {
            // ignore partial JSON frame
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

  return (
    <div className="py-10 sm:py-14">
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
              className="min-h-[42px] rounded-xl px-3 text-xs outline-none"
              style={{
                backgroundColor: 'var(--v3-bg-2)',
                color: 'var(--v3-ink)',
                border: '1px solid var(--v3-line-strong)',
              }}
            >
              <option value="">Scope: Entire Portfolio</option>
              {PORTFOLIO_SYSTEMS.map((sys) => (
                <option key={sys.slug} value={sys.slug}>
                  {sys.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                setMessages([
                  {
                    id: 'intro',
                    role: 'assistant',
                    content:
                      'Conversation cleared. Ask anything about Aditya’s systems, resume, or fieldwork.',
                    followUps: STARTERS,
                  },
                ])
              }
              className="v3-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 px-3 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Conversation Surface */}
        <div className="v3-card overflow-hidden flex flex-col min-h-[520px]">
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 max-h-[62vh]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-2.5 ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className="max-w-[92%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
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
                      </div>
                    ) : (
                      <span className="v3-mono text-xs" style={{ color: 'var(--v3-ink-3)' }}>
                        Streaming grounded answer…
                      </span>
                    )
                  ) : (
                    <span>{msg.content}</span>
                  )}
                </div>

                {msg.sources && msg.sources.length > 0 && (
                  <div className="flex flex-wrap gap-2 max-w-[92%]">
                    {msg.sources.map((src) => (
                      <Link
                        key={src.id}
                        href={toV3CitationHref(src.href)}
                        className="v3-mono inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium hover:underline"
                        style={{
                          backgroundColor: 'var(--v3-primary-soft)',
                          color: 'var(--v3-primary)',
                          border: '1px solid var(--v3-line)',
                        }}
                      >
                        <span>{src.title}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    ))}
                  </div>
                )}

                {msg.followUps && msg.followUps.length > 0 && !streaming && (
                  <div className="flex flex-wrap gap-2 max-w-[95%]">
                    {msg.followUps.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => sendQuestion(f)}
                        className="rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors"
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
            <div ref={bottomRef} />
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
              placeholder="Ask about tech stack, architecture, BiharKaSwaad, or Bihar fieldwork…"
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
  );
}
