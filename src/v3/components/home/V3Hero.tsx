'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { v3Href } from '@/v3/lib/routes';
import { V3Magnetic } from '@/v3/components/V3Magnetic';

const SNAPSHOT_ROWS = [
  { label: 'Current Role', value: 'Gandhi Fellow · Piramal Foundation' },
  { label: 'Prior Intern', value: 'Full-Stack Dev · BiharKaSwaad (6 mo)' },
  { label: 'Education', value: 'MCA (Pondicherry) · MA · BSc Math' },
  { label: 'Location', value: 'Araria & Muzaffarpur, Bihar · Remote-ready' },
  { label: 'Scale', value: '10 Systems · 16,582 Field KM · 700+ ASHAs' },
  { label: 'Open To', value: 'Data / Analytics · Full-Stack · Applied AI' },
] as const;

const HERO_KPIS = [
  {
    num: '01',
    tag: 'Impact',
    value: '700+',
    label: 'ASHAs Trained',
    note: 'M-ASHA hands-on across Araria & Muzaffarpur',
    accent: false,
  },
  {
    num: '02',
    tag: 'Clinical',
    value: '185-hr',
    label: 'Skills Refresher',
    note: '12 Staff Nurses & 4 Medical Officers mentored',
    accent: true,
  },
  {
    num: '03',
    tag: 'Data & AI',
    value: '252k+',
    label: 'Records & Stats',
    note: 'Global indicators & cleaned Bihar health rows',
    accent: false,
  },
  {
    num: '04',
    tag: 'Field Ops',
    value: '154',
    label: 'Facilities Audited',
    note: 'Sub-Centres & PHCs under NQAS compliance',
    accent: false,
  },
] as const;

const HEADLINE_SEGMENTS = [
  { text: 'Building', gradient: false },
  { text: 'data', gradient: false },
  { text: 'systems', gradient: false },
  { text: 'that', gradient: false },
  { text: 'turn', gradient: false },
  { text: 'field', gradient: false },
  { text: 'work', gradient: false },
  { text: 'into', gradient: false },
  { text: 'real', gradient: true },
  { text: 'decisions.', gradient: true },
];

export function V3Hero() {
  return (
    <section
      id="hero"
      className="relative pt-7 pb-10 sm:pt-10 sm:pb-14"
      style={{ borderBottom: '1px solid var(--v3-line)' }}
    >
      <div className="v3-container space-y-8 sm:space-y-10">
        {/* V2-style Split Hero: 7 cols headline & pipeline ribbon / 5 cols compact Recruiter Snapshot table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <p
                className="v3-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em]"
                style={{ color: 'var(--v3-primary)' }}
              >
                Gandhi Fellow &middot; Public Health Data &amp; Full-Stack Engineer
              </p>

              <h1 className="v3-display v3-hero-h1 font-extrabold tracking-tight">
                {HEADLINE_SEGMENTS.map((word, idx) => (
                  <span
                    key={`${word.text}-${idx}`}
                    className={`v3-split-word mr-[0.26em] ${
                      word.gradient ? 'v3-text-gradient' : ''
                    }`}
                    style={{
                      animationDelay: `${idx * 42}ms`,
                      color: word.gradient ? undefined : 'var(--v3-ink)',
                    }}
                  >
                    {word.text}
                  </span>
                ))}
              </h1>

              <p
                className="text-base sm:text-lg leading-relaxed max-w-[64ch]"
                style={{ color: 'var(--v3-ink-2)' }}
              >
                I&rsquo;m <strong style={{ color: 'var(--v3-ink)' }}>Aditya Pandey</strong> — an
                engineer and data analyst working across{' '}
                <strong style={{ color: 'var(--v3-primary)' }}>public health systems</strong>,{' '}
                <strong style={{ color: 'var(--v3-ink)' }}>production full-stack apps</strong>, and{' '}
                <strong style={{ color: 'var(--v3-accent)' }}>applied clinical AI</strong> in Bihar.
              </p>
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <V3Magnetic>
                <Link
                  href={v3Href('/work')}
                  className="v3-btn-primary inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 text-sm"
                >
                  <span>Explore 10 Systems</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </V3Magnetic>

              <V3Magnetic>
                <Link
                  href={v3Href('/health')}
                  className="v3-btn-secondary inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 text-sm"
                >
                  <span>Health Field Ledger</span>
                </Link>
              </V3Magnetic>

              <Link
                href={v3Href('/#dispatch')}
                className="v3-mono inline-flex min-h-[44px] items-center px-2.5 text-xs font-semibold uppercase tracking-wider transition-colors hover:underline"
                style={{ color: 'var(--v3-ink-2)' }}
              >
                Get in touch &rarr;
              </Link>
            </div>
          </div>

          {/* Right Column: V2-style Compact Recruiter Snapshot Table (dl rows) */}
          <aside
            data-testid="v3-recruiter-snapshot"
            aria-label="Recruiter snapshot"
            className="hidden lg:flex lg:col-span-5 flex-col justify-between v3-card overflow-hidden"
          >
            <div>
              <div
                className="flex items-center justify-between px-5 py-3.5"
                style={{
                  backgroundColor: 'var(--v3-bg-3)',
                  borderBottom: '1px solid var(--v3-line)',
                }}
              >
                <div>
                  <p
                    className="v3-mono text-[10px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: 'var(--v3-primary)' }}
                  >
                    Recruiter Snapshot
                  </p>
                  <h2 className="v3-display text-base font-bold" style={{ color: 'var(--v3-ink)' }}>
                    Aditya Pandey &middot; At a Glance
                  </h2>
                </div>
                <span
                  className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.12em]"
                  style={{ color: 'var(--v3-primary)' }}
                >
                  Open to Roles
                </span>
              </div>

              <dl className="divide-y" style={{ borderColor: 'var(--v3-line)' }}>
                {SNAPSHOT_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[118px_1fr] items-baseline gap-3 px-5 py-3 text-xs sm:text-[13px]"
                    style={{ borderColor: 'var(--v3-line)' }}
                  >
                    <dt
                      className="v3-mono text-[10.5px] font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--v3-ink-3)' }}
                    >
                      {row.label}
                    </dt>
                    <dd className="font-semibold leading-snug" style={{ color: 'var(--v3-ink)' }}>
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div
              className="grid grid-cols-2 divide-x"
              style={{
                backgroundColor: 'var(--v3-bg-3)',
                borderTop: '1px solid var(--v3-line)',
                borderColor: 'var(--v3-line)',
              }}
            >
              <Link
                href={v3Href('/work')}
                className="v3-mono flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-semibold transition-colors hover:opacity-80"
                style={{ color: 'var(--v3-primary)', borderColor: 'var(--v3-line)' }}
              >
                <span>All 10 Projects</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={v3Href('/health')}
                className="v3-mono flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-semibold transition-colors hover:opacity-80"
                style={{ color: 'var(--v3-ink)', borderColor: 'var(--v3-line)' }}
              >
                <span>Health Ledger</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>

        {/* V2-style Numbered 4-Card KPI Strip (Hidden on mobile for clean phone-first arrival) */}
        <div
          data-testid="v3-hero-kpis"
          className="hidden md:grid md:grid-cols-4 gap-4"
        >
          {HERO_KPIS.map((kpi) => (
            <div
              key={kpi.num}
              className={`rounded-2xl p-5 flex flex-col justify-between gap-2 transition-colors ${
                kpi.accent ? 'v3-anchor-panel' : 'v3-card'
              }`}
            >
              <div className="flex items-center justify-between v3-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]">
                <span
                  style={{
                    color: kpi.accent ? 'var(--v3-anchor-accent)' : 'var(--v3-primary)',
                  }}
                >
                  {kpi.num} &middot; {kpi.tag}
                </span>
              </div>
              <div
                className="v3-display text-3xl sm:text-4xl font-extrabold tabular-nums tracking-tight leading-none"
                style={{
                  color: kpi.accent ? 'var(--v3-anchor-ink)' : 'var(--v3-ink)',
                }}
              >
                {kpi.value}
              </div>
              <div>
                <div
                  className="text-xs sm:text-sm font-bold"
                  style={{
                    color: kpi.accent ? 'var(--v3-anchor-ink)' : 'var(--v3-ink)',
                  }}
                >
                  {kpi.label}
                </div>
                <div
                  className="text-[11px] leading-snug mt-0.5"
                  style={{
                    color: kpi.accent ? 'var(--v3-anchor-ink-2)' : 'var(--v3-ink-3)',
                  }}
                >
                  {kpi.note}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
