'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileCode2,
  ShieldCheck,
} from 'lucide-react';
import type { PortfolioSystem } from '@/lib/data/systems';
import { v3Href } from '@/v3/lib/routes';

type DetailTab = 'overview' | 'architecture' | 'security' | 'stack';

const TABS: { id: DetailTab; label: string }[] = [
  { id: 'overview', label: 'Overview & Impact' },
  { id: 'architecture', label: 'Architecture Flow' },
  { id: 'security', label: 'Security & QA' },
  { id: 'stack', label: 'Stack & Repo Docs' },
];

interface V3ProjectDetailProps {
  system: PortfolioSystem;
  prev: PortfolioSystem | null;
  next: PortfolioSystem | null;
}

export function V3ProjectDetail({ system, prev, next }: V3ProjectDetailProps) {
  const [tab, setTab] = useState<DetailTab>('overview');

  const docsGridClass =
    system.docs.length === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2';

  return (
    <div className="py-10 sm:py-14">
      <div className="v3-container space-y-10">
        {/* Back Breadcrumb */}
        <Link
          href={v3Href('/work')}
          className="v3-mono inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold hover:underline"
          style={{ color: 'var(--v3-primary)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All 10 Systems</span>
        </Link>

        {/* Hero Block */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 v3-mono text-[11px]">
              <span
                className="rounded-md px-2.5 py-1 font-semibold"
                style={{
                  backgroundColor: 'var(--v3-primary-soft)',
                  color: 'var(--v3-primary)',
                }}
              >
                {system.rank} &middot; {system.categoryLabel}
              </span>
              <span style={{ color: 'var(--v3-ink-3)' }}>{system.deploymentLabel}</span>
            </div>

            <h1
              className="v3-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight"
              style={{ color: 'var(--v3-ink)' }}
            >
              {system.title}
            </h1>

            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
              {system.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {system.liveUrl && (
                <a
                  href={system.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="v3-btn-primary inline-flex min-h-[44px] items-center gap-1.5 px-5 text-xs"
                >
                  <span>Open Live Site</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              {system.githubUrl && (
                <a
                  href={system.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="v3-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 px-5 text-xs"
                >
                  <span>Inspect GitHub Repo</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              <Link
                href={v3Href('/ask')}
                className="v3-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 px-4 text-xs"
              >
                <span>Ask AI about this build</span>
              </Link>
            </div>
          </div>

          {/* Preview Frame */}
          <div className="lg:col-span-5 v3-card overflow-hidden">
            <img
              src={system.previewImage}
              alt={system.title}
              className="w-full aspect-[16/10] object-cover"
            />
            <div
              className="v3-mono px-4 py-2.5 flex items-center justify-between text-[11px]"
              style={{ borderTop: '1px solid var(--v3-line)', color: 'var(--v3-ink-3)' }}
            >
              <span>{system.domain}</span>
              <span>{system.tier}</span>
            </div>
          </div>
        </header>

        {/* 4 Verified KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {system.metrics.map((m) => (
            <div key={m.label} className="v3-card p-5 space-y-1">
              <div
                className="v3-display text-2xl sm:text-3xl font-extrabold tabular-nums"
                style={{ color: 'var(--v3-primary)' }}
              >
                {m.value}
              </div>
              <div className="text-xs font-bold" style={{ color: 'var(--v3-ink)' }}>
                {m.label}
              </div>
              {m.context && (
                <div className="text-[11px]" style={{ color: 'var(--v3-ink-3)' }}>
                  {m.context}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Interactive 4-Tab Case Study Bar */}
        <div className="space-y-6">
          <div
            className="flex flex-wrap items-center gap-2 pb-4"
            style={{ borderBottom: '1px solid var(--v3-line)' }}
            role="tablist"
            aria-label="Case study sections"
          >
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  data-testid={`v3-detail-tab-${t.id}`}
                  className="v3-mono min-h-[42px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--v3-primary)' : 'var(--v3-bg-2)',
                    color: active ? 'var(--v3-primary-ink)' : 'var(--v3-ink-2)',
                    border: `1px solid ${active ? 'transparent' : 'var(--v3-line-strong)'}`,
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Overview & Impact */}
          {tab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 v3-card p-6 sm:p-8 space-y-5">
                <div className="space-y-2">
                  <h2 className="v3-display text-xl font-bold" style={{ color: 'var(--v3-ink)' }}>
                    Problem Solved
                  </h2>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                    {system.problemSolved}
                  </p>
                </div>

                <div className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--v3-line)' }}>
                  <h2 className="v3-display text-xl font-bold" style={{ color: 'var(--v3-ink)' }}>
                    Operational Impact
                  </h2>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                    {system.operationalImpact}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 v3-card p-6 sm:p-7 space-y-4">
                <h2 className="v3-display text-lg font-bold" style={{ color: 'var(--v3-ink)' }}>
                  Engineering Highlights
                </h2>
                <ul className="space-y-3">
                  {system.recruiterHighlights.map((hl) => (
                    <li
                      key={hl}
                      className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed"
                      style={{ color: 'var(--v3-ink-2)' }}
                    >
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 mt-0.5"
                        style={{ color: 'var(--v3-primary)' }}
                      />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Tab 2: Architecture Flow */}
          {tab === 'architecture' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {system.architectureSteps.map((step) => (
                <div key={step.step} className="v3-card p-6 space-y-2.5">
                  <span
                    className="v3-mono inline-block rounded-md px-2.5 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: 'var(--v3-primary-soft)',
                      color: 'var(--v3-primary)',
                    }}
                  >
                    STAGE {step.step}
                  </span>
                  <h3 className="v3-display text-lg font-bold" style={{ color: 'var(--v3-ink)' }}>
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Security & QA */}
          {tab === 'security' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 v3-card p-6 sm:p-7 space-y-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" style={{ color: 'var(--v3-primary)' }} />
                  <h2 className="v3-display text-lg font-bold" style={{ color: 'var(--v3-ink)' }}>
                    Security &amp; Verification Controls
                  </h2>
                </div>
                <ul className="space-y-3">
                  {system.securityAndQuality.map((item) => (
                    <li
                      key={item}
                      className="rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed"
                      style={{
                        backgroundColor: 'var(--v3-bg-3)',
                        border: '1px solid var(--v3-line)',
                        color: 'var(--v3-ink-2)',
                      }}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 v3-card p-6 sm:p-7 space-y-4">
                <h2 className="v3-display text-lg font-bold" style={{ color: 'var(--v3-ink)' }}>
                  Quality Gates
                </h2>
                <div className="space-y-3">
                  {system.qualityGates.map((gate) => (
                    <div
                      key={gate.label}
                      className="rounded-xl p-4 space-y-1"
                      style={{
                        backgroundColor: 'var(--v3-bg-3)',
                        border: '1px solid var(--v3-line)',
                      }}
                    >
                      <div
                        className="v3-mono text-[10px] uppercase tracking-wider"
                        style={{ color: 'var(--v3-ink-3)' }}
                      >
                        {gate.label}
                      </div>
                      <div className="v3-display text-sm font-bold" style={{ color: 'var(--v3-primary)' }}>
                        {gate.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Stack & Repo Docs (Balanced full-width multi-column grid — zero right blank space) */}
          {tab === 'stack' && (
            <div className="space-y-6">
              {/* Layered Technology Stack */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {system.stackGroups.map((group) => (
                  <div key={group.layer} className="v3-card p-5 space-y-3">
                    <h3
                      className="v3-mono text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: 'var(--v3-primary)' }}
                    >
                      {group.layer}
                    </h3>
                    <ul className="space-y-1.5 text-xs" style={{ color: 'var(--v3-ink-2)' }}>
                      {group.items.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Balanced Repository Documentation Grid */}
              {system.docs.length > 0 && (
                <div className="space-y-3">
                  <h2 className="v3-display text-xl font-bold" style={{ color: 'var(--v3-ink)' }}>
                    Repository Directories &amp; Documentation
                  </h2>
                  <div
                    data-testid="v3-detail-docs-grid"
                    className={`grid gap-4 ${docsGridClass}`}
                  >
                    {system.docs.map((doc) => (
                      <a
                        key={doc.path}
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="v3-card v3-card-interactive p-5 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="v3-display text-base font-bold" style={{ color: 'var(--v3-ink)' }}>
                              {doc.title}
                            </h3>
                            <ArrowUpRight
                              className="h-4 w-4 shrink-0"
                              style={{ color: 'var(--v3-primary)' }}
                            />
                          </div>
                          <div
                            className="v3-mono inline-flex items-center gap-1.5 text-xs"
                            style={{ color: 'var(--v3-primary)' }}
                          >
                            <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{doc.path}</span>
                          </div>
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                          {doc.summary}
                        </p>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Previous / Next Navigation */}
        <nav
          aria-label="Adjacent systems"
          className="pt-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
          style={{ borderTop: '1px solid var(--v3-line)' }}
        >
          {prev ? (
            <Link
              href={v3Href(`/work/${prev.slug}`)}
              className="v3-card v3-card-interactive p-5 flex items-center gap-4"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" style={{ color: 'var(--v3-primary)' }} />
              <div className="space-y-1">
                <span className="v3-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--v3-ink-3)' }}>
                  Previous System
                </span>
                <div className="v3-display text-sm sm:text-base font-bold" style={{ color: 'var(--v3-ink)' }}>
                  {prev.title}
                </div>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {next && (
            <Link
              href={v3Href(`/work/${next.slug}`)}
              className="v3-card v3-card-interactive p-5 flex items-center justify-end gap-4 text-right"
            >
              <div className="space-y-1">
                <span className="v3-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--v3-ink-3)' }}>
                  Next System
                </span>
                <div className="v3-display text-sm sm:text-base font-bold" style={{ color: 'var(--v3-ink)' }}>
                  {next.title}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0" style={{ color: 'var(--v3-primary)' }} />
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
