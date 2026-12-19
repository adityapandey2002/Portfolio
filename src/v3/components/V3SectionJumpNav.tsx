'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { computeActiveSection, computeScrollProgress } from '@/lib/scrollSpy';

export interface V3JumpSection {
  id: string;
  num: string;
  label: string;
}

interface V3SectionJumpNavProps {
  sections: readonly V3JumpSection[];
  ariaLabel: string;
  layoutId: string;
  testId?: string;
  badgeLabel?: string;
  onSelectSection?: (id: string) => void;
}

/**
 * V3SectionJumpNav — sticky, accessible section index with live scroll-spy.
 *
 * Ports the V2 section accessibility bar across V3 Home, Work, and Health:
 * visible on both mobile and desktop, numbered landmarks, spring active highlight,
 * aria-current="location", horizontal auto-centering on narrow viewports, live
 * desktop section counter, and a bottom reading-progress bar.
 */
export function V3SectionJumpNav({
  sections,
  ariaLabel,
  layoutId,
  testId = 'v3-section-jump-nav',
  badgeLabel = 'Sections',
  onSelectSection,
}: V3SectionJumpNavProps) {
  const firstId = sections[0]?.id ?? '';
  const [activeId, setActiveId] = useState<string>(firstId);
  const [progress, setProgress] = useState<number>(0);
  const navRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const hasMountedRef = useRef(false);

  const sectionKey = useMemo(
    () => sections.map((s) => s.id).join('|'),
    [sections],
  );

  useEffect(() => {
    if (sections.length === 0) return;
    if (!sections.some((s) => s.id === activeId)) {
      setActiveId(sections[0].id);
    }
  }, [sectionKey, sections, activeId]);

  useEffect(() => {
    if (sections.length === 0) return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const positions = sections.flatMap((section) => {
        const el = document.getElementById(section.id);
        return el ? [{ id: section.id, top: el.getBoundingClientRect().top }] : [];
      });

      const isDesktop = window.innerWidth >= 768;
      const activationOffset = isDesktop ? 132 : 112;

      const nextActive = computeActiveSection(positions, {
        activationOffset,
        scrollY: window.scrollY || window.pageYOffset || 0,
        viewportHeight: window.innerHeight,
        documentHeight: document.documentElement.scrollHeight,
        fallbackToFirst: true,
      });

      if (nextActive) {
        setActiveId((prev) => (prev === nextActive ? prev : nextActive));
      }

      setProgress(
        computeScrollProgress(
          window.scrollY || window.pageYOffset || 0,
          window.innerHeight,
          document.documentElement.scrollHeight,
        ),
      );
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [sectionKey, sections]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    const container = listRef.current;
    const activeEl = itemRefs.current[activeId];
    if (!container || !activeEl) return;
    if (container.scrollWidth <= container.clientWidth) return;

    const targetLeft =
      activeEl.offsetLeft - container.clientWidth / 2 + activeEl.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeId]);

  if (sections.length === 0) return null;

  const activeIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === activeId),
  );
  const activeSection = sections[activeIndex] ?? sections[0];

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    onSelectSection?.(id);
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    setActiveId(id);

    const isDesktop = window.innerWidth >= 768;
    const visibleHeader = Array.from(document.querySelectorAll('header')).find(
      (h) => h.getBoundingClientRect().height > 0,
    );
    const headerHeight =
      visibleHeader?.getBoundingClientRect().height ?? (isDesktop ? 46 : 42);
    const jumpNavHeight =
      navRef.current?.getBoundingClientRect().height ??
      (isDesktop ? 42 : 38);
    // Subtract 1px so a jump to the section immediately below a mid-page sticky bar locks flush (0px gap)
    const stickyOffset = Math.max(0, Math.floor(headerHeight + jumpNavHeight) - 1);
    const top = Math.max(
      0,
      el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - stickyOffset,
    );

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });

    if (window.history?.replaceState) {
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      data-testid={testId}
      data-active-section={activeId}
      className="sticky z-40 w-full transition-colors"
      style={{
        top: 'var(--v3-topbar-h)',
        backgroundColor: 'var(--v3-glass-bg)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderTop: 'none',
        borderBottom: '1px solid var(--v3-line-strong)',
      }}
    >
      <div className="v3-container flex items-center justify-between gap-3 py-1 md:py-1.5">
        <div
          ref={listRef}
          className="v3-no-scrollbar relative flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5"
        >
          <span
            className="v3-mono inline-flex h-[26px] shrink-0 items-center gap-1 rounded-md px-2 text-[9.5px] font-bold uppercase tracking-[0.14em]"
            style={{
              backgroundColor: 'var(--v3-primary-soft)',
              border: '1px solid var(--v3-primary)',
              color: 'var(--v3-primary)',
            }}
          >
            <Compass className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{badgeLabel}</span>
          </span>

          {sections.map((section) => {
            const isActive = activeId === section.id;
            return (
              <a
                key={section.id}
                ref={(el) => {
                  itemRefs.current[section.id] = el;
                }}
                href={`#${section.id}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => handleJump(e, section.id)}
                className="relative inline-flex h-[26px] shrink-0 items-center whitespace-nowrap rounded-md px-2 sm:px-2.5 text-[10.5px] font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  border: `1px solid ${isActive ? 'var(--v3-primary)' : 'var(--v3-line-strong)'}`,
                  backgroundColor: isActive ? 'transparent' : 'var(--v3-bg-2)',
                  color: isActive ? 'var(--v3-primary-ink)' : 'var(--v3-ink-2)',
                  outlineColor: 'var(--v3-primary)',
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId={layoutId}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-[5px]"
                    style={{ backgroundColor: 'var(--v3-primary)' }}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span
                    className="v3-mono text-[9px] font-bold tabular-nums"
                    style={{
                      color: isActive ? 'var(--v3-primary-ink)' : 'var(--v3-primary)',
                      opacity: isActive ? 0.85 : 1,
                    }}
                  >
                    {section.num}
                  </span>
                  <span className="v3-display font-bold">{section.label}</span>
                </span>
              </a>
            );
          })}
        </div>

        {/* Live section indicator on desktop */}
        <div
          className="v3-mono hidden shrink-0 items-center gap-2 pl-3 text-[10px] font-bold uppercase tracking-[0.12em] md:flex"
          style={{
            borderLeft: '1px solid var(--v3-line-strong)',
            color: 'var(--v3-ink-3)',
          }}
        >
          <span className="tabular-nums" style={{ color: 'var(--v3-primary)' }}>
            {String(activeIndex + 1).padStart(2, '0')} / {String(sections.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true">&middot;</span>
          <span style={{ color: 'var(--v3-ink)' }}>{activeSection.label}</span>
        </div>
      </div>

      {/* Subtle bottom reading progress bar */}
      <div
        className="h-[2.5px] w-full"
        style={{ backgroundColor: 'var(--v3-line)' }}
        aria-hidden="true"
      >
        <div
          className="h-full transition-[width] duration-150 ease-out"
          style={{
            width: `${Math.round(progress * 100)}%`,
            backgroundColor: 'var(--v3-primary)',
          }}
        />
      </div>
    </nav>
  );
}
