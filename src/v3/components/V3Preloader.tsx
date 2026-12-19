'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { V3_PRELOADER_SESSION_KEY } from '@/v3/lib/theme';

interface V3PreloaderContextValue {
  replayPreloader: () => void;
  isShowing: boolean;
}

const V3PreloaderContext = createContext<V3PreloaderContextValue>({
  replayPreloader: () => {},
  isShowing: false,
});

export function useV3Preloader() {
  return useContext(V3PreloaderContext);
}

const RAW_DOTS = [
  { cx: 74, cy: 76, r: 4.5, delay: '30ms' },
  { cx: 122, cy: 112, r: 3.5, delay: '70ms' },
  { cx: 66, cy: 162, r: 5, delay: '110ms' },
  { cx: 138, cy: 204, r: 4, delay: '150ms' },
  { cx: 88, cy: 244, r: 4.5, delay: '190ms' },
  { cx: 186, cy: 90, r: 3.5, delay: '95ms' },
  { cx: 192, cy: 158, r: 4, delay: '135ms' },
  { cx: 178, cy: 230, r: 3.5, delay: '175ms' },
];

const PIPELINE_PATHS = [
  { d: 'M 78 78 C 210 78, 300 148, 456 156', delay: '70ms', stroke: 'var(--v3-primary)' },
  { d: 'M 124 114 C 240 116, 325 152, 456 158', delay: '120ms', stroke: 'var(--v3-cyan)' },
  { d: 'M 70 162 C 200 162, 315 160, 456 160', delay: '165ms', stroke: 'var(--v3-primary)' },
  { d: 'M 140 204 C 250 202, 330 168, 456 163', delay: '205ms', stroke: 'var(--v3-accent)' },
  { d: 'M 92 244 C 215 244, 305 172, 456 166', delay: '245ms', stroke: 'var(--v3-cyan)' },
  { d: 'M 544 160 C 625 160, 665 160, 725 160', delay: '390ms', stroke: 'var(--v3-primary)' },
];

const DECISION_BARS = [
  { x: 744, h: 66, delay: '450ms', color: 'var(--v3-cyan)' },
  { x: 778, h: 98, delay: '505ms', color: 'var(--v3-primary)' },
  { x: 812, h: 128, delay: '560ms', color: 'var(--v3-primary)' },
  { x: 846, h: 154, delay: '615ms', color: 'var(--v3-primary)' },
  { x: 880, h: 180, delay: '670ms', color: 'var(--v3-accent)' },
  { x: 914, h: 204, delay: '725ms', color: 'var(--v3-accent)' },
];

const DURATION_MS = 1650;

export function V3PreloaderProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [pct, setPct] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const rafRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const cleanupTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const dismiss = useCallback(() => {
    cleanupTimers();
    setExiting(true);
    try {
      window.sessionStorage.setItem(V3_PRELOADER_SESSION_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    timeoutRef.current = window.setTimeout(() => {
      setVisible(false);
      setExiting(false);
    }, 220);
  }, [cleanupTimers]);

  const startSequence = useCallback(() => {
    cleanupTimers();
    setExiting(false);
    setPct(0);
    setRunKey((k) => k + 1);
    setVisible(true);

    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(100, Math.round((elapsed / DURATION_MS) * 100));
      setPct(progress);
      if (elapsed < DURATION_MS) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        dismiss();
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [cleanupTimers, dismiss]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const params = new URLSearchParams(window.location.search);
    const forceReplay = params.get('replay') === '1';

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(V3_PRELOADER_SESSION_KEY) === '1';
    } catch {
      alreadySeen = false;
    }

    if (forceReplay || !alreadySeen) {
      startSequence();
    }

    return cleanupTimers;
  }, [cleanupTimers, startSequence]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dismiss, visible]);

  return (
    <V3PreloaderContext.Provider value={{ replayPreloader: startSequence, isShowing: visible }}>
      {children}
      {visible && (
        <div
          key={runKey}
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio opening sequence"
          data-testid="v3-preloader"
          className={`fixed inset-0 z-[100] flex flex-col justify-between px-5 py-6 sm:px-10 sm:py-8 transition-opacity duration-300 ${
            exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          style={{
            backgroundColor: 'var(--v3-bg)',
            color: 'var(--v3-ink)',
          }}
        >
          {/* Ambient radial glow */}
          <div className="v3-mesh-bg" aria-hidden="true" />

          {/* Top Bar */}
          <div className="v3-container relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span
                className="v3-mono inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold"
                style={{
                  backgroundColor: 'var(--v3-primary-soft)',
                  color: 'var(--v3-primary)',
                  border: '1px solid var(--v3-primary-glow)',
                }}
              >
                AP
              </span>
              <span className="v3-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: 'var(--v3-ink-3)' }}>
                system analysis in progress
              </span>
            </div>
            <button
              type="button"
              onClick={dismiss}
              data-testid="v3-preloader-skip"
              className="v3-mono inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold uppercase tracking-widest transition-colors"
              style={{
                backgroundColor: 'var(--v3-bg-2)',
                border: '1px solid var(--v3-line-strong)',
                color: 'var(--v3-ink)',
              }}
            >
              <span>SKIP</span>
              <span aria-hidden="true">&rarr;</span>
            </button>
          </div>

          {/* Center SVG Data Pipeline + 3-Line Headline */}
          <div className="v3-container relative z-10 my-auto flex flex-col items-center justify-center gap-6">
            <svg
              viewBox="0 0 1000 320"
              className="w-full max-w-[min(92vw,1320px)] h-auto overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="v3CoreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--v3-primary)" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="var(--v3-primary)" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Stage labels */}
              <text x="128" y="34" textAnchor="middle" fill="var(--v3-ink-3)" fontSize="11" className="v3-mono" letterSpacing="2">
                RAW FIELD DATA
              </text>
              <text x="500" y="34" textAnchor="middle" fill="var(--v3-primary)" fontSize="11" className="v3-mono" letterSpacing="2">
                CLEAN PIPELINE
              </text>
              <text x="842" y="34" textAnchor="middle" fill="var(--v3-accent)" fontSize="11" className="v3-mono" letterSpacing="2">
                REAL DECISIONS
              </text>

              {/* Baseline guide for bars */}
              <line x1="732" y1="268" x2="956" y2="268" stroke="var(--v3-line-strong)" strokeWidth="1" />

              {/* Curved bezier paths */}
              {PIPELINE_PATHS.map((p, idx) => (
                <path
                  key={idx}
                  d={p.d}
                  fill="none"
                  stroke={p.stroke}
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="v3-anim-dash"
                  style={{ animationDelay: p.delay }}
                />
              ))}

              {/* Raw field dots on left */}
              {RAW_DOTS.map((dot, idx) => (
                <circle
                  key={idx}
                  cx={dot.cx}
                  cy={dot.cy}
                  r={dot.r}
                  fill={idx % 2 === 0 ? 'var(--v3-primary)' : 'var(--v3-accent)'}
                  className="v3-anim-dot"
                  style={{ animationDelay: dot.delay }}
                />
              ))}

              {/* Central AP Processing Core */}
              <circle cx="500" cy="160" r="76" fill="url(#v3CoreGlow)" />
              <circle
                cx="500"
                cy="160"
                r="44"
                fill="var(--v3-bg-2)"
                stroke="var(--v3-primary)"
                strokeWidth="2"
              />
              <circle
                cx="500"
                cy="160"
                r="56"
                fill="none"
                stroke="var(--v3-line-strong)"
                strokeDasharray="6 6"
                strokeWidth="1.2"
              />
              <text
                x="500"
                y="168"
                textAnchor="middle"
                fill="var(--v3-ink)"
                fontSize="24"
                fontWeight="700"
                className="v3-display"
                letterSpacing="2"
              >
                AP
              </text>

              {/* Rising decision bars on right */}
              {DECISION_BARS.map((bar, idx) => (
                <rect
                  key={idx}
                  x={bar.x}
                  y={268 - bar.h}
                  width="22"
                  height={bar.h}
                  rx="4"
                  fill={bar.color}
                  className="v3-anim-bar"
                  style={{ animationDelay: bar.delay }}
                />
              ))}
            </svg>

            {/* 3-line blur-to-sharp headline */}
            <div className="text-center space-y-1 max-w-2xl">
              <p
                className="v3-display v3-anim-title text-2xl sm:text-4xl font-bold tracking-tight leading-tight"
                style={{ animationDelay: '220ms', color: 'var(--v3-ink)' }}
              >
                Building data systems that turn
              </p>
              <p
                className="v3-display v3-anim-title text-2xl sm:text-4xl font-bold tracking-tight leading-tight"
                style={{ animationDelay: '340ms', color: 'var(--v3-ink-2)' }}
              >
                field work into
              </p>
              <p
                className="v3-display v3-anim-title text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight"
                style={{ animationDelay: '460ms', color: 'var(--v3-primary)' }}
              >
                real decisions.
              </p>
            </div>
          </div>

          {/* Bottom Progress Bar & Footer */}
          <div className="v3-container relative z-10 space-y-3">
            <div className="flex items-center justify-between text-[11px] v3-mono uppercase tracking-wider">
              <span style={{ color: 'var(--v3-ink-3)' }}>field data &rarr; clean outputs</span>
              <span className="tabular-nums font-semibold" style={{ color: 'var(--v3-primary)' }}>
                {pct}%
              </span>
            </div>
            <div
              className="h-1.5 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--v3-bg-3)' }}
            >
              <div
                className="h-full rounded-full transition-[width] duration-75"
                style={{
                  width: `${pct}%`,
                  background: 'linear-gradient(90deg, var(--v3-primary) 0%, var(--v3-accent) 100%)',
                }}
              />
            </div>
            <div className="flex items-center justify-between pt-1 text-[11px] v3-mono" style={{ color: 'var(--v3-ink-4)' }}>
              <span>pb &middot; portfolio of aditya pandey</span>
              <span>press ESC to skip</span>
            </div>
          </div>
        </div>
      )}
    </V3PreloaderContext.Provider>
  );
}
