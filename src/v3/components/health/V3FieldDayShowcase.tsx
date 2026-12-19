'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Expand,
  MapPin,
  Pause,
  Play,
  Wrench,
  X,
} from 'lucide-react';
import { FIELD_DAY_CHAPTERS, SYSTEM_CADENCE } from './fieldDayData';

interface V3FieldDayShowcaseProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onOpenFullscreen: () => void;
}

export function V3FieldDayShowcase({
  isOpen,
  onOpen,
  onClose,
  onOpenFullscreen,
}: V3FieldDayShowcaseProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!isOpen || !autoPlay) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % FIELD_DAY_CHAPTERS.length);
    }, 5800);
    return () => window.clearInterval(timer);
  }, [isOpen, autoPlay]);

  const chapter = FIELD_DAY_CHAPTERS[activeIdx] ?? FIELD_DAY_CHAPTERS[0];

  const selectChapter = (idx: number) => {
    setAutoPlay(false);
    setActiveIdx(idx);
  };

  const openOnChapter = (idx: number) => {
    setActiveIdx(idx);
    setAutoPlay(false);
    onOpen();
  };

  return (
    <section
      id="day-in-field"
      data-testid="v3-day-in-field"
      data-open={isOpen ? 'true' : 'false'}
      className="space-y-5 scroll-mt-28"
    >
      {/* Collapsed Compact Launcher Strip (Default) */}
      {!isOpen ? (
        <div
          data-testid="v3-day-in-field-launcher"
          className="rounded-2xl p-5 sm:p-6 space-y-4 transition-colors"
          style={{
            backgroundColor: 'var(--v3-bg-2)',
            border: '1px solid var(--v3-line-strong)',
            boxShadow: 'var(--v3-shadow-sm)',
          }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: 'var(--v3-primary)' }}
                >
                  03 &middot; A Day in the Field
                </span>
                <span
                  className="v3-mono rounded-md px-2 py-0.5 text-[9.5px] uppercase tracking-[0.12em]"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    border: '1px solid var(--v3-line)',
                    color: 'var(--v3-ink-3)',
                  }}
                >
                  5 Daily Stops &middot; Weekly &amp; Monthly Cadence
                </span>
              </div>
              <h2
                className="v3-serif text-2xl sm:text-3xl font-bold leading-tight tracking-tight"
                style={{ color: 'var(--v3-ink)' }}
              >
                07:00 AM to 05:30 PM, <span className="v3-text-gradient">on the ground</span>
              </h2>
              <p className="max-w-2xl text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                Explore an actual Araria block visit from morning transit to evening ODK sync —
                plus how weekly Python cleaning and monthly DHSMRM review decks fit in.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpen}
                data-testid="v3-open-day-in-field"
                className="v3-btn-primary inline-flex h-[36px] items-center gap-2 rounded-lg px-4 text-xs font-semibold"
              >
                <span>Open Day in the Field</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenFullscreen}
                data-testid="v3-open-field-slideshow"
                className="v3-filter-chip !h-[36px] !px-3.5"
              >
                <Expand className="h-3.5 w-3.5" />
                <span>Slideshow</span>
              </button>
            </div>
          </div>

          {/* Interactive Mini Stop Previews (click any stop to open directly on that chapter) */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
            {FIELD_DAY_CHAPTERS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openOnChapter(idx)}
                className="group flex items-center gap-2.5 rounded-xl p-2 text-left transition-colors"
                style={{
                  backgroundColor: 'var(--v3-bg-3)',
                  border: '1px solid var(--v3-line)',
                }}
              >
                <img
                  src={item.image}
                  alt={item.shortLabel}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-9 w-12 shrink-0 rounded-md object-cover transition-transform duration-200 group-hover:scale-105"
                />
                <div className="min-w-0">
                  <div
                    className="v3-mono text-[9.5px] font-bold uppercase tracking-wider"
                    style={{ color: item.accent }}
                  >
                    {item.time}
                  </div>
                  <div
                    className="truncate text-[11px] font-bold leading-snug"
                    style={{ color: 'var(--v3-ink)' }}
                  >
                    {item.shortLabel}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Expanded Interactive Visual Storyboard */
        <div className="space-y-5">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="v3-mono text-[11px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: 'var(--v3-primary)' }}
                >
                  03 &middot; A Day in the Field
                </span>
                <span
                  className="v3-mono rounded-md px-2 py-0.5 text-[10px] uppercase tracking-[0.12em]"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    border: '1px solid var(--v3-line-strong)',
                    color: 'var(--v3-ink-3)',
                  }}
                >
                  Illustrative AI Field Photos &middot; Real Photos Coming Soon
                </span>
              </div>
              <h2
                className="v3-serif text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.08] tracking-tight"
                style={{ color: 'var(--v3-ink)' }}
              >
                07:00 AM to 05:30 PM, <span className="v3-text-gradient">on the ground</span>
              </h2>
              <p
                className="max-w-2xl text-sm sm:text-[15px] leading-relaxed"
                style={{ color: 'var(--v3-ink-2)' }}
              >
                What an actual daily Araria block visit looks like from morning transit to evening
                ODK sync &mdash; separated cleanly from weekly Python cleaning and monthly DHSMRM
                review cycles.
              </p>
            </div>

            {/* Playback + Fullscreen + Close Controls (Consistent Compact .v3-filter-chip sizing) */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                aria-label={autoPlay ? 'Pause day in the field cycle' : 'Auto-play day in the field cycle'}
                className="v3-filter-chip"
              >
                {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{autoPlay ? 'Auto' : 'Paused'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  selectChapter((activeIdx - 1 + FIELD_DAY_CHAPTERS.length) % FIELD_DAY_CHAPTERS.length)
                }
                aria-label="Previous field chapter"
                className="v3-filter-chip !w-[30px] !px-0"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => selectChapter((activeIdx + 1) % FIELD_DAY_CHAPTERS.length)}
                aria-label="Next field chapter"
                className="v3-filter-chip !w-[30px] !px-0"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={onOpenFullscreen}
                className="v3-filter-chip"
                data-active="true"
              >
                <Expand className="h-3 w-3" />
                <span>Slideshow</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                data-testid="v3-close-day-in-field"
                aria-label="Close day in the field section"
                className="v3-filter-chip"
              >
                <X className="h-3 w-3" />
                <span>Close</span>
              </button>
            </div>
          </div>

          {/* 5 Timestamp Chapter Selector Tabs */}
          <div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
            role="tablist"
            aria-label="Daily field routine chapters"
          >
            {FIELD_DAY_CHAPTERS.map((item, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`v3-field-chapter-${idx}`}
                  onClick={() => selectChapter(idx)}
                  className="relative overflow-hidden rounded-xl p-2.5 sm:p-3 text-left transition-all"
                  style={{
                    backgroundColor: active ? 'var(--v3-bg-2)' : 'var(--v3-bg-3)',
                    border: `1.5px solid ${active ? item.accent : 'var(--v3-line)'}`,
                    boxShadow: active ? 'var(--v3-shadow-sm)' : 'none',
                  }}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="v3-mono inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: active ? item.accent : 'var(--v3-ink-3)' }}
                    >
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{item.time}</span>
                    </span>
                    <span className="v3-mono text-[10px]" style={{ color: 'var(--v3-ink-4)' }}>
                      {item.stepNum}
                    </span>
                  </div>
                  <div
                    className="mt-1 text-xs sm:text-[13px] font-bold leading-snug"
                    style={{ color: 'var(--v3-ink)' }}
                  >
                    {item.shortLabel}
                  </div>

                  <div
                    className="mt-2 h-[2px] w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--v3-line)' }}
                  >
                    {active && (
                      <motion.span
                        key={`${activeIdx}-${autoPlay}`}
                        className="block h-full rounded-full"
                        style={{ backgroundColor: item.accent }}
                        initial={{ width: autoPlay ? '0%' : '100%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: autoPlay ? 5.6 : 0.3, ease: 'linear' }}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Main Visual Storyboard Card */}
          <div
            data-testid="v3-field-chapter-card"
            className="overflow-hidden rounded-2xl grid grid-cols-1 lg:grid-cols-12 transition-colors duration-300"
            style={{
              backgroundColor: 'var(--v3-bg-2)',
              border: `1.5px solid ${chapter.accent}`,
              boxShadow: 'var(--v3-shadow-md)',
            }}
          >
            {/* Left: 16:9 Documentary Field Photograph (all 5 mounted for instant zero-flash crossfade) */}
            <div
              className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[390px] overflow-hidden"
              style={{ backgroundColor: 'var(--v3-bg-3)' }}
            >
              {FIELD_DAY_CHAPTERS.map((item, idx) => (
                <img
                  key={item.id}
                  src={item.image}
                  alt={item.imageAlt}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  aria-hidden={idx !== activeIdx}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                    idx === activeIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                />
              ))}

              {/* Subtle gradient vignette for legible corner pills */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(12,14,18,0.42) 0%, rgba(12,14,18,0) 36%, rgba(12,14,18,0.58) 100%)',
                }}
                aria-hidden="true"
              />

              {/* Top-left Timestamp + Location Pill */}
              <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
                <span
                  className="v3-mono inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: 'rgba(12, 14, 18, 0.82)',
                    color: '#f8fafc',
                    border: '1px solid rgba(255,255,255,0.18)',
                  }}
                >
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  <span>{chapter.time}</span>
                </span>
                <span
                  className="v3-mono inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10.5px] font-semibold"
                  style={{
                    backgroundColor: 'rgba(12, 14, 18, 0.78)',
                    color: '#e2e8f0',
                    border: '1px solid rgba(255,255,255,0.14)',
                  }}
                >
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  <span>{chapter.location}</span>
                </span>
              </div>

              {/* Bottom-left step counter & Bottom-right placeholder notice */}
              <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                <span
                  className="v3-mono rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest"
                  style={{
                    backgroundColor: 'rgba(12, 14, 18, 0.78)',
                    color: '#f8fafc',
                  }}
                >
                  DAILY ROUTE &middot; {chapter.stepNum} / 0{FIELD_DAY_CHAPTERS.length}
                </span>
                <span
                  className="v3-mono rounded-md px-2 py-0.5 text-[9.5px] uppercase tracking-wider"
                  style={{
                    backgroundColor: 'rgba(12, 14, 18, 0.74)',
                    color: '#cbd5e1',
                  }}
                >
                  AI Preview &middot; Replaceable
                </span>
              </div>
            </div>

            {/* Right: Field Narrative, Ground Actions & Daily Tool */}
            <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div>
                  <div
                    className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: chapter.accent }}
                  >
                    {chapter.time} &middot; {chapter.shortLabel}
                  </div>
                  <h3
                    className="v3-serif mt-1 text-2xl sm:text-[26px] font-bold leading-tight"
                    style={{ color: 'var(--v3-ink)' }}
                  >
                    {chapter.title}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                  {chapter.summary}
                </p>

                <div className="space-y-2 pt-1">
                  <div
                    className="v3-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: 'var(--v3-ink-4)' }}
                  >
                    What Happens On Ground
                  </div>
                  <ul className="space-y-2">
                    {chapter.onGround.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs sm:text-[13px] leading-snug"
                        style={{ color: 'var(--v3-ink)' }}
                      >
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          style={{ color: chapter.accent }}
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div
                className="rounded-xl px-3.5 py-2.5 flex items-center gap-2.5"
                style={{
                  backgroundColor: 'var(--v3-bg-3)',
                  border: '1px solid var(--v3-line-strong)',
                }}
              >
                <Wrench className="h-4 w-4 shrink-0" style={{ color: chapter.accent }} aria-hidden="true" />
                <div className="min-w-0">
                  <div
                    className="v3-mono text-[9.5px] uppercase tracking-[0.14em]"
                    style={{ color: 'var(--v3-ink-4)' }}
                  >
                    Daily Tool Touched
                  </div>
                  <div className="text-xs font-bold truncate" style={{ color: 'var(--v3-ink)' }}>
                    {chapter.dailyTool}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Distinct Weekly & Monthly System Cadence Strip */}
          <div
            data-testid="v3-field-cadence-strip"
            className="rounded-2xl p-5 sm:p-6 space-y-4"
            style={{
              backgroundColor: 'var(--v3-bg-2)',
              border: '1px solid var(--v3-line-strong)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <CalendarClock
                  className="h-4 w-4 shrink-0"
                  style={{ color: 'var(--v3-primary)' }}
                  aria-hidden="true"
                />
                <span
                  className="v3-mono text-[11px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: 'var(--v3-ink)' }}
                >
                  Beyond the Daily Route &middot; Weekly &amp; Monthly Analytics Cadence
                </span>
              </div>
              <span className="v3-mono text-[10px]" style={{ color: 'var(--v3-ink-4)' }}>
                Synced daily &rarr; cleaned weekly &rarr; reviewed monthly
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SYSTEM_CADENCE.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl p-4 sm:p-5 space-y-3"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    border: '1px solid var(--v3-line)',
                    borderLeft: `3px solid ${item.accent}`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="v3-mono rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest"
                      style={{
                        backgroundColor: 'var(--v3-bg-2)',
                        border: `1px solid ${item.accent}`,
                        color: item.accent,
                      }}
                    >
                      {item.cadence} CADENCE
                    </span>
                  </div>
                  <h3 className="v3-serif text-lg font-bold leading-snug" style={{ color: 'var(--v3-ink)' }}>
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                    {item.detail}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.outputs.map((out) => (
                      <span
                        key={out}
                        className="v3-mono rounded-md px-2 py-0.5 text-[10px]"
                        style={{
                          backgroundColor: 'var(--v3-bg-2)',
                          border: '1px solid var(--v3-line)',
                          color: 'var(--v3-ink-3)',
                        }}
                      >
                        {out}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
