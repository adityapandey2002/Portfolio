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

export function Experience() {
  const [activeTrack, setActiveTrack] = useState<ExperienceTrack>('all');

  const visibleItems = filterExperience(experience, activeTrack);
  const featuredRole = visibleItems.find((item) => item.featured);
  const gridRoles = visibleItems.filter((item) => !item.featured);

  const trackCounts: Record<ExperienceTrack, number> = {
    all: experience.length,
    health: experience.filter((item) => item.track === 'health').length,
    engineering: experience.filter((item) => item.track === 'engineering').length,
  };

  return (
    <section
      id="experience"
      className="border-b-4 border-primary bg-surface px-4 py-10 dark:border-[#3f3f46] dark:bg-[#161619] sm:px-8 lg:px-12 lg:py-12"
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Section Header + Interactive Track Filter */}
        <div className="flex flex-col justify-between gap-4 border-b-2 border-primary pb-4 dark:border-[#3f3f46] lg:flex-row lg:items-end">
          <div className="space-y-1">
            <span className="block font-headline text-xs font-bold uppercase tracking-widest text-secondary">
              03 · Career &amp; Field Record
            </span>
            <h2
              className="font-headline text-3xl font-extrabold uppercase tracking-tight text-on-surface sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Field &amp; Systems Experience
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter experience by track"
            className="inline-flex flex-wrap items-center gap-1.5"
          >
            {EXPERIENCE_TRACKS.map((track) => {
              const isActive = activeTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveTrack(track.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-2 px-3 py-1.5 font-headline text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    isActive
                      ? 'border-primary bg-primary text-on-primary dark:border-[#facc15] dark:bg-[#facc15] dark:text-[#121214]'
                      : 'border-primary/40 bg-surface-container-lowest text-on-surface hover:border-primary dark:border-[#3f3f46] dark:bg-[#1e1e23] dark:text-on-surface dark:hover:border-[#facc15]'
                  }`}
                >
                  <span>{track.label}</span>
                  <span className="font-mono text-[11px] opacity-80 tabular-nums">
                    ({trackCounts[track.id]})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Anchor Role — Gandhi Fellowship (Compact Split) */}
        {featuredRole && (
          <article className="overflow-hidden border-[3px] border-primary bg-surface-container-lowest shadow-[5px_5px_0px_#1a1a1a] dark:border-[#3f3f46] dark:bg-[#1c1c21] dark:shadow-[5px_5px_0px_#000000]">
            <div className={`h-1.5 w-full ${featuredRole.accentClass}`} aria-hidden="true" />

            <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
              {/* Left 8 Columns: Concise Narrative & 3 Highlights */}
              <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-8">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-on-surface-variant">
                    <span className="font-bold text-on-surface">{featuredRole.index}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-secondary">{featuredRole.trackLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{featuredRole.period}</span>
                    {featuredRole.current && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold uppercase tracking-wider text-secondary">
                          Current
                        </span>
                      </>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h3
                      className="font-headline text-2xl font-extrabold tracking-tight text-on-surface sm:text-[26px]"
                      style={{ textWrap: 'balance' }}
                    >
                      {featuredRole.role}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-on-surface-variant sm:text-sm">
                      <span className="font-semibold text-on-surface">{featuredRole.org}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} className="shrink-0 text-secondary" aria-hidden="true" />
                        <span>{featuredRole.location}</span>
                      </span>
                    </div>
                  </div>

                  <p className="max-w-3xl font-body text-sm leading-relaxed text-on-surface-variant">
                    {featuredRole.summary}
                  </p>

                  {/* Concise 3-Item Impact List */}
                  <ul className="space-y-2 border-t border-primary/15 pt-4 dark:border-[#3f3f46]">
                    {featuredRole.highlights.map((item) => (
                      <li key={item.lead} className="flex items-start gap-2.5">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-secondary"
                          aria-hidden="true"
                        />
                        <p className="font-body text-xs leading-relaxed text-on-surface-variant sm:text-[13px]">
                          <strong className="font-semibold text-on-surface">{item.lead}:</strong>{' '}
                          {item.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 border-t border-primary/15 pt-3 font-mono text-[11px] text-on-surface-variant dark:border-[#3f3f46]">
                  {featuredRole.skills.join(' · ')}
                </div>
              </div>

              {/* Right 4 Columns: Compact Verified Field Proof Panel */}
              <div className="flex flex-col justify-between border-t-2 border-primary bg-primary p-5 text-on-primary dark:border-[#3f3f46] dark:bg-[#0e0e11] dark:text-[#f4f4f5] sm:p-6 lg:col-span-4 lg:border-l-2 lg:border-t-0">
                <div className="space-y-4">
                  <div className="border-b border-white/15 pb-2.5">
                    <span className="block font-mono text-[11px] font-bold uppercase tracking-widest text-primary-container dark:text-[#facc15]">
                      Verified Field Footprint
                    </span>
                    <p className="mt-0.5 font-body text-xs text-white/75">
                      Muzaffarpur &amp; Araria · 16 Blocks
                    </p>
                  </div>

                  {featuredRole.metrics && (
                    <div className="grid grid-cols-2 gap-2.5">
                      {featuredRole.metrics.map((metric) => (
                        <div
                          key={metric.label}
                          className="border border-white/15 bg-white/[0.04] p-3"
                        >
                          <div className="font-headline text-xl font-extrabold tracking-tight text-primary-container tabular-nums dark:text-[#facc15] sm:text-2xl">
                            {metric.value}
                          </div>
                          <div className="mt-0.5 font-mono text-[10.5px] leading-snug text-white/80">
                            {metric.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2 pt-1">
                  <Link
                    href="/health"
                    className="inline-flex flex-1 items-center justify-between gap-2 whitespace-nowrap border-2 border-primary-container bg-primary-container px-3.5 py-2.5 font-headline text-xs font-bold uppercase tracking-wider text-on-primary-container transition-all hover:-translate-y-0.5 hover:bg-white hover:text-black dark:border-[#facc15] dark:bg-[#facc15] dark:text-[#121214] dark:hover:bg-white dark:hover:text-black"
                  >
                    <span>Health Ledger</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/work"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap border border-white/25 px-3 py-2.5 font-headline text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-primary-container hover:text-primary-container dark:hover:border-[#facc15] dark:hover:text-[#facc15]"
                  >
                    <span>Builds</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Compact 3-Column Row for Engineering & Open-Hardware Roles */}
        {gridRoles.length > 0 && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {gridRoles.map((xp) => (
              <article
                key={xp.id}
                className="flex flex-col overflow-hidden border-[3px] border-primary bg-surface-container-lowest shadow-[5px_5px_0px_#1a1a1a] transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#3f3f46] dark:bg-[#1c1c21] dark:shadow-[5px_5px_0px_#000000]"
              >
                <div className={`h-1.5 w-full ${xp.accentClass}`} aria-hidden="true" />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-on-surface-variant">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-on-surface">{xp.index}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{xp.period}</span>
                      </div>
                      {xp.current && (
                        <span className="font-bold uppercase tracking-wider text-secondary">
                          Current
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5">
                      <h4 className="font-headline text-lg font-extrabold leading-snug tracking-tight text-on-surface">
                        {xp.role}
                      </h4>
                      <p className="font-body text-xs font-semibold text-on-surface-variant">
                        {xp.org} · {xp.location}
                      </p>
                    </div>

                    <p className="font-body text-xs leading-relaxed text-on-surface-variant sm:text-[13px]">
                      {xp.summary}
                    </p>

                    {/* Top 2 Crisp Highlights on Front Page */}
                    <ul className="space-y-2 border-t border-primary/15 pt-3 dark:border-[#3f3f46]">
                      {xp.highlights.slice(0, 2).map((item) => (
                        <li key={item.lead} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-primary dark:bg-[#facc15]"
                            aria-hidden="true"
                          />
                          <p className="font-body text-xs leading-relaxed text-on-surface-variant">
                            <strong className="font-semibold text-on-surface">
                              {item.lead}:
                            </strong>{' '}
                            {item.detail}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-primary/15 pt-3 dark:border-[#3f3f46]">
                    <p className="font-mono text-[10.5px] text-on-surface-variant">
                      {xp.skills.slice(0, 3).join(' · ')}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      {xp.links.map((link) =>
                        link.external ? (
                          <a
                            key={link.label}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 whitespace-nowrap font-headline text-xs font-bold uppercase tracking-wider text-on-surface underline decoration-primary/40 underline-offset-4 transition-colors hover:text-secondary hover:decoration-secondary dark:decoration-white/30 dark:hover:text-[#facc15] dark:hover:decoration-[#facc15]"
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        ) : (
                          <Link
                            key={link.label}
                            href={link.href}
                            className="inline-flex items-center gap-1 whitespace-nowrap font-headline text-xs font-bold uppercase tracking-wider text-on-surface underline decoration-primary/40 underline-offset-4 transition-colors hover:text-secondary hover:decoration-secondary dark:decoration-white/30 dark:hover:text-[#facc15] dark:hover:decoration-[#facc15]"
                          >
                            <span>{link.label}</span>
                            <ArrowRight size={13} aria-hidden="true" />
                          </Link>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
