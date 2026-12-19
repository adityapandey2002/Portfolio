'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flower2,
  Gauge,
  MapPin,
  Pause,
  Play,
} from 'lucide-react';
import { PILLAR_LAYERS, type PillarLayer } from '@/lib/data/pillars';
import { profile } from '@/lib/data/profile';
import { v3Href } from '@/v3/lib/routes';
import { V3FieldMap } from '@/v3/components/health/V3FieldMap';
import { V3DistrictVisitMap } from '@/v3/components/health/V3DistrictVisitMap';
import { V3FieldTourModal } from '@/v3/components/health/V3FieldTourModal';
import { V3FieldDayShowcase } from '@/v3/components/health/V3FieldDayShowcase';
import { V3HealthcarePanel } from '@/v3/components/health/V3HealthcarePanel';
import { V3SectionJumpNav, type V3JumpSection } from '@/v3/components/V3SectionJumpNav';

const HEALTH_SECTIONS: readonly V3JumpSection[] = [
  { id: 'field', num: '01', label: 'Overview' },
  { id: 'metrics-ledger', num: '02', label: 'Metrics' },
  { id: 'day-in-field', num: '03', label: 'Day in Field' },
  { id: 'strengthening', num: '04', label: 'Field Work' },
  { id: 'outcomes', num: '05', label: 'Outcomes' },
  { id: 'work-domains', num: '06', label: 'Where We Work' },
  { id: 'who-pillars', num: '07', label: 'WHO 6 Pillars' },
  { id: 'coverage', num: '08', label: 'Map & Live' },
  { id: 'field-mind', num: '09', label: 'Field Mind' },
  { id: 'diagnostics', num: '10', label: 'Status' },
] as const;

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const STRENGTHENING_WORK = [
  {
    num: '01',
    title: 'M-ASHA Digital Rollout',
    desc: 'Hands-on training and field handholding for 700+ ASHA workers on mobile reporting workflows.',
  },
  {
    num: '02',
    title: 'Clinical Skills Refresher',
    desc: 'Co-delivered 185-hour maternal-newborn clinical refresher for 12 Staff Nurses and 4 Medical Officers.',
  },
  {
    num: '03',
    title: 'NQAS Facility Audits',
    desc: 'Assessed 154 Sub-Centres and PHCs against national quality checklists and action plans.',
  },
  {
    num: '04',
    title: 'VHSND & PMSMA QC',
    desc: 'Monitored 100+ outreach sessions, catching data gaps and register mismatches early.',
  },
  {
    num: '05',
    title: 'High-Risk Pregnancy Tracking',
    desc: 'Supported 15-day escalation loops from village identification to FRU delivery readiness.',
  },
  {
    num: '06',
    title: 'ODK Central Data Pipelines',
    desc: 'Automated weekly Python cleaning scripts reconciling 253-column field exports with MIS.',
  },
  {
    num: '07',
    title: 'DHSMRM Review Decks',
    desc: 'Synthesized monthly block trends into concise, decision-ready briefing decks for district officers.',
  },
  {
    num: '08',
    title: 'Araria District Transition',
    desc: 'Extended proven Muzaffarpur playbooks to Sadar Hospital Araria and 9 new operational blocks.',
  },
] as const;

const DOMAIN_META: Record<
  string,
  { accent: string; short: string; carePath: [string, string, string]; focusTags: string[] }
> = {
  'domain-mch': {
    accent: 'var(--v3-primary)',
    short: 'MNCH',
    carePath: ['ASHA / VHSND', 'PMSMA & PHC', 'Sadar Hospital Araria'],
    focusTags: ['High-Risk Pregnancy Tracking', 'M-ASHA Mentoring', 'Labor Room Readiness', 'Immunization QC'],
  },
  'domain-nutrition': {
    accent: 'var(--v3-accent)',
    short: 'Nutrition',
    carePath: ['Anganwadi & VHSND', 'Growth Monitoring', 'Block MIS Review'],
    focusTags: ['VHSND Data Quality', 'Godbharai & Annaprashan', 'Supplementary Feeding', 'Child Growth Audits'],
  },
  'domain-repro': {
    accent: 'var(--v3-indigo)',
    short: 'RMNCHA+',
    carePath: ['Community Outreach', 'SHC / HWC Counseling', 'Block CHC Support'],
    focusTags: ['Family Planning Pakhwara', 'Adolescent Wellness', 'FPLMIS Inventory', 'Facility Counseling'],
  },
  'domain-communicable': {
    accent: 'var(--v3-cyan)',
    short: 'Surveillance',
    carePath: ['Village Detection', 'ODK / HMIS Reporting', 'District Rapid Response'],
    focusTags: ['Early Signal Reporting', 'Register Reconciliation', 'Block Surveillance', 'DHSMRM Escalation'],
  },
  'domain-emergency': {
    accent: 'var(--v3-rose)',
    short: 'Emergency',
    carePath: ['FRU Triage', 'CHC Stabilization', 'District Hospital Referral'],
    focusTags: ['FRU Strengthening', 'Emergency Referral Loop', 'Clinical Skills Refresher', 'Equipment Readiness'],
  },
};

const WHO_ACCENTS = [
  'var(--v3-primary)',
  'var(--v3-cyan)',
  'var(--v3-accent)',
  'var(--v3-indigo)',
  'var(--v3-rose)',
  'var(--v3-primary)',
] as const;

const OPERATIONAL_STATUS = [
  {
    name: 'M-ASHA Rollout',
    detail: 'Araria & Muzaffarpur ASHA capacity building and field handholding',
    status: 'Operational',
    active: true,
  },
  {
    name: 'ODK Central Sync',
    detail: 'VHSND & PMSMA offline intake reconciled against block registers',
    status: 'Operational',
    active: true,
  },
  {
    name: 'MIS Reporting',
    detail: 'Weekly Python QC scripts & monthly DHSMRM review decks',
    status: 'Operational',
    active: true,
  },
  {
    name: 'Medicine Forecasting',
    detail: 'Essential drug & equipment readiness across 9 Araria blocks',
    status: 'In Progress',
    active: false,
  },
] as const;

const TRAINING = [
  {
    icon: Compass,
    title: 'CBCT & Leadership Workshop — Hajipur',
    lead: 'Participated in ',
    strong: 'Cognitively-Based Compassion Training (CBCT)',
    tail: ' with the fellowship cohort — and supported the same training being delivered to others, strengthening facilitation, empathy-led problem solving, and field leadership.',
    meta: 'Fellowship Training · Facilitation · Hajipur',
  },
  {
    icon: Flower2,
    title: '10-Day Silent Vipassana — Dhamma Vaishali',
    lead: 'Sat a ',
    strong: '10-day Vipassana meditation course',
    tail: ' at Dhamma Vaishali — discipline, stillness, and sustained focus that carries straight into long field days and demanding engineering sessions.',
    meta: 'Meditation · Discipline · Bihar',
  },
] as const;

const TARGET_KM = 16582;
const DIAL_MAX = 20000;
const ARC_LENGTH = 235.6;

function CompactOdometerCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [km, setKm] = useState(TARGET_KM);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setKm(TARGET_KM);
      return;
    }

    let raf = 0;
    const startTime = performance.now();
    const duration = 1200;
    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setKm(Math.round(TARGET_KM * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started]);

  const ratio = Math.min(1, km / DIAL_MAX);
  const dashOffset = ARC_LENGTH * (1 - ratio);
  const needleAngle = -90 + ratio * 180;

  return (
    <div
      ref={cardRef}
      data-testid="v3-compact-field-odometer"
      className="v3-card p-6 flex flex-col justify-between gap-4"
    >
      <div className="space-y-2">
        <div
          className="flex items-center justify-between pb-3"
          style={{ borderBottom: '1px solid var(--v3-line)' }}
        >
          <span
            className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: 'var(--v3-primary)' }}
          >
            Metric 04 &middot; Field Odometer
          </span>
          <Gauge className="h-4 w-4" style={{ color: 'var(--v3-accent)' }} aria-hidden="true" />
        </div>

        <div className="flex flex-col items-center pt-1">
          <svg
            viewBox="0 0 200 118"
            className="w-full max-w-[210px] overflow-visible"
            role="img"
            aria-label="Field travel odometer showing 16,582 kilometers logged across 25 Bihar blocks"
          >
            <path
              d="M 25 100 A 75 75 0 0 1 175 100"
              fill="none"
              stroke="var(--v3-line-strong)"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <path
              d="M 25 100 A 75 75 0 0 1 175 100"
              fill="none"
              stroke="var(--v3-primary)"
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={ARC_LENGTH}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 150ms linear' }}
            />
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const deg = -180 + frac * 180;
              const rad = (deg * Math.PI) / 180;
              const x1 = 100 + Math.cos(rad) * 62;
              const y1 = 100 + Math.sin(rad) * 62;
              const x2 = 100 + Math.cos(rad) * 55;
              const y2 = 100 + Math.sin(rad) * 55;
              return (
                <line
                  key={frac}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="var(--v3-ink-3)"
                  strokeWidth="1.8"
                />
              );
            })}
            <g transform={`translate(100 100) rotate(${needleAngle})`}>
              <line
                x1="0"
                y1="4"
                x2="0"
                y2="-58"
                stroke="var(--v3-accent)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <circle cx="0" cy="0" r="5.5" fill="var(--v3-primary)" />
            </g>
            <text x="16" y="114" fill="var(--v3-ink-3)" fontSize="9" fontFamily="var(--v3-font-mono)">
              0
            </text>
            <text x="164" y="114" fill="var(--v3-ink-3)" fontSize="9" fontFamily="var(--v3-font-mono)">
              20k
            </text>
          </svg>

          <div className="-mt-1 text-center">
            <div
              className="v3-display text-3xl sm:text-4xl font-extrabold tabular-nums leading-none"
              style={{ color: 'var(--v3-ink)' }}
            >
              {km.toLocaleString('en-IN')}{' '}
              <span className="v3-mono text-sm font-bold" style={{ color: 'var(--v3-primary)' }}>
                KM
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
              Motorcycle &amp; transit visits across Araria (9) and Muzaffarpur (16) blocks.
            </p>
          </div>
        </div>
      </div>

      <div
        className="pt-3 flex items-center justify-between v3-mono text-[10.5px] font-semibold"
        style={{ borderTop: '1px solid var(--v3-line)', color: 'var(--v3-ink-3)' }}
      >
        <span>25 Blocks Covered</span>
        <span style={{ color: 'var(--v3-primary)' }}>Jul 2025 – Present</span>
      </div>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: string;
}) {
  return (
    <div className="space-y-1.5">
      <span
        className="v3-mono block text-[11px] font-semibold uppercase tracking-[0.18em]"
        style={{ color: 'var(--v3-primary)' }}
      >
        {eyebrow}
      </span>
      <h2
        className="v3-display v3-section-h2 font-bold tracking-tight"
        style={{ color: 'var(--v3-ink)' }}
      >
        {title}
      </h2>
      {sub && (
        <p className="max-w-2xl text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
          {sub}
        </p>
      )}
    </div>
  );
}

export function V3HealthLedger() {
  const [tourOpen, setTourOpen] = useState(false);
  const [dayInFieldOpen, setDayInFieldOpen] = useState(false);
  const [activeDomain, setActiveDomain] = useState(0);
  const [domainAutoPlay, setDomainAutoPlay] = useState(true);
  const [expandedWhoIds, setExpandedWhoIds] = useState<string[]>(['so-delivery', 'so-hrh']);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#day-in-field') {
      setDayInFieldOpen(true);
    }
  }, []);

  const openDayInFieldAndScroll = () => {
    setDayInFieldOpen(true);
    window.requestAnimationFrame(() => {
      const el = document.getElementById('day-in-field');
      if (!el) return;
      const isDesktop = window.innerWidth >= 768;
      const stickyOffset = isDesktop ? 96 : 86;
      const top = Math.max(
        0,
        el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - stickyOffset,
      );
      window.scrollTo({ top, behavior: 'smooth' });
    });
  };

  const layers = useMemo(() => {
    const map = {} as Record<string, PillarLayer>;
    for (const layer of PILLAR_LAYERS) map[layer.id] = layer;
    return map;
  }, []);

  const outcomeItems = layers.outcomes?.items ?? [];
  const domainItems = layers.domains?.items ?? [];
  const systemItems = layers['system-outcomes']?.items ?? [];
  const selectedDomain = domainItems[activeDomain] ?? domainItems[0];
  const selectedDomainMeta = selectedDomain ? DOMAIN_META[selectedDomain.id] : undefined;

  useEffect(() => {
    if (!domainAutoPlay || domainItems.length === 0) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveDomain((prev) => (prev + 1) % domainItems.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [domainAutoPlay, domainItems.length]);

  const toggleWhoCard = (id: string) => {
    setExpandedWhoIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const allWhoExpanded =
    systemItems.length > 0 && expandedWhoIds.length === systemItems.length;

  const toggleAllWho = () => {
    if (allWhoExpanded) {
      setExpandedWhoIds([]);
    } else {
      setExpandedWhoIds(systemItems.map((s) => s.id));
    }
  };

  return (
    <div className="relative pb-16">
      {/* Sticky Section Accessibility Jump Nav (Docked Flush to Top Bar) */}
      <V3SectionJumpNav
        sections={HEALTH_SECTIONS}
        ariaLabel="Jump to a health section"
        layoutId="v3-health-jump-active"
        testId="v3-health-jump-nav"
        onSelectSection={(id) => {
          if (id === 'day-in-field') setDayInFieldOpen(true);
        }}
      />

      <div className="v3-container pt-8 sm:pt-11 space-y-16 sm:space-y-20">
        {/* 01. V2-style Hero Split (7/5 items-stretch with documentary photo & primary quote) */}
        <section id="field" className="space-y-6 scroll-mt-32">
          <div className="flex flex-wrap items-center justify-between gap-2 v3-mono text-[11px]">
            <span className="font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--v3-primary)' }}>
              Gandhi Fellowship &middot; Public Health Systems
            </span>
            <span
              data-testid="v3-araria-posting-badge"
              className="font-semibold"
              style={{ color: 'var(--v3-ink-2)' }}
            >
              Current Posting: Araria, Bihar &middot; Transferred from Muzaffarpur
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 7 cols */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <h1
                  className="v3-display v3-health-h1 font-extrabold tracking-tight"
                  style={{ color: 'var(--v3-ink)' }}
                >
                  The fellowship, <span className="v3-text-gradient">on vitals</span>
                </h1>
                <p
                  className="max-w-[62ch] text-sm sm:text-base leading-relaxed"
                  style={{ color: 'var(--v3-ink-2)' }}
                >
                  Health-system strengthening across North Bihar with Piramal Foundation — currently
                  serving in <strong style={{ color: 'var(--v3-ink)' }}>Araria</strong> (transferred
                  from Muzaffarpur), treating every field indicator like patient data.
                </p>
              </div>

              <blockquote className="v3-card p-5 sm:p-6 space-y-2.5">
                <p
                  className="v3-serif italic text-base sm:text-lg leading-relaxed"
                  style={{ color: 'var(--v3-ink)' }}
                >
                  &ldquo;{profile.fieldQuote}&rdquo;
                </p>
                <footer
                  className="v3-mono text-[11px] uppercase tracking-[0.14em]"
                  style={{ color: 'var(--v3-primary)' }}
                >
                  &mdash; Aditya Pandey &middot; Araria &amp; Muzaffarpur, Bihar
                </footer>
              </blockquote>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={openDayInFieldAndScroll}
                  data-testid="v3-watch-field-tour"
                  className="v3-btn-primary inline-flex min-h-[42px] items-center gap-2 px-4 text-xs sm:text-sm"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Watch a Day in the Field</span>
                </button>
                <Link
                  href={v3Href('/work')}
                  className="v3-btn-secondary inline-flex min-h-[42px] items-center gap-2 px-4 text-xs sm:text-sm"
                >
                  <span>Health Tech Builds</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right 5 cols: Editorial documentary photo with caption bar */}
            <div className="lg:col-span-5 v3-card overflow-hidden flex flex-col">
              <div className="relative flex-1 min-h-[260px]" style={{ backgroundColor: 'var(--v3-bg-3)' }}>
                <img
                  src="/work/bihar-field-editorial.jpg"
                  alt="North Bihar public health field visit"
                  className="h-full w-full object-cover"
                />
              </div>
              <div
                className="px-4 py-3 flex items-center justify-between gap-2 v3-mono text-[10.5px]"
                style={{
                  backgroundColor: 'var(--v3-bg-3)',
                  borderTop: '1px solid var(--v3-line)',
                  color: 'var(--v3-ink-2)',
                }}
              >
                <span className="font-semibold" style={{ color: 'var(--v3-ink)' }}>
                  North Bihar Field Context
                </span>
                <span>25 Blocks &middot; 2 Districts</span>
              </div>
            </div>
          </div>
        </section>

        {/* 02. V2-style Primary Field Metrics Ledger (Balanced 3×2 Grid) */}
        <section id="metrics-ledger" className="space-y-6 scroll-mt-32">
          <SectionHeading
            eyebrow="02 · Verified Field Ledger"
            title="Primary Field Metrics"
            sub="Every number reconciled directly from training logs, ODK submissions, and facility assessments."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {/* Metric 01 */}
            <div className="v3-card p-6 flex flex-col justify-between gap-5">
              <div
                className="pb-3 v3-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
                style={{ borderBottom: '1px solid var(--v3-line)', color: 'var(--v3-primary)' }}
              >
                Metric 01 &middot; Frontline Capacity
              </div>
              <div className="space-y-1.5">
                <div className="v3-display text-4xl sm:text-5xl font-extrabold tabular-nums" style={{ color: 'var(--v3-ink)' }}>
                  700+
                </div>
                <h3 className="v3-display text-base font-bold" style={{ color: 'var(--v3-ink)' }}>
                  ASHA Workers Mentored
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                  Hands-on M-ASHA mobile reporting support, maternal counseling refreshers, and
                  on-site problem solving across block meetings.
                </p>
              </div>
              <div className="v3-mono text-[10.5px] pt-3" style={{ borderTop: '1px solid var(--v3-line)', color: 'var(--v3-ink-3)' }}>
                Field Trainings &middot; Hands-on
              </div>
            </div>

            {/* Metric 02 */}
            <div className="v3-card p-6 flex flex-col justify-between gap-5">
              <div
                className="pb-3 v3-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
                style={{ borderBottom: '1px solid var(--v3-line)', color: 'var(--v3-primary)' }}
              >
                Metric 02 &middot; Clinical Mentorship
              </div>
              <div className="space-y-1.5">
                <div className="v3-display text-4xl sm:text-5xl font-extrabold tabular-nums" style={{ color: 'var(--v3-ink)' }}>
                  185-hr
                </div>
                <h3 className="v3-display text-base font-bold" style={{ color: 'var(--v3-ink)' }}>
                  Clinical Skills Refresher
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                  Co-facilitated maternal &amp; newborn care refresher sessions with 12 Staff Nurses
                  and 4 Medical Officers.
                </p>
              </div>
              <div className="v3-mono text-[10.5px] pt-3" style={{ borderTop: '1px solid var(--v3-line)', color: 'var(--v3-ink-3)' }}>
                12 Nurses &middot; 4 Doctors
              </div>
            </div>

            {/* Metric 03 */}
            <div className="v3-card p-6 flex flex-col justify-between gap-5">
              <div
                className="pb-3 v3-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
                style={{ borderBottom: '1px solid var(--v3-line)', color: 'var(--v3-primary)' }}
              >
                Metric 03 &middot; Facility Quality
              </div>
              <div className="space-y-1.5">
                <div className="v3-display text-4xl sm:text-5xl font-extrabold tabular-nums" style={{ color: 'var(--v3-ink)' }}>
                  154
                </div>
                <h3 className="v3-display text-base font-bold" style={{ color: 'var(--v3-ink)' }}>
                  Sub-Centres Audited
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                  Structured NQAS readiness audits covering infection control, essential drugs,
                  labor rooms, and register reconciliation.
                </p>
              </div>
              <div className="v3-mono text-[10.5px] pt-3" style={{ borderTop: '1px solid var(--v3-line)', color: 'var(--v3-ink-3)' }}>
                NQAS Compliance Audits
              </div>
            </div>

            {/* Metric 04: Compact Analog Field Odometer (16,582 KM) */}
            <CompactOdometerCard />

            {/* Metric 05: Spans 2 cols — High-contrast inverted anchor card */}
            <div className="md:col-span-2 v3-anchor-panel rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div
                  className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: 'var(--v3-anchor-accent)' }}
                >
                  Metric 05 &middot; Data Infrastructure
                </div>
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <div
                    className="v3-display text-4xl sm:text-5xl font-extrabold tabular-nums"
                    style={{ color: 'var(--v3-anchor-ink)' }}
                  >
                    118k+
                  </div>
                  <div
                    className="v3-display text-xl sm:text-2xl font-bold"
                    style={{ color: 'var(--v3-anchor-accent)' }}
                  >
                    Validated Records
                  </div>
                </div>
                <p
                  className="text-sm leading-relaxed max-w-[62ch]"
                  style={{ color: 'var(--v3-anchor-ink-2)' }}
                >
                  ODK Collect &amp; ODK Central pipelines capturing VHSND and PMSMA monitoring
                  visits — scrubbed weekly with 37 deterministic Python contradiction rules before
                  feeding DHSMRM review decks.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { v: '253', l: 'VHSND Columns Validated' },
                  { v: '100+', l: 'Outreach Sessions QC’d' },
                  { v: '37', l: 'Automated Audit Rules' },
                ].map((tile) => (
                  <div
                    key={tile.l}
                    className="rounded-xl p-3.5"
                    style={{
                      backgroundColor: 'var(--v3-anchor-tile)',
                      border: '1px solid var(--v3-anchor-tile-border)',
                    }}
                  >
                    <div
                      className="v3-display text-2xl font-extrabold tabular-nums"
                      style={{ color: 'var(--v3-anchor-accent)' }}
                    >
                      {tile.v}
                    </div>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--v3-anchor-ink-2)' }}>
                      {tile.l}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 03. On-Demand Day in the Field (opens only when user requests it) */}
        <V3FieldDayShowcase
          isOpen={dayInFieldOpen}
          onOpen={() => setDayInFieldOpen(true)}
          onClose={() => setDayInFieldOpen(false)}
          onOpenFullscreen={() => setTourOpen(true)}
        />

        {/* 04. V2-style Health System Strengthening (4×2 / 8-Card Grid) */}
        <section id="strengthening" className="space-y-6 scroll-mt-32">
          <SectionHeading
            eyebrow="04 · Field Practice"
            title="Health System Strengthening"
            sub="Eight recurring workstreams connecting rural outreach sessions in Araria and Muzaffarpur to district decisions."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {STRENGTHENING_WORK.map((card) => (
              <div
                key={card.num}
                className="v3-card p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <span
                    className="v3-mono text-[10.5px] font-bold"
                    style={{ color: 'var(--v3-primary)' }}
                  >
                    {card.num}
                  </span>
                  <h3 className="v3-display text-base font-bold leading-snug" style={{ color: 'var(--v3-ink)' }}>
                    {card.title}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 05. V2-style Outcomes — What We Drive Toward (2-col split: light vs high-contrast anchor) */}
        <section id="outcomes" className="space-y-6 scroll-mt-32">
          <SectionHeading
            eyebrow="05 · Two Outcomes"
            title="What We Drive Toward"
            sub="Two outcome strands anchor every field visit, audit, and data product."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {outcomeItems.map((item, idx) => {
              const Icon = item.icon;
              const isInverted = idx === 1;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-4 ${
                    isInverted ? 'v3-anchor-panel' : 'v3-card'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.16em]"
                      style={{
                        color: isInverted ? 'var(--v3-anchor-accent)' : 'var(--v3-primary)',
                      }}
                    >
                      Outcome 0{idx + 1}
                    </span>
                    <Icon
                      className="h-5 w-5"
                      style={{
                        color: isInverted ? 'var(--v3-anchor-accent)' : 'var(--v3-primary)',
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <h3
                      className="v3-display text-xl sm:text-2xl font-bold"
                      style={{ color: isInverted ? 'var(--v3-anchor-ink)' : 'var(--v3-ink)' }}
                    >
                      {item.label}
                    </h3>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: isInverted ? 'var(--v3-anchor-ink-2)' : 'var(--v3-ink-2)' }}
                    >
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 06. Animated Where We Work (5-Domain Interactive Card Deck + Live Spotlight) */}
        <section id="work-domains" data-testid="v3-work-domains" className="space-y-6 scroll-mt-32">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              eyebrow="06 · Five Work Domains"
              title="Where We Work"
              sub="Priority clinical and community domains across Araria and North Bihar blocks. Select any card or watch the live cycle."
            />

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setDomainAutoPlay((p) => !p)}
                aria-label={domainAutoPlay ? 'Pause domain cycling' : 'Play domain cycling'}
                className="v3-filter-chip"
              >
                {domainAutoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{domainAutoPlay ? 'Auto' : 'Paused'}</span>
              </button>
              <button
                type="button"
                aria-label="Previous work domain"
                onClick={() => {
                  setDomainAutoPlay(false);
                  setActiveDomain((p) => (p - 1 + domainItems.length) % domainItems.length);
                }}
                className="v3-filter-chip !w-[30px] !px-0"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Next work domain"
                onClick={() => {
                  setDomainAutoPlay(false);
                  setActiveDomain((p) => (p + 1) % domainItems.length);
                }}
                className="v3-filter-chip !w-[30px] !px-0"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {domainItems.map((d, idx) => {
              const Icon = d.icon;
              const active = idx === activeDomain;
              const meta = DOMAIN_META[d.id];
              const accent = meta?.accent ?? 'var(--v3-primary)';

              return (
                <motion.button
                  key={d.id}
                  type="button"
                  data-testid={`v3-domain-card-${idx}`}
                  onClick={() => {
                    setDomainAutoPlay(false);
                    setActiveDomain(idx);
                  }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative overflow-hidden rounded-2xl p-4 text-left flex flex-col justify-between gap-3 transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--v3-bg-2)' : 'var(--v3-bg-3)',
                    border: `1.5px solid ${active ? accent : 'var(--v3-line)'}`,
                    boxShadow: active ? 'var(--v3-shadow-md)' : 'none',
                  }}
                >
                  <span
                    className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
                    style={{ backgroundColor: accent, opacity: active ? 1 : 0.35 }}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <Icon className="h-4 w-4" style={{ color: accent }} />
                    <span
                      className="v3-mono text-[10px] font-bold"
                      style={{ color: active ? accent : 'var(--v3-ink-4)' }}
                    >
                      0{idx + 1}
                    </span>
                  </div>

                  <div>
                    <div
                      className="v3-mono text-[9.5px] uppercase tracking-[0.14em]"
                      style={{ color: active ? accent : 'var(--v3-ink-4)' }}
                    >
                      {meta?.short ?? `Domain 0${idx + 1}`}
                    </div>
                    <div
                      className="mt-0.5 text-xs sm:text-[13px] font-bold leading-snug"
                      style={{ color: 'var(--v3-ink)' }}
                    >
                      {d.label}
                    </div>
                  </div>

                  <div
                    className="h-[2px] w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--v3-line)' }}
                  >
                    {active && (
                      <motion.span
                        key={`${activeDomain}-${domainAutoPlay}`}
                        className="block h-full rounded-full"
                        style={{ backgroundColor: accent }}
                        initial={{ width: domainAutoPlay ? '0%' : '100%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: domainAutoPlay ? 5.1 : 0.35, ease: 'linear' }}
                      />
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>

          {selectedDomain && (
            <motion.div
              key={selectedDomain.id}
              data-testid="v3-domain-spotlight"
              initial={{ opacity: 0.35, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: EASE }}
              className="v3-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
            >
              <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div
                    className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: selectedDomainMeta?.accent ?? 'var(--v3-primary)' }}
                  >
                    Domain 0{activeDomain + 1} / 0{domainItems.length} &middot; Active Focus
                  </div>
                  <h3 className="v3-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--v3-ink)' }}>
                    {selectedDomain.label}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                    {selectedDomain.desc}
                  </p>
                </div>

                {selectedDomainMeta && (
                  <div className="pt-2 space-y-2">
                    <div className="v3-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--v3-ink-3)' }}>
                      Field-to-Facility Care Pathway
                    </div>
                    <div className="flex flex-wrap items-center gap-2 v3-mono text-[11px] font-semibold">
                      {selectedDomainMeta.carePath.map((tier, tIdx) => (
                        <div key={tier} className="flex items-center gap-2">
                          <span
                            className="rounded-lg px-2.5 py-1"
                            style={{
                              backgroundColor: 'var(--v3-bg-3)',
                              border: '1px solid var(--v3-line-strong)',
                              color: 'var(--v3-ink)',
                            }}
                          >
                            {tier}
                          </span>
                          {tIdx < selectedDomainMeta.carePath.length - 1 && (
                            <span style={{ color: selectedDomainMeta.accent }} aria-hidden="true">
                              &rarr;
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {selectedDomainMeta && (
                <div
                  className="lg:col-span-5 rounded-xl p-5 space-y-3"
                  style={{ backgroundColor: 'var(--v3-bg-3)', border: '1px solid var(--v3-line)' }}
                >
                  <div className="v3-mono text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--v3-ink-3)' }}>
                    On-Ground Focus (Araria &amp; Bihar)
                  </div>
                  <ul className="divide-y" style={{ borderColor: 'var(--v3-line)' }}>
                    {selectedDomainMeta.focusTags.map((tag) => (
                      <li
                        key={tag}
                        className="py-2 flex items-center gap-2.5 text-xs sm:text-[13px] font-medium"
                        style={{ borderColor: 'var(--v3-line)', color: 'var(--v3-ink)' }}
                      >
                        <CheckCircle2
                          className="h-4 w-4 shrink-0"
                          style={{ color: selectedDomainMeta.accent }}
                        />
                        <span>{tag}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </section>

        {/* 07. WHO 6 Building Blocks — Interactive Expandable Cards in V2's 3×2 Grid */}
        <section id="who-pillars" data-testid="v3-who-pillars" className="space-y-6 scroll-mt-32">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              eyebrow="07 · Six System Pillars"
              title="WHO Building Blocks We Strengthen"
              sub="All six WHO health-system pillars presented as structured cards — select any card to inspect ground-level field activities."
            />

            <button
              type="button"
              onClick={toggleAllWho}
              data-testid="v3-who-toggle-all"
              className="v3-filter-chip shrink-0"
            >
              <span>{allWhoExpanded ? 'Collapse All Cards' : 'Expand All 6 Cards'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  allWhoExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
            {systemItems.map((pillar, idx) => {
              const Icon = pillar.icon;
              const accent = WHO_ACCENTS[idx % WHO_ACCENTS.length];
              const isExpanded = expandedWhoIds.includes(pillar.id);

              return (
                <article
                  key={pillar.id}
                  data-testid={`v3-who-card-${idx}`}
                  className="v3-card overflow-hidden flex flex-col justify-between"
                  style={{ borderColor: isExpanded ? accent : 'var(--v3-line-strong)' }}
                >
                  <div className="h-[3px] w-full" style={{ backgroundColor: accent }} />

                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="v3-mono text-[10.5px] font-bold uppercase tracking-[0.14em]"
                        style={{ color: accent }}
                      >
                        WHO 0{idx + 1} / 06
                      </span>
                      <Icon className="h-5 w-5" style={{ color: accent }} />
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="v3-display text-lg sm:text-xl font-bold leading-snug" style={{ color: 'var(--v3-ink)' }}>
                        {pillar.label}
                      </h3>
                      <p className="text-xs sm:text-[13px] leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                        {pillar.desc}
                      </p>
                    </div>

                    {pillar.outcomes && pillar.outcomes.length > 0 && (
                      <div
                        className="grid grid-cols-2 gap-3 pt-3"
                        style={{ borderTop: '1px solid var(--v3-line)' }}
                      >
                        {pillar.outcomes.map((out) => (
                          <div key={out.label} className="space-y-0.5">
                            <div
                              className="v3-display text-xl sm:text-2xl font-extrabold tabular-nums leading-tight"
                              style={{ color: accent }}
                            >
                              {out.value}
                            </div>
                            <div className="text-[10.5px] font-semibold leading-tight" style={{ color: 'var(--v3-ink)' }}>
                              {out.label}
                            </div>
                            {out.foot && (
                              <div className="v3-mono text-[9.5px] leading-tight" style={{ color: 'var(--v3-ink-3)' }}>
                                {out.foot}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <AnimatePresence initial={false}>
                      {isExpanded && pillar.activities && pillar.activities.length > 0 && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div
                            className="pt-3 space-y-2"
                            style={{ borderTop: '1px dashed var(--v3-line-strong)' }}
                          >
                            <div className="v3-mono text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--v3-ink-3)' }}>
                              Field Activities
                            </div>
                            <ul className="space-y-1.5">
                              {pillar.activities.map((act) => (
                                <li
                                  key={act.label}
                                  className="flex items-start gap-2 text-xs leading-snug"
                                  style={{ color: 'var(--v3-ink-2)' }}
                                >
                                  <CheckCircle2
                                    className="h-3.5 w-3.5 shrink-0 mt-0.5"
                                    style={{ color: accent }}
                                  />
                                  <span>
                                    <strong style={{ color: 'var(--v3-ink)' }}>{act.label}</strong>
                                    {act.note && <span> &mdash; {act.note}</span>}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleWhoCard(pillar.id)}
                    aria-expanded={isExpanded}
                    className="w-full px-5 py-3 flex items-center justify-between v3-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] transition-colors"
                    style={{
                      borderTop: '1px solid var(--v3-line)',
                      backgroundColor: isExpanded ? 'var(--v3-primary-soft)' : 'var(--v3-bg-3)',
                      color: isExpanded ? accent : 'var(--v3-ink-2)',
                    }}
                  >
                    <span>
                      {isExpanded
                        ? 'Hide field activities'
                        : `Inspect ${pillar.activities?.length ?? 0} field activities`}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-300 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* 08. Interactive District Maps (Araria 9 / Muzaffarpur 16) + Live India Healthcare Panel */}
        <section id="coverage" className="space-y-6 scroll-mt-32">
          <SectionHeading
            eyebrow="08 · Geographic Footprint & Live Indicators"
            title="District Coverage & Health Data"
            sub="Switch between the active 9-block Araria posting and prior 16-block Muzaffarpur visits, paired with live national health indicators."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6">
              <V3FieldMap />
            </div>
            <div className="lg:col-span-6 v3-card p-5 sm:p-6 flex flex-col justify-center">
              <V3DistrictVisitMap />
            </div>
          </div>

          <div className="v3-card overflow-hidden">
            <V3HealthcarePanel />
          </div>
        </section>

        {/* 09. V2-style Field Mind (2-Col Split) */}
        <section id="field-mind" className="space-y-6 scroll-mt-32">
          <SectionHeading
            eyebrow="09 · Field Mind"
            title="What Keeps the Field Steady"
            sub="The weeks are full days. These are the practices that make long-term public health work hold."
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {TRAINING.map((t) => {
              const Icon = t.icon;
              return (
                <div
                  key={t.title}
                  className="v3-card p-6 sm:p-7 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3.5">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                        style={{ backgroundColor: 'var(--v3-primary-soft)', color: 'var(--v3-primary)' }}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="v3-display text-lg font-bold leading-snug" style={{ color: 'var(--v3-ink)' }}>
                        {t.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                      {t.lead}
                      <strong style={{ color: 'var(--v3-ink)' }}>{t.strong}</strong>
                      {t.tail}
                    </p>
                  </div>

                  <div
                    className="v3-mono text-[11px] pt-3"
                    style={{ borderTop: '1px solid var(--v3-line)', color: 'var(--v3-ink-3)' }}
                  >
                    {t.meta}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 10. V2-style Live Operational Status Strip (High-Contrast Anchor Band) + Full-Stack Bridge CTA */}
        <section id="diagnostics" className="space-y-6 scroll-mt-32">
          <div className="v3-anchor-panel rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div className="space-y-1">
                <div
                  className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: 'var(--v3-anchor-accent)' }}
                >
                  Current Operational Focus
                </div>
                <h2 className="v3-display text-xl sm:text-2xl font-bold" style={{ color: 'var(--v3-anchor-ink)' }}>
                  Araria &amp; Bihar Program Tracks
                </h2>
              </div>
              <span className="v3-mono text-[11px]" style={{ color: 'var(--v3-anchor-ink-3)' }}>
                Updated for Araria transfer
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {OPERATIONAL_STATUS.map((item) => (
                <div
                  key={item.name}
                  className="rounded-xl p-4 flex flex-col justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--v3-anchor-tile)',
                    border: '1px solid var(--v3-anchor-tile-border)',
                  }}
                >
                  <div className="space-y-1.5">
                    <div
                      className="v3-mono text-[10px] font-bold uppercase tracking-[0.12em]"
                      style={{
                        color: item.active ? 'var(--v3-anchor-accent)' : 'var(--v3-anchor-accent-2)',
                      }}
                    >
                      {item.status}
                    </div>
                    <h3 className="v3-display text-sm sm:text-base font-bold" style={{ color: 'var(--v3-anchor-ink)' }}>
                      {item.name}
                    </h3>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--v3-anchor-ink-2)' }}>
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Full-Stack Bridge CTA Banner */}
          <div className="v3-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <div
                className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: 'var(--v3-primary)' }}
              >
                From Fieldwork to Production Software
              </div>
              <h3 className="v3-display text-xl sm:text-2xl font-bold" style={{ color: 'var(--v3-ink)' }}>
                Explore the 10 Systems Built Around This Work
              </h3>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--v3-ink-2)' }}>
                See the offline VHSND cleaning pipeline, Matru Suraksha PWA, Sadar Hospital Araria
                portal, Ambient Clinical AI Scribe, and live commerce apps.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href={v3Href('/')}
                className="v3-btn-secondary inline-flex min-h-[42px] items-center px-4 text-xs"
              >
                Back to Home
              </Link>
              <Link
                href={v3Href('/work')}
                className="v3-btn-primary inline-flex min-h-[42px] items-center gap-1.5 px-5 text-xs"
              >
                <span>Explore 10 Systems</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Fullscreen Interactive Field Tour Modal */}
      <V3FieldTourModal open={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  );
}
