'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import {
  EXPERIENCE_TRACKS,
  experience,
  filterExperience,
  type ExperienceTrack,
} from '@/lib/data/experience';
import { v3Href } from '@/v3/lib/routes';

export function V3Experience() {
  const [track, setTrack] = useState<ExperienceTrack>('all');
  const filtered = filterExperience(experience, track);
  const featured = filtered.find((item) => item.featured);
  const others = filtered.filter((item) => !item.featured);

  return (
    <section id="experience" className="v3-section">
      <div className="v3-container space-y-8">
        {/* Header + Unified Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span
              className="v3-mono text-[11px] font-semibold uppercase tracking-[0.18em] block"
              style={{ color: 'var(--v3-primary)' }}
            >
              01 &middot; Career &amp; Field Track Record
            </span>
            <h2
              className="v3-display v3-section-h2 font-bold tracking-tight"
              style={{ color: 'var(--v3-ink)' }}
            >
              Experience &amp; Internships
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Filter experience by track"
          >
            {EXPERIENCE_TRACKS.map((t) => {
              const count = filterExperience(experience, t.id).length;
              const active = track === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-active={active ? 'true' : 'false'}
                  onClick={() => setTrack(t.id)}
                  data-testid={`v3-exp-filter-${t.id}`}
                  className="v3-filter-chip"
                >
                  <span>{t.label}</span>
                  <span className="opacity-75 tabular-nums">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* V2-style Featured Role: 8/4 items-stretch split with high-contrast Verified Field Footprint panel */}
        {featured && (
          <article className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden items-stretch" style={{ border: '1px solid var(--v3-line-strong)', boxShadow: 'var(--v3-shadow-sm)' }}>
            {/* Left 8 cols */}
            <div
              className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6"
              style={{ backgroundColor: 'var(--v3-card-bg)' }}
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 v3-mono text-[11px]">
                  <span className="font-bold" style={{ color: 'var(--v3-primary)' }}>
                    {featured.index} &middot; {featured.trackLabel}
                  </span>
                  <span style={{ color: 'var(--v3-ink-4)' }}>&middot;</span>
                  <span style={{ color: 'var(--v3-ink-3)' }}>{featured.period}</span>
                  <span style={{ color: 'var(--v3-ink-4)' }}>&middot;</span>
                  <span className="font-semibold" style={{ color: 'var(--v3-accent)' }}>
                    Current
                  </span>
                </div>

                <div className="space-y-1">
                  <h3
                    className="v3-display text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{ color: 'var(--v3-ink)' }}
                  >
                    {featured.role}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                    <span style={{ color: 'var(--v3-primary)' }}>{featured.org}</span>
                    <span style={{ color: 'var(--v3-ink-4)' }}>&middot;</span>
                    <span
                      className="inline-flex items-center gap-1 font-medium"
                      style={{ color: 'var(--v3-ink-3)' }}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      {featured.location}
                    </span>
                  </div>
                </div>

                <p className="text-sm sm:text-base leading-relaxed max-w-[66ch]" style={{ color: 'var(--v3-ink-2)' }}>
                  {featured.summary}
                </p>

                {/* Hairline-divided 3-item bulleted impact list */}
                <ul className="divide-y pt-1" style={{ borderColor: 'var(--v3-line)' }}>
                  {featured.highlights.map((hl) => (
                    <li
                      key={hl.lead}
                      className="py-2.5 flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed"
                      style={{ borderColor: 'var(--v3-line)', color: 'var(--v3-ink-2)' }}
                    >
                      <span
                        className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--v3-primary)' }}
                        aria-hidden="true"
                      />
                      <span>
                        <strong style={{ color: 'var(--v3-ink)' }}>{hl.lead}:</strong> {hl.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="v3-mono text-[11px] pt-3"
                style={{ borderTop: '1px solid var(--v3-line)', color: 'var(--v3-ink-3)' }}
              >
                {featured.skills.join(' · ')}
              </div>
            </div>

            {/* Right 4 cols: High-contrast inverted Verified Field Footprint panel */}
            <aside className="lg:col-span-4 v3-anchor-panel border-0 border-t lg:border-t-0 lg:border-l p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="space-y-1">
                  <div
                    className="v3-mono text-[10px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: 'var(--v3-anchor-accent)' }}
                  >
                    Verified Field Footprint
                  </div>
                  <div
                    className="v3-display text-lg font-bold"
                    style={{ color: 'var(--v3-anchor-ink)' }}
                  >
                    Araria &amp; Muzaffarpur, Bihar
                  </div>
                </div>

                {featured.metrics && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {featured.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-xl p-3.5"
                        style={{
                          backgroundColor: 'var(--v3-anchor-tile)',
                          border: '1px solid var(--v3-anchor-tile-border)',
                        }}
                      >
                        <div
                          className="v3-display text-xl sm:text-2xl font-extrabold tabular-nums leading-tight"
                          style={{ color: 'var(--v3-anchor-accent)' }}
                        >
                          {m.value}
                        </div>
                        <div
                          className="text-[11px] mt-0.5 leading-snug"
                          style={{ color: 'var(--v3-anchor-ink-2)' }}
                        >
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href={v3Href('/health')}
                  className="v3-mono inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--v3-anchor-accent)',
                    color: '#111827',
                  }}
                >
                  <span>Health Ledger</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={v3Href('/work')}
                  className="v3-mono inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--v3-anchor-tile)',
                    color: 'var(--v3-anchor-ink)',
                    border: '1px solid var(--v3-anchor-tile-border)',
                  }}
                >
                  <span>Builds</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </aside>
          </article>
        )}

        {/* Secondary Roles Grid (V2-style 3-column cards with top accent strip) */}
        {others.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {others.map((item, idx) => {
              const barColor =
                idx === 0 ? 'var(--v3-primary)' : idx === 1 ? 'var(--v3-accent)' : 'var(--v3-cyan)';
              return (
                <article
                  key={item.id}
                  data-testid={`v3-exp-card-${item.id}`}
                  className="v3-card v3-card-interactive overflow-hidden flex flex-col justify-between"
                >
                  <div className="h-[3px] w-full" style={{ backgroundColor: barColor }} />
                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3.5">
                      <div className="v3-mono text-[11px] flex items-center justify-between gap-2">
                        <span className="font-bold" style={{ color: barColor }}>
                          {item.index} &middot; {item.period}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h3
                          className="v3-display text-lg font-bold leading-snug"
                          style={{ color: 'var(--v3-ink)' }}
                        >
                          {item.role}
                        </h3>
                        <div className="text-xs font-semibold" style={{ color: 'var(--v3-primary)' }}>
                          {item.org}{' '}
                          <span style={{ color: 'var(--v3-ink-3)' }}>&middot; {item.location}</span>
                        </div>
                      </div>

                      <p
                        className="text-xs sm:text-sm leading-relaxed"
                        style={{ color: 'var(--v3-ink-2)' }}
                      >
                        {item.summary}
                      </p>

                      <ul className="divide-y" style={{ borderColor: 'var(--v3-line)' }}>
                        {item.highlights.slice(0, 2).map((hl) => (
                          <li
                            key={hl.lead}
                            className="py-2 text-xs leading-relaxed"
                            style={{ borderColor: 'var(--v3-line)', color: 'var(--v3-ink-2)' }}
                          >
                            <strong style={{ color: 'var(--v3-ink)' }}>{hl.lead}:</strong>{' '}
                            {hl.detail}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className="pt-3.5 space-y-2.5"
                      style={{ borderTop: '1px solid var(--v3-line)' }}
                    >
                      <div className="v3-mono text-[11px]" style={{ color: 'var(--v3-ink-3)' }}>
                        {item.skills.join(' · ')}
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        {item.links.map((lnk) =>
                          lnk.external ? (
                            <a
                              key={lnk.label}
                              href={lnk.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="v3-mono inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4"
                              style={{ color: 'var(--v3-primary)' }}
                            >
                              <span>{lnk.label}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <Link
                              key={lnk.label}
                              href={v3Href(lnk.href)}
                              className="v3-mono inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4"
                              style={{ color: 'var(--v3-primary)' }}
                            >
                              <span>{lnk.label}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
