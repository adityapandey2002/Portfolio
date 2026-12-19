'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  FileCode2,
  Maximize2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { PORTFOLIO_SYSTEMS, type PortfolioSystem } from '@/lib/data/systems';
import { profile } from '@/lib/data/profile';
import {
  WORK_FILTERS,
  countByFilter,
  filterSystems,
  type WorkFilterId,
} from '@/lib/workCatalog';
import { v3Href } from '@/v3/lib/routes';
import { V3SectionJumpNav, type V3JumpSection } from '@/v3/components/V3SectionJumpNav';

const SHORT_PROJECT_LABELS: Record<string, string> = {
  biharkaswaad: 'BiharKaSwaad',
  'araria-hospital': 'Sadar Araria',
  'matru-suraksha': 'Matru Suraksha',
  'ambient-clinical-scribe': 'Clinical Scribe',
  'india-dashboard': 'India Stats',
  'vhsnd-pipeline': 'VHSND Pipeline',
  consultancywala: 'Consultancy Wala',
  'spacex-recovery-ml': 'SpaceX ML',
  'prodigy-fullstack-suites': 'Prodigy Suites',
  'auroville-minvayu-hardware': 'Auroville Lab',
};

const WORK_KPIS = [
  { num: '01', value: '10', label: 'Shipped Systems', note: '7 flagship + 3 specialized builds' },
  { num: '02', value: '252k+', label: 'Data Indicators', note: 'Macro stats & scrubbed Bihar health rows' },
  { num: '03', value: '241', label: 'Automated Tests', note: '29/29 Playwright E2E + 212 Vitest checks' },
  { num: '04', value: '100%', label: 'Documented Repos', note: 'Verified architecture & security docs' },
] as const;

function shortSystemLabel(sys: PortfolioSystem): string {
  if (SHORT_PROJECT_LABELS[sys.slug]) return SHORT_PROJECT_LABELS[sys.slug];
  return sys.title.split('—')[0].split(':')[0].trim().slice(0, 18);
}

interface LightboxState {
  system: PortfolioSystem;
  index: number;
}

export function V3WorkShowcase() {
  const [category, setCategory] = useState<WorkFilterId>('all');
  const [search, setSearch] = useState('');
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const visibleSystems = useMemo(
    () => filterSystems(PORTFOLIO_SYSTEMS, category, search),
    [category, search],
  );

  const flagshipSystems = useMemo(
    () => visibleSystems.filter((s) => s.tier === 'flagship'),
    [visibleSystems],
  );

  const specializedSystems = useMemo(
    () => visibleSystems.filter((s) => s.tier === 'specialized'),
    [visibleSystems],
  );

  const jumpSections = useMemo<V3JumpSection[]>(() => {
    const items: V3JumpSection[] = [
      { id: 'work-overview', num: '01', label: 'Overview' },
      { id: 'work-filters', num: '02', label: 'Filters' },
    ];
    visibleSystems.forEach((sys, index) => {
      items.push({
        id: `sys-${sys.slug}`,
        num: String(index + 3).padStart(2, '0'),
        label: shortSystemLabel(sys),
      });
    });
    items.push({
      id: 'work-matrix',
      num: String(items.length + 1).padStart(2, '0'),
      label: 'Matrix',
    });
    return items;
  }, [visibleSystems]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const lightboxGallery = useMemo(() => {
    if (!lightbox) return [];
    const items = [{ src: lightbox.system.previewImage, caption: lightbox.system.subtitle }];
    if (lightbox.system.secondaryImages?.length) {
      items.push(...lightbox.system.secondaryImages);
    }
    return items;
  }, [lightbox]);

  return (
    <div className="pb-14 sm:pb-20">
      {/* Sticky Section Accessibility Jump Nav (Docked Flush to Top Bar) */}
      <V3SectionJumpNav
        sections={jumpSections}
        ariaLabel="Jump to a work section or system"
        layoutId="v3-work-jump-active"
        testId="v3-work-jump-nav"
      />

      {/* Hero + V2-style 4-Card Recruiter KPI Strip */}
      <section
        id="work-overview"
        className="v3-container pt-8 sm:pt-11 pb-8 space-y-8 scroll-mt-32"
        style={{ borderBottom: '1px solid var(--v3-line)' }}
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <span
              className="v3-mono text-[11px] font-semibold uppercase tracking-[0.18em] block"
              style={{ color: 'var(--v3-primary)' }}
            >
              Production Catalog &middot; {PORTFOLIO_SYSTEMS.length} Shipped Systems
            </span>
            <h1
              className="v3-display v3-hero-h1 font-extrabold tracking-tight"
              style={{ color: 'var(--v3-ink)' }}
            >
              Engineering, Health Tech &amp; Data Systems
            </h1>
            <p className="text-sm sm:text-base leading-relaxed max-w-[62ch]" style={{ color: 'var(--v3-ink-2)' }}>
              Production e-commerce, civic hospital portals, offline maternal health PWAs, clinical
              voice AI, and macro data dashboards — each backed by real code, tests, and
              documentation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="v3-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs"
            >
              <span>GitHub Profile</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <Link
              href={v3Href('/ask')}
              className="v3-btn-primary inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ask AI About Projects</span>
            </Link>
          </div>
        </div>

        {/* 4-Card Recruiter KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {WORK_KPIS.map((kpi, idx) => (
            <div
              key={kpi.num}
              className={`rounded-2xl p-4 sm:p-5 space-y-1 ${idx === 0 ? 'v3-anchor-panel' : 'v3-card'}`}
            >
              <div
                className="v3-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: idx === 0 ? 'var(--v3-anchor-accent)' : 'var(--v3-primary)' }}
              >
                {kpi.num} &middot; {kpi.label}
              </div>
              <div
                className="v3-display text-2xl sm:text-3xl font-extrabold tabular-nums leading-tight"
                style={{ color: idx === 0 ? 'var(--v3-anchor-ink)' : 'var(--v3-ink)' }}
              >
                {kpi.value}
              </div>
              <div
                className="text-[11px]"
                style={{ color: idx === 0 ? 'var(--v3-anchor-ink-2)' : 'var(--v3-ink-3)' }}
              >
                {kpi.note}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="v3-container pt-8 space-y-12">
        {/* Filter Bar + Search (Unified .v3-filter-chip height) */}
        <section
          id="work-filters"
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 scroll-mt-28"
        >
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Filter projects by category"
          >
            {WORK_FILTERS.map((f) => {
              const active = category === f.id;
              const count = countByFilter(PORTFOLIO_SYSTEMS, f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-active={active ? 'true' : 'false'}
                  onClick={() => setCategory(f.id)}
                  data-testid={`v3-work-filter-${f.id}`}
                  className="v3-filter-chip"
                >
                  <span>{f.label}</span>
                  <span className="opacity-75 tabular-nums">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--v3-ink-3)' }}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by stack, repo, or name…"
              aria-label="Search systems"
              className="h-[30px] w-full rounded-lg pl-8 pr-3 text-xs outline-none"
              style={{
                backgroundColor: 'var(--v3-bg-2)',
                color: 'var(--v3-ink)',
                border: '1px solid var(--v3-line-strong)',
              }}
            />
          </div>
        </section>

        {visibleSystems.length === 0 ? (
          <div className="v3-card p-10 text-center space-y-3">
            <p className="text-sm font-medium" style={{ color: 'var(--v3-ink-2)' }}>
              No systems match &ldquo;{search}&rdquo; in this category.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setSearch('');
              }}
              className="v3-btn-secondary inline-flex min-h-[42px] items-center px-4 text-xs"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            {/* Flagship Production Systems — V2's signature 5/7 side-by-side horizontal split */}
            {flagshipSystems.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-baseline justify-between gap-2 pb-2" style={{ borderBottom: '1px solid var(--v3-line)' }}>
                  <h2 className="v3-display text-xl sm:text-2xl font-bold" style={{ color: 'var(--v3-ink)' }}>
                    Flagship Production Systems
                  </h2>
                  <span className="v3-mono text-[11px]" style={{ color: 'var(--v3-ink-3)' }}>
                    {flagshipSystems.length} {flagshipSystems.length === 1 ? 'system' : 'systems'}
                  </span>
                </div>

                <div className="space-y-7">
                  {flagshipSystems.map((sys, idx) => {
                    const topAccent =
                      idx % 3 === 0
                        ? 'var(--v3-primary)'
                        : idx % 3 === 1
                          ? 'var(--v3-accent)'
                          : 'var(--v3-cyan)';

                    return (
                      <article
                        key={sys.slug}
                        id={`sys-${sys.slug}`}
                        data-testid={`v3-work-card-${sys.slug}`}
                        className="v3-card overflow-hidden scroll-mt-32"
                      >
                        <div className="h-[3px] w-full" style={{ backgroundColor: topAccent }} />

                        {/* V2 5/7 Side-by-Side Split */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                          {/* Left 5 cols: Browser Frame + Deployment Bar + Action Buttons + flex-1 Repo Docs Quick-Index */}
                          <div
                            className="lg:col-span-5 p-5 sm:p-6 flex flex-col gap-4 border-b lg:border-b-0 lg:border-r"
                            style={{
                              backgroundColor: 'var(--v3-bg-3)',
                              borderColor: 'var(--v3-line)',
                            }}
                          >
                            {/* Browser-framed preview */}
                            <div
                              className="rounded-xl overflow-hidden"
                              style={{
                                backgroundColor: 'var(--v3-bg)',
                                border: '1px solid var(--v3-line-strong)',
                              }}
                            >
                              <div
                                className="flex items-center justify-between gap-2 px-3 py-2"
                                style={{
                                  backgroundColor: 'var(--v3-bg-2)',
                                  borderBottom: '1px solid var(--v3-line)',
                                }}
                              >
                                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                                </div>
                                <span
                                  className="v3-mono truncate text-[10.5px]"
                                  style={{ color: 'var(--v3-ink-3)' }}
                                >
                                  {sys.domain}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setLightbox({ system: sys, index: 0 })}
                                  aria-label={`Preview ${sys.title} full screen`}
                                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:opacity-75"
                                  style={{ color: 'var(--v3-ink-2)' }}
                                >
                                  <Maximize2 className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => setLightbox({ system: sys, index: 0 })}
                                className="group relative block w-full aspect-[16/10] overflow-hidden"
                              >
                                <img
                                  src={sys.previewImage}
                                  alt={sys.title}
                                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                                <span
                                  className="v3-mono absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 py-2 text-[10.5px] font-semibold uppercase tracking-wider opacity-0 transition-opacity group-hover:opacity-100"
                                  style={{ backgroundColor: 'rgba(10, 14, 23, 0.82)', color: '#f3f5f9' }}
                                >
                                  <Maximize2 className="h-3 w-3" />
                                  Inspect Gallery
                                  {sys.secondaryImages?.length ? ` (${sys.secondaryImages.length + 1})` : ''}
                                </span>
                              </button>
                            </div>

                            {/* Deployment bar + side-by-side buttons */}
                            <div className="space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2 v3-mono text-[11px]">
                                <span className="font-semibold" style={{ color: topAccent }}>
                                  {sys.deploymentLabel}
                                </span>
                                {sys.repoName && (
                                  <span className="truncate" style={{ color: 'var(--v3-ink-3)' }}>
                                    {sys.repoName}
                                  </span>
                                )}
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                {sys.liveUrl ? (
                                  <a
                                    href={sys.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="v3-btn-primary inline-flex min-h-[38px] items-center justify-center gap-1.5 px-3 text-xs"
                                  >
                                    <span>Open Live Site</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                  </a>
                                ) : (
                                  <Link
                                    href={v3Href(`/work/${sys.slug}`)}
                                    className="v3-btn-primary inline-flex min-h-[38px] items-center justify-center gap-1.5 px-3 text-xs"
                                  >
                                    <span>Architecture</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                  </Link>
                                )}

                                {sys.githubUrl ? (
                                  <a
                                    href={sys.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="v3-btn-secondary inline-flex min-h-[38px] items-center justify-center gap-1.5 px-3 text-xs"
                                  >
                                    <span>GitHub Repo</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                  </a>
                                ) : (
                                  <Link
                                    href={v3Href('/ask')}
                                    className="v3-btn-secondary inline-flex min-h-[38px] items-center justify-center gap-1.5 px-3 text-xs"
                                  >
                                    <span>Ask AI</span>
                                  </Link>
                                )}
                              </div>
                            </div>

                            {/* Compact flex-1 Repository Docs Quick-Index */}
                            {sys.docs.length > 0 && (
                              <div
                                data-testid={`v3-repo-docs-grid-${sys.slug}`}
                                className="flex-1 rounded-xl p-3.5 space-y-2"
                                style={{
                                  backgroundColor: 'var(--v3-bg-2)',
                                  border: '1px solid var(--v3-line)',
                                }}
                              >
                                <div
                                  className="v3-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                                  style={{ color: 'var(--v3-ink-3)' }}
                                >
                                  Repository Docs ({sys.docs.length})
                                </div>
                                <div className="divide-y" style={{ borderColor: 'var(--v3-line)' }}>
                                  {sys.docs.map((doc) => (
                                    <a
                                      key={doc.path}
                                      href={doc.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center justify-between gap-2 py-2 text-xs transition-colors hover:opacity-80"
                                      style={{ borderColor: 'var(--v3-line)' }}
                                    >
                                      <span
                                        className="v3-mono inline-flex items-center gap-1.5 truncate font-medium"
                                        style={{ color: 'var(--v3-primary)' }}
                                      >
                                        <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                                        <span className="truncate">{doc.path}</span>
                                      </span>
                                      <ArrowUpRight
                                        className="h-3.5 w-3.5 shrink-0"
                                        style={{ color: 'var(--v3-ink-3)' }}
                                      />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Right 7 cols: Unboxed Metadata + Summary + 4 Metrics + Hairline Highlights + Stack + Footer */}
                          <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
                            <div className="space-y-4">
                              <div className="v3-mono flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                                <span className="font-bold uppercase tracking-[0.12em]" style={{ color: topAccent }}>
                                  {sys.rank} &middot; {sys.categoryLabel}
                                </span>
                                {sys.nativeTitle && (
                                  <>
                                    <span style={{ color: 'var(--v3-ink-4)' }}>&middot;</span>
                                    <span style={{ color: 'var(--v3-ink-3)' }}>{sys.nativeTitle}</span>
                                  </>
                                )}
                                <span style={{ color: 'var(--v3-ink-4)' }}>&middot;</span>
                                <span style={{ color: 'var(--v3-ink-3)' }}>
                                  {sys.audience.join(' & ')}
                                </span>
                              </div>

                              <div className="space-y-1.5">
                                <h3
                                  className="v3-display text-2xl sm:text-[26px] font-bold leading-snug tracking-tight"
                                  style={{ color: 'var(--v3-ink)' }}
                                >
                                  <Link href={v3Href(`/work/${sys.slug}`)} className="hover:underline">
                                    {sys.title}
                                  </Link>
                                </h3>
                                <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--v3-accent)' }}>
                                  {sys.subtitle}
                                </p>
                              </div>

                              <p className="text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                                {sys.summary}
                              </p>

                              {/* 4 Compact Metric Tiles */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                {sys.metrics.map((m) => (
                                  <div
                                    key={m.label}
                                    className="rounded-xl px-3 py-2.5"
                                    style={{
                                      backgroundColor: 'var(--v3-bg-3)',
                                      border: '1px solid var(--v3-line)',
                                    }}
                                  >
                                    <div
                                      className="v3-display text-base sm:text-lg font-extrabold tabular-nums leading-tight"
                                      style={{ color: 'var(--v3-primary)' }}
                                    >
                                      {m.value}
                                    </div>
                                    <div className="text-[10.5px] leading-tight mt-0.5" style={{ color: 'var(--v3-ink-3)' }}>
                                      {m.label}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* Hairline-divided Key Engineering & Impact Highlights */}
                              <div className="space-y-1.5 pt-1">
                                <div
                                  className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
                                  style={{ color: 'var(--v3-ink-3)' }}
                                >
                                  Key Engineering &amp; Impact Highlights
                                </div>
                                <ul className="divide-y" style={{ borderColor: 'var(--v3-line)' }}>
                                  {sys.recruiterHighlights.slice(0, 4).map((hl) => (
                                    <li
                                      key={hl}
                                      className="py-2 flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed"
                                      style={{ borderColor: 'var(--v3-line)', color: 'var(--v3-ink-2)' }}
                                    >
                                      <span
                                        className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                                        style={{ backgroundColor: topAccent }}
                                        aria-hidden="true"
                                      />
                                      <span>{hl}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            <div className="space-y-4 pt-2">
                              <div
                                className="v3-mono text-[11px] pt-3"
                                style={{ borderTop: '1px solid var(--v3-line)', color: 'var(--v3-ink-3)' }}
                              >
                                <span style={{ color: 'var(--v3-ink)' }} className="font-semibold">
                                  Stack:
                                </span>{' '}
                                {sys.stack.join(' · ')}
                              </div>

                              <div className="flex flex-wrap items-center gap-2.5">
                                <Link
                                  href={v3Href(`/work/${sys.slug}`)}
                                  className="v3-btn-primary inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs"
                                >
                                  <span>Explore Detailed System View</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                                <Link
                                  href={v3Href('/ask')}
                                  className="v3-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs"
                                >
                                  <Sparkles className="h-3.5 w-3.5" />
                                  <span>Ask AI About This</span>
                                </Link>
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Specialized Engineering & Research — V2's 3-column grid */}
            {specializedSystems.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-baseline justify-between gap-2 pb-2" style={{ borderBottom: '1px solid var(--v3-line)' }}>
                  <h2 className="v3-display text-xl sm:text-2xl font-bold" style={{ color: 'var(--v3-ink)' }}>
                    Specialized Engineering &amp; Research
                  </h2>
                  <span className="v3-mono text-[11px]" style={{ color: 'var(--v3-ink-3)' }}>
                    {specializedSystems.length} builds
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                  {specializedSystems.map((sys) => (
                    <article
                      key={sys.slug}
                      id={`sys-${sys.slug}`}
                      data-testid={`v3-work-card-${sys.slug}`}
                      className="v3-card v3-card-interactive overflow-hidden flex flex-col justify-between scroll-mt-32"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => setLightbox({ system: sys, index: 0 })}
                          className="group relative block w-full aspect-[16/10] overflow-hidden"
                          style={{ backgroundColor: 'var(--v3-bg-3)' }}
                        >
                          <img
                            src={sys.previewImage}
                            alt={sys.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>

                        <div className="p-5 space-y-3">
                          <div className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.12em]">
                            <span style={{ color: 'var(--v3-primary)' }}>{sys.rank}</span>
                            <span style={{ color: 'var(--v3-ink-4)' }}> &middot; </span>
                            <span style={{ color: 'var(--v3-ink-3)' }}>{sys.categoryLabel}</span>
                          </div>

                          <h3 className="v3-display text-lg font-bold leading-snug" style={{ color: 'var(--v3-ink)' }}>
                            <Link href={v3Href(`/work/${sys.slug}`)} className="hover:underline">
                              {sys.title}
                            </Link>
                          </h3>

                          <p className="text-xs sm:text-[13px] leading-relaxed line-clamp-3" style={{ color: 'var(--v3-ink-2)' }}>
                            {sys.summary}
                          </p>

                          <div
                            className="grid grid-cols-3 gap-2 pt-3"
                            style={{ borderTop: '1px solid var(--v3-line)' }}
                          >
                            {sys.metrics.slice(0, 3).map((m) => (
                              <div key={m.label} className="min-w-0">
                                <div
                                  className="v3-display text-sm font-extrabold tabular-nums truncate"
                                  style={{ color: 'var(--v3-primary)' }}
                                >
                                  {m.value}
                                </div>
                                <div
                                  className="text-[10px] truncate"
                                  style={{ color: 'var(--v3-ink-3)' }}
                                >
                                  {m.label}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div
                        className="grid grid-cols-2 gap-2 px-5 py-3.5"
                        style={{
                          backgroundColor: 'var(--v3-bg-3)',
                          borderTop: '1px solid var(--v3-line)',
                        }}
                      >
                        <Link
                          href={v3Href(`/work/${sys.slug}`)}
                          className="v3-btn-primary inline-flex min-h-[38px] items-center justify-center gap-1 px-3 text-xs"
                        >
                          <span>Full Details</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        {sys.githubUrl ? (
                          <a
                            href={sys.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="v3-btn-secondary inline-flex min-h-[38px] items-center justify-center gap-1 px-3 text-xs"
                          >
                            <span>Repo</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <Link
                            href={v3Href(`/work/${sys.slug}`)}
                            className="v3-btn-secondary inline-flex min-h-[38px] items-center justify-center gap-1 px-3 text-xs"
                          >
                            <span>Inspect</span>
                          </Link>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* All 10 Repositories & Live Links Matrix Table */}
        <section id="work-matrix" className="space-y-4 pt-4 scroll-mt-32">
          <div className="space-y-1">
            <span
              className="v3-mono text-[11px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: 'var(--v3-primary)' }}
            >
              At-a-Glance Index
            </span>
            <h2 className="v3-display text-2xl font-bold" style={{ color: 'var(--v3-ink)' }}>
              All 10 Repositories &amp; Live Links
            </h2>
          </div>

          <div className="v3-card overflow-x-auto">
            <table className="w-full min-w-[760px] text-left border-collapse text-xs">
              <thead>
                <tr
                  className="v3-mono text-[10px] uppercase tracking-wider"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    borderBottom: '1px solid var(--v3-line-strong)',
                    color: 'var(--v3-ink-3)',
                  }}
                >
                  <th className="py-3.5 px-4">#</th>
                  <th className="py-3.5 px-4">System</th>
                  <th className="py-3.5 px-4">Domain</th>
                  <th className="py-3.5 px-4">Key Proof</th>
                  <th className="py-3.5 px-4">Core Stack</th>
                  <th className="py-3.5 px-4 text-right">Links</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--v3-line)' }}>
                {PORTFOLIO_SYSTEMS.map((sys) => (
                  <tr key={sys.slug} style={{ borderColor: 'var(--v3-line)' }}>
                    <td className="py-3.5 px-4 v3-mono font-bold" style={{ color: 'var(--v3-primary)' }}>
                      {sys.rank}
                    </td>
                    <td className="py-3.5 px-4 font-semibold" style={{ color: 'var(--v3-ink)' }}>
                      <Link href={v3Href(`/work/${sys.slug}`)} className="hover:underline">
                        {sys.title}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4" style={{ color: 'var(--v3-ink-2)' }}>
                      {sys.categoryLabel}
                    </td>
                    <td className="py-3.5 px-4 v3-mono tabular-nums" style={{ color: 'var(--v3-primary)' }}>
                      {sys.metrics[0]?.value} {sys.metrics[0]?.label}
                    </td>
                    <td className="py-3.5 px-4" style={{ color: 'var(--v3-ink-3)' }}>
                      {sys.stack.slice(0, 3).join(', ')}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-3 v3-mono font-semibold">
                      <Link
                        href={v3Href(`/work/${sys.slug}`)}
                        className="hover:underline"
                        style={{ color: 'var(--v3-primary)' }}
                      >
                        Details
                      </Link>
                      {sys.liveUrl && (
                        <a
                          href={sys.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline"
                          style={{ color: 'var(--v3-ink)' }}
                        >
                          Live ↗
                        </a>
                      )}
                      {sys.githubUrl && (
                        <a
                          href={sys.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline"
                          style={{ color: 'var(--v3-ink-2)' }}
                        >
                          GitHub ↗
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Fullscreen Multi-Image Gallery Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.system.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[120] flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(5, 8, 15, 0.88)', backdropFilter: 'blur(8px)' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl rounded-2xl overflow-hidden flex flex-col"
            style={{
              backgroundColor: 'var(--v3-bg-2)',
              border: '1px solid var(--v3-line-strong)',
            }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              style={{ borderBottom: '1px solid var(--v3-line)' }}
            >
              <div className="min-w-0">
                <div className="v3-display text-sm font-bold truncate" style={{ color: 'var(--v3-ink)' }}>
                  {lightbox.system.title}
                </div>
                <div className="v3-mono text-[10.5px] truncate" style={{ color: 'var(--v3-ink-3)' }}>
                  {lightboxGallery[lightbox.index]?.caption}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {lightbox.system.liveUrl && (
                  <a
                    href={lightbox.system.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="v3-btn-secondary inline-flex h-8 items-center gap-1 px-3 text-xs"
                  >
                    <span>Live</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                <Link
                  href={v3Href(`/work/${lightbox.system.slug}`)}
                  onClick={() => setLightbox(null)}
                  className="v3-btn-primary inline-flex h-8 items-center gap-1 px-3 text-xs"
                >
                  <span>Detailed View</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label="Close preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ backgroundColor: 'var(--v3-bg-3)', color: 'var(--v3-ink)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <img
              src={lightboxGallery[lightbox.index]?.src ?? lightbox.system.previewImage}
              alt={lightbox.system.title}
              className="w-full max-h-[68vh] object-contain"
              style={{ backgroundColor: 'var(--v3-bg)' }}
            />

            {lightboxGallery.length > 1 && (
              <div
                className="flex flex-wrap items-center gap-2 px-4 py-3"
                style={{ borderTop: '1px solid var(--v3-line)', backgroundColor: 'var(--v3-bg-3)' }}
              >
                {lightboxGallery.map((img, i) => (
                  <button
                    key={img.src}
                    type="button"
                    data-active={i === lightbox.index ? 'true' : 'false'}
                    onClick={() => setLightbox({ ...lightbox, index: i })}
                    className="v3-filter-chip"
                  >
                    View {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
