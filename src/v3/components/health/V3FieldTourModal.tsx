'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, MapPin, Wrench, X } from 'lucide-react';
import { FIELD_DAY_CHAPTERS } from './fieldDayData';

interface V3FieldTourModalProps {
  open: boolean;
  onClose: () => void;
}

export function V3FieldTourModal({ open, onClose }: V3FieldTourModalProps) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    setIdx(0);

    const timer = window.setInterval(() => {
      setIdx((prev) => {
        if (prev >= FIELD_DAY_CHAPTERS.length - 1) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 4500);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIdx((p) => Math.min(FIELD_DAY_CHAPTERS.length - 1, p + 1));
      if (e.key === 'ArrowLeft') setIdx((p) => Math.max(0, p - 1));
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const current = FIELD_DAY_CHAPTERS[idx] ?? FIELD_DAY_CHAPTERS[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="A day in the field visual slideshow"
      data-testid="v3-field-tour-modal"
      className="fixed inset-0 z-[120] flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto"
      style={{
        backgroundColor: 'rgba(10, 12, 16, 0.92)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        color: '#f8fafc',
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close field tour"
        className="fixed right-4 top-4 sm:right-6 sm:top-6 inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          color: '#f8fafc',
        }}
      >
        <X className="h-4 w-4" />
      </button>

      <div className="w-full max-w-4xl space-y-5">
        <div
          className="overflow-hidden rounded-2xl grid grid-cols-1 md:grid-cols-12"
          style={{
            backgroundColor: 'var(--v3-bg-2)',
            border: '1px solid var(--v3-line-strong)',
            color: 'var(--v3-ink)',
          }}
        >
          <div className="md:col-span-7 relative aspect-[16/10] md:aspect-auto md:min-h-[340px] overflow-hidden">
            {FIELD_DAY_CHAPTERS.map((step, sIdx) => (
              <img
                key={step.id}
                src={step.image}
                alt={step.imageAlt}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                aria-hidden={sIdx !== idx}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                  sIdx === idx ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              />
            ))}
            <span
              className="v3-mono absolute bottom-3 right-3 rounded-md px-2 py-0.5 text-[9.5px] uppercase tracking-wider"
              style={{
                backgroundColor: 'rgba(12, 14, 18, 0.78)',
                color: '#cbd5e1',
              }}
            >
              AI Preview &middot; Replaceable
            </span>
          </div>

          <div className="md:col-span-5 p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="v3-mono inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10.5px] font-bold"
                  style={{
                    backgroundColor: 'var(--v3-primary-soft)',
                    color: 'var(--v3-primary)',
                  }}
                >
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  <span>{current.time}</span>
                </span>
                <span
                  className="v3-mono inline-flex items-center gap-1 text-[10.5px]"
                  style={{ color: 'var(--v3-ink-3)' }}
                >
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  <span>{current.location}</span>
                </span>
              </div>

              <h3 className="v3-serif text-2xl font-bold leading-snug" style={{ color: 'var(--v3-ink)' }}>
                {current.title}
              </h3>

              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                {current.summary}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div
                className="rounded-lg px-3 py-2 flex items-center gap-2 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--v3-bg-3)',
                  border: '1px solid var(--v3-line)',
                  color: 'var(--v3-ink)',
                }}
              >
                <Wrench className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--v3-primary)' }} />
                <span>{current.dailyTool}</span>
              </div>

              <div className="v3-mono text-[10px] leading-relaxed" style={{ color: 'var(--v3-ink-4)' }}>
                Note: Python cleaning runs weekly; DHSMRM review decks are prepared monthly.
              </div>
            </div>
          </div>
        </div>

        {/* Progress + Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {FIELD_DAY_CHAPTERS.map((step, sIdx) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setIdx(sIdx)}
                aria-label={`Jump to ${step.time} ${step.shortLabel}`}
                className="h-2 flex-1 sm:w-12 rounded-full transition-all"
                style={{
                  backgroundColor:
                    sIdx <= idx ? 'var(--v3-primary)' : 'rgba(255, 255, 255, 0.22)',
                }}
              />
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIdx((p) => Math.max(0, p - 1))}
              disabled={idx === 0}
              className="v3-mono inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3.5 text-xs font-semibold disabled:opacity-40"
              style={{
                backgroundColor: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#f8fafc',
              }}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="v3-mono inline-flex min-h-[40px] items-center rounded-xl px-3.5 text-xs uppercase tracking-wider"
              style={{
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#cbd5e1',
              }}
            >
              Close
            </button>
            <button
              type="button"
              onClick={() =>
                idx === FIELD_DAY_CHAPTERS.length - 1
                  ? onClose()
                  : setIdx((p) => Math.min(FIELD_DAY_CHAPTERS.length - 1, p + 1))
              }
              className="v3-btn-primary inline-flex min-h-[40px] items-center gap-1 px-4 text-xs"
            >
              <span>{idx === FIELD_DAY_CHAPTERS.length - 1 ? 'Finish' : 'Next'}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
