'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Maximize2, X } from 'lucide-react';
import { getHomeFeaturedSystems } from '@/lib/workCatalog';
import { v3Href } from '@/v3/lib/routes';

export function V3SelectedSystems() {
  const featured = getHomeFeaturedSystems();
  const [lightbox, setLightbox] = useState<{ src: string; title: string; slug: string } | null>(
    null,
  );

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  return (
    <section id="systems" className="v3-section">
      <div className="v3-container space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span
              className="v3-mono text-[11px] font-semibold uppercase tracking-[0.18em] block"
              style={{ color: 'var(--v3-primary)' }}
            >
              02 &middot; Selected Production Systems
            </span>
            <h2
              className="v3-display v3-section-h2 font-bold tracking-tight"
              style={{ color: 'var(--v3-ink)' }}
            >
              Live Flagships in Production
            </h2>
          </div>

          <Link
            href={v3Href('/work')}
            className="v3-btn-secondary inline-flex min-h-[42px] items-center gap-2 px-4 text-xs self-start sm:self-auto"
          >
            <span>View All 10 Systems</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* V2-style strictly 3-in-a-row browser-framed preview cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {featured.map((sys) => (
            <article
              key={sys.slug}
              className="v3-card v3-card-interactive overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Browser Chrome Bar */}
                <div
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5"
                  style={{
                    backgroundColor: 'var(--v3-bg-3)',
                    borderBottom: '1px solid var(--v3-line)',
                  }}
                >
                  <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <span
                    className="v3-mono truncate text-[10.5px] font-medium"
                    style={{ color: 'var(--v3-ink-3)' }}
                  >
                    {sys.domain}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({ src: sys.previewImage, title: sys.title, slug: sys.slug })
                    }
                    aria-label={`Expand ${sys.title} preview`}
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors hover:opacity-80"
                    style={{ color: 'var(--v3-ink-2)' }}
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Aspect-16/10 Screenshot */}
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({ src: sys.previewImage, title: sys.title, slug: sys.slug })
                  }
                  className="group block relative w-full aspect-[16/10] overflow-hidden text-left"
                  style={{ backgroundColor: 'var(--v3-bg)' }}
                >
                  <img
                    src={sys.previewImage}
                    alt={sys.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span
                    className="v3-mono absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 py-2 text-[10.5px] font-semibold uppercase tracking-wider opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    style={{
                      backgroundColor: 'rgba(10, 14, 23, 0.8)',
                      color: '#f3f5f9',
                    }}
                  >
                    <Maximize2 className="h-3 w-3" />
                    Inspect Full Screen
                  </span>
                </button>

                {/* Metadata + Title + Tagline + 3-Metric Compact Strip */}
                <div className="p-5 space-y-3.5">
                  <div className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.12em]">
                    <span style={{ color: 'var(--v3-primary)' }}>{sys.rank}</span>
                    <span style={{ color: 'var(--v3-ink-4)' }}> &middot; </span>
                    <span style={{ color: 'var(--v3-ink-3)' }}>{sys.categoryLabel}</span>
                  </div>

                  <div className="space-y-1.5">
                    <h3
                      className="v3-display text-lg font-bold leading-snug"
                      style={{ color: 'var(--v3-ink)' }}
                    >
                      <Link href={v3Href(`/work/${sys.slug}`)} className="hover:underline">
                        {sys.title}
                      </Link>
                    </h3>
                    <p
                      className="text-xs sm:text-[13px] leading-relaxed line-clamp-2"
                      style={{ color: 'var(--v3-ink-2)' }}
                    >
                      {sys.tagline}
                    </p>
                  </div>

                  <div
                    className="grid grid-cols-3 gap-2 pt-2.5"
                    style={{ borderTop: '1px solid var(--v3-line)' }}
                  >
                    {sys.metrics.slice(0, 3).map((m) => (
                      <div key={m.label} className="min-w-0">
                        <div
                          className="v3-display text-sm sm:text-base font-extrabold tabular-nums truncate"
                          style={{ color: 'var(--v3-primary)' }}
                        >
                          {m.value}
                        </div>
                        <div
                          className="text-[10px] leading-tight truncate"
                          style={{ color: 'var(--v3-ink-3)' }}
                        >
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 2-Button Footer: Live Site + Details */}
              <div
                className="grid grid-cols-2 gap-2.5 px-5 py-3.5"
                style={{
                  backgroundColor: 'var(--v3-bg-3)',
                  borderTop: '1px solid var(--v3-line)',
                }}
              >
                {sys.liveUrl ? (
                  <a
                    href={sys.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="v3-btn-secondary inline-flex min-h-[38px] items-center justify-center gap-1.5 px-3 text-xs"
                  >
                    <span>Live Site</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    href={v3Href(`/work/${sys.slug}`)}
                    className="v3-btn-secondary inline-flex min-h-[38px] items-center justify-center gap-1.5 px-3 text-xs"
                  >
                    <span>Overview</span>
                  </Link>
                )}
                <Link
                  href={v3Href(`/work/${sys.slug}`)}
                  className="v3-btn-primary inline-flex min-h-[38px] items-center justify-center gap-1.5 px-3 text-xs"
                >
                  <span>Details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Preview Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[120] flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(5, 8, 15, 0.86)', backdropFilter: 'blur(8px)' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-2xl overflow-hidden"
            style={{
              backgroundColor: 'var(--v3-bg-2)',
              border: '1px solid var(--v3-line-strong)',
            }}
          >
            <div
              className="flex items-center justify-between gap-3 px-4 py-3"
              style={{ borderBottom: '1px solid var(--v3-line)' }}
            >
              <span className="v3-display text-sm font-bold truncate" style={{ color: 'var(--v3-ink)' }}>
                {lightbox.title}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={v3Href(`/work/${lightbox.slug}`)}
                  onClick={() => setLightbox(null)}
                  className="v3-btn-primary inline-flex h-8 items-center gap-1 px-3 text-xs"
                >
                  <span>Case Study</span>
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
              src={lightbox.src}
              alt={lightbox.title}
              className="w-full max-h-[75vh] object-contain"
              style={{ backgroundColor: 'var(--v3-bg)' }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
