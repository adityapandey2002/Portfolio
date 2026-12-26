'use client';

import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { profile } from '@/lib/data/profile';

type ReadingLens = 'all' | 'field' | 'data' | 'engineering';

const LENSES: { id: ReadingLens; label: string; note: string }[] = [
  {
    id: 'all',
    label: 'Full Story',
    note: 'Click any focus lens to spotlight relevant work across the dossier.',
  },
  {
    id: 'field',
    label: 'Field Reality',
    note: '700+ ASHA workers trained, 154 sub-centres audited, 16,582 KM logged across Araria & Muzaffarpur.',
  },
  {
    id: 'data',
    label: 'Data Pipelines',
    note: '253-column VHSND cleaning pipeline, 37 cross-field validation rules, and weekly district MIS.',
  },
  {
    id: 'engineering',
    label: 'Full-Stack & AI',
    note: 'Live D2C commerce (biharkaswaad.in), civic hospital portal, offline maternal PWA, and clinical AI scribe.',
  },
];

const DOSSIER_ROWS = [
  { k: 'Fellowship Title', v: 'Gandhi Fellow · Health Systems Strengthening' },
  { k: 'Deploying Organization', v: 'Piramal Foundation (Bihar)' },
  { k: 'Academic Foundation', v: 'MCA · MA Political Science · BSc Mathematics' },
  { k: 'Coordinates', v: '26.14°N, 87.47°E · Araria (prior: Muzaffarpur)' },
] as const;

const CORE_DISCIPLINES = [
  'Public Health Data Engineering (ODK · Python · SQL)',
  'Full-Stack Web Systems (Next.js · Node · MySQL)',
  'Applied Clinical AI & Offline-First PWAs',
  'Frontline Training, NQAS Audits & District MIS',
] as const;

export function V3About() {
  const [lens, setLens] = useState<ReadingLens>('all');
  const activeLens = LENSES.find((item) => item.id === lens) ?? LENSES[0];

  const markStyle = (group: Exclude<ReadingLens, 'all'>) => {
    const active = lens === group;
    return {
      backgroundColor: active ? 'var(--v3-primary-soft)' : 'transparent',
      color: active ? 'var(--v3-primary)' : 'var(--v3-ink)',
      borderBottom: active ? '1.5px solid var(--v3-primary)' : '1px dashed var(--v3-line-strong)',
      padding: active ? '1px 5px' : '0 1px',
      borderRadius: active ? '6px' : '0px',
      transition: 'all 180ms ease',
      fontWeight: 600,
    } as const;
  };

  return (
    <section id="about" className="v3-section">
      <div className="v3-container space-y-8">
        {/* Section Heading + Compact Reading Lens Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span
              className="v3-mono text-[11px] font-semibold uppercase tracking-[0.18em] block"
              style={{ color: 'var(--v3-primary)' }}
            >
              Profile Dossier
            </span>
            <h2
              className="v3-display v3-section-h2 font-bold tracking-tight"
              style={{ color: 'var(--v3-ink)' }}
            >
              Field-First Engineering &amp; Public Health Data
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Reading highlight lens"
          >
            {LENSES.map((item) => {
              const selected = lens === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-active={selected ? 'true' : 'false'}
                  onClick={() => setLens(item.id)}
                  className="v3-filter-chip"
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* V2-style Balanced items-stretch 7/5 Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 7 cols: Narrative + Deployment / Hometown Sub-Blocks + Quote */}
          <div className="lg:col-span-7 v3-card p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              {lens !== 'all' && (
                <div
                  className="v3-mono rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    color: 'var(--v3-ink-2)',
                    border: '1px solid var(--v3-line)',
                  }}
                >
                  <span style={{ color: 'var(--v3-primary)' }} className="font-semibold">
                    {activeLens.label}:
                  </span>{' '}
                  {activeLens.note}
                </div>
              )}

              <div
                className="space-y-4 text-sm sm:text-base leading-relaxed"
                style={{ color: 'var(--v3-ink-2)' }}
              >
                <p>
                  I&rsquo;m a{' '}
                  <button type="button" onClick={() => setLens('field')} style={markStyle('field')}>
                    public health data professional
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => setLens('engineering')}
                    style={markStyle('engineering')}
                  >
                    full-stack developer
                  </button>{' '}
                  serving as a{' '}
                  <button type="button" onClick={() => setLens('field')} style={markStyle('field')}>
                    Gandhi Fellow with Piramal Foundation
                  </button>{' '}
                  in Bihar. My day starts in the field — working beside ASHA workers, ANMs, PHC/CHC
                  staff, and district officers — and finishes with{' '}
                  <button type="button" onClick={() => setLens('data')} style={markStyle('data')}>
                    Python scripts, SQL queries, and deterministic cleaning pipelines
                  </button>{' '}
                  that turn raw registers into review-ready decisions.
                </p>

                <p>
                  Across the full lifecycle — from{' '}
                  <button type="button" onClick={() => setLens('data')} style={markStyle('data')}>
                    ODK Collect &amp; ODK Central
                  </button>{' '}
                  forms in rural sub-centres to{' '}
                  <button
                    type="button"
                    onClick={() => setLens('engineering')}
                    style={markStyle('engineering')}
                  >
                    production commerce, civic hospital portals, offline PWAs, and clinical AI tools
                  </button>{' '}
                  — I build systems that hold up when connectivity drops and scrutiny rises.
                </p>
              </div>

              {/* V2-style Deployment Base / Native Hometown Sub-Blocks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div
                  className="rounded-xl p-4 space-y-1"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    border: '1px solid var(--v3-line)',
                  }}
                >
                  <div
                    className="v3-mono flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
                    style={{ color: 'var(--v3-primary)' }}
                  >
                    <MapPin className="h-3 w-3" />
                    <span>Current Deployment Base</span>
                  </div>
                  <div className="text-sm font-bold" style={{ color: 'var(--v3-ink)' }}>
                    Araria, Bihar
                  </div>
                  <div className="text-xs" style={{ color: 'var(--v3-ink-3)' }}>
                    Transferred from Muzaffarpur (16 prior blocks + 9 current)
                  </div>
                </div>

                <div
                  className="rounded-xl p-4 space-y-1"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    border: '1px solid var(--v3-line)',
                  }}
                >
                  <div
                    className="v3-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                    style={{ color: 'var(--v3-accent)' }}
                  >
                    Native Hometown
                  </div>
                  <div className="text-sm font-bold" style={{ color: 'var(--v3-ink)' }}>
                    Pratapgarh, Uttar Pradesh
                  </div>
                  <div className="text-xs" style={{ color: 'var(--v3-ink-3)' }}>
                    Open to remote, hybrid &amp; pan-India roles
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <blockquote
                className="rounded-xl px-4 py-3.5 space-y-1.5"
                style={{
                  backgroundColor: 'var(--v3-bg)',
                  border: '1px solid var(--v3-line)',
                }}
              >
                <p
                  className="v3-serif italic text-sm sm:text-[15px] leading-relaxed"
                  style={{ color: 'var(--v3-ink)' }}
                >
                  &ldquo;{profile.fieldQuote}&rdquo;
                </p>
                <footer className="v3-mono text-[11px]" style={{ color: 'var(--v3-primary)' }}>
                  {profile.fieldAuthor}
                </footer>
              </blockquote>

              <div
                className="v3-mono text-[11px] pt-3"
                style={{ borderTop: '1px solid var(--v3-line)', color: 'var(--v3-ink-3)' }}
              >
                Python &middot; SQL &middot; ODK Central &middot; Next.js &middot; Node.js &middot; MySQL &middot; Clinical AI &middot; Playwright E2E
              </div>
            </div>
          </div>

          {/* Right 5 cols: V2-style Structured Identity Dossier Card */}
          <aside className="lg:col-span-5 v3-card overflow-hidden flex flex-col justify-between">
            <div>
              <div
                className="flex items-center justify-between px-6 py-4"
                style={{
                  backgroundColor: 'var(--v3-bg-3)',
                  borderBottom: '1px solid var(--v3-line)',
                }}
              >
                <h3 className="v3-display text-base font-bold" style={{ color: 'var(--v3-ink)' }}>
                  Identity Dossier
                </h3>
                <span className="v3-mono text-[10.5px]" style={{ color: 'var(--v3-ink-3)' }}>
                  Verified Record
                </span>
              </div>

              <dl className="divide-y" style={{ borderColor: 'var(--v3-line)' }}>
                {DOSSIER_ROWS.map((row) => (
                  <div
                    key={row.k}
                    className="px-6 py-3 space-y-0.5"
                    style={{ borderColor: 'var(--v3-line)' }}
                  >
                    <dt
                      className="v3-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                      style={{ color: 'var(--v3-ink-3)' }}
                    >
                      {row.k}
                    </dt>
                    <dd className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--v3-ink)' }}>
                      {row.v}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="px-6 py-4 space-y-2" style={{ borderTop: '1px solid var(--v3-line)' }}>
                <div
                  className="v3-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: 'var(--v3-ink-3)' }}
                >
                  Core Disciplines
                </div>
                <ul className="space-y-1.5 text-xs sm:text-[13px]" style={{ color: 'var(--v3-ink-2)' }}>
                  {CORE_DISCIPLINES.map((disc) => (
                    <li key={disc} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--v3-primary)' }}
                        aria-hidden="true"
                      />
                      <span>{disc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div
              className="grid grid-cols-3 divide-x"
              style={{
                backgroundColor: 'var(--v3-bg-3)',
                borderTop: '1px solid var(--v3-line)',
                borderColor: 'var(--v3-line)',
              }}
            >
              {profile.mapStats.map((stat) => (
                <div
                  key={stat.id}
                  className="px-3 py-3.5 text-center"
                  style={{ borderColor: 'var(--v3-line)' }}
                >
                  <div
                    className="v3-display text-lg font-extrabold tabular-nums leading-tight"
                    style={{ color: 'var(--v3-primary)' }}
                  >
                    {stat.value}
                    {stat.suffix}
                  </div>
                  <div className="text-[10px] font-medium mt-0.5" style={{ color: 'var(--v3-ink-3)' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
