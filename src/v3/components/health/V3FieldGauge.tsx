'use client';

import { useEffect, useRef, useState } from 'react';

const KM_TOTAL = 16582;
const KM_MAX = 20000;

export function V3FieldGauge() {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const frac = KM_TOTAL / KM_MAX;
  const cx = 170;
  const cy = 150;
  const r = 76;
  const arcPath = `M ${cx - r},${cy} A ${r},${r} 0 0 1 ${cx + r},${cy}`;
  const ticks = Array.from({ length: 21 }, (_, i) => i * (KM_MAX / 20));
  const arcLen = Math.PI * r;
  const targetOffset = arcLen * (1 - frac);
  const needleAngle = revealed ? -90 + 180 * frac : -90;

  return (
    <div
      ref={ref}
      data-testid="v3-field-odometer"
      className="mx-auto flex w-full max-w-[360px] flex-col items-center gap-2"
    >
      <svg
        viewBox="0 0 340 176"
        className="h-auto w-full max-w-[330px]"
        role="img"
        aria-label="Analog field odometer gauge showing 16,582 kilometers out of 20,000 kilometers"
      >
        <defs>
          <linearGradient id="v3GaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--v3-accent)" />
            <stop offset="55%" stopColor="var(--v3-primary)" />
            <stop offset="100%" stopColor="var(--v3-cyan)" />
          </linearGradient>
        </defs>

        {ticks.map((v) => {
          const a = Math.PI - (v / KM_MAX) * Math.PI;
          const major = v % 1000 === 0;
          const rIn = r - (major ? 9 : 5);
          return (
            <line
              key={v}
              x1={cx + rIn * Math.cos(a)}
              y1={cy - rIn * Math.sin(a)}
              x2={cx + r * Math.cos(a)}
              y2={cy - r * Math.sin(a)}
              stroke={major ? 'var(--v3-ink-2)' : 'var(--v3-ink-4)'}
              strokeWidth={major ? 2 : 1}
            />
          );
        })}

        <path
          d={arcPath}
          fill="none"
          stroke="var(--v3-line-strong)"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.6"
        />

        <path
          d={arcPath}
          fill="none"
          stroke="url(#v3GaugeGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={arcLen}
          strokeDashoffset={revealed ? targetOffset : arcLen}
          style={{ transition: 'stroke-dashoffset 1200ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />

        {[0, 0.5, 1].map((f) => {
          const a = Math.PI - f * Math.PI;
          const rl = r - 22;
          return (
            <text
              key={f}
              x={cx + rl * Math.cos(a)}
              y={cy - rl * Math.sin(a) + 4}
              textAnchor="middle"
              fill="var(--v3-ink-3)"
              fontSize="11"
              className="v3-mono"
            >
              {Math.round((f * KM_MAX) / 1000)}k
            </text>
          );
        })}

        <g
          style={{
            transformOrigin: `${cx}px ${cy}px`,
            transform: `rotate(${needleAngle}deg)`,
            transition: 'transform 1300ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <line
            x1={cx}
            y1={cy}
            x2={cx}
            y2={cy - 50}
            stroke="var(--v3-accent)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>

        <circle cx={cx} cy={cy} r="7.5" fill="var(--v3-bg-3)" stroke="var(--v3-accent)" strokeWidth="2" />
        <circle cx={cx} cy={cy} r="2.5" fill="var(--v3-accent)" />
      </svg>

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-end gap-2 tabular-nums">
          <span
            className="v3-serif text-4xl sm:text-5xl font-bold leading-none tracking-tight"
            style={{ color: 'var(--v3-ink)' }}
          >
            {KM_TOTAL.toLocaleString('en-IN')}
          </span>
          <span
            className="mb-1 v3-mono text-[11px] font-semibold tracking-[0.28em]"
            style={{ color: 'var(--v3-ink-3)' }}
          >
            KM
          </span>
        </div>
        <span
          className="v3-mono text-[10px] uppercase tracking-[0.2em]"
          style={{ color: 'var(--v3-ink-4)' }}
        >
          field distance &middot; since jul 2025
        </span>
      </div>
    </div>
  );
}
