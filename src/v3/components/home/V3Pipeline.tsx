'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Pause, Play, ShieldCheck } from 'lucide-react';
import { radar } from '@/lib/data/skills';
import { v3Href } from '@/v3/lib/routes';
import {
  computeScrollFillProgress,
  computeStaggeredRowProgress,
  easeOutCubic,
} from '@/v3/lib/scrollFill';

const BIG_PIPELINE_STAGES = [
  {
    key: 'FIELD',
    topLabel: 'BIHAR FIELD',
    name: 'Field',
    desc: '25 Araria & Muzaffarpur blocks, 700+ ASHA workers & 154 Sub-Centres.',
  },
  {
    key: 'COLLECT',
    topLabel: 'ODK · M-ASHA',
    name: 'Collect',
    desc: 'Offline-first ODK Collect forms, M-ASHA tablets & local Web Worker intake.',
  },
  {
    key: 'CLEAN',
    topLabel: 'PYTHON · 37 RULES',
    name: 'Clean',
    desc: 'Python + Pandas & 37 automated contradiction rules across 253 VHSND columns.',
  },
  {
    key: 'INSIGHT',
    topLabel: 'SQL · 21 METRICS',
    name: 'Insight',
    desc: 'SQL, Dash, Plotly & 14 district review charts that hold up under scrutiny.',
  },
  {
    key: 'DECISION',
    topLabel: 'MIS · ACTION',
    name: 'Decision',
    desc: 'Signed PPTX/DOCX decks & weekly MIS briefs on officers’ desks Monday morning.',
  },
] as const;

const RADAR_PROOF: Record<string, string> = {
  'Data Analysis': '252,170+ global indicators in India Dashboard & 118k+ scrubbed Bihar health survey rows.',
  'Field Ops / ODK': '700+ ASHA workers trained on M-ASHA and 154 Sub-Centres audited under NQAS across 25 blocks.',
  'Python & SQL': 'FastAPI ambient clinical AI scribe, Pandas ETL pipelines, and 11-index MySQL + PostgreSQL schemas.',
  'Full-Stack Dev': 'Production MERN/Next.js systems including biharkaswaad.in (29/29 Playwright E2E) & Araria Hospital.',
  'AI / ML Tools': 'Whisper-large-v3 + Silero VAD + Gemini 2.5 Flash clinical scribe & zero-cost local TF-IDF RAG.',
  DevOps: 'Docker Compose stacks, PM2 clustering, offline CSP build gates, and automated CI test suites.',
};

const COMPETENCY_GROUPS = [
  {
    num: '01',
    title: 'Field Leadership & Operations',
    score: 89,
    axisIdx: 1,
    skills: 'ASHA Mentoring · NQAS Audits · District Review Facilitation · Araria & Muzaffarpur Ops',
  },
  {
    num: '02',
    title: 'Health Data Engineering',
    score: 87,
    axisIdx: 0,
    skills: 'Python · Pandas · SQL / SQLite · ODK Central · 253-Column VHSND QC · Dash / Plotly',
  },
  {
    num: '03',
    title: 'Full-Stack Web Systems',
    score: 82,
    axisIdx: 3,
    skills: 'Next.js · React · TypeScript · Node.js · Express · MySQL · Razorpay HMAC · Playwright E2E',
  },
  {
    num: '04',
    title: 'Applied AI & Offline Tools',
    score: 78,
    axisIdx: 4,
    skills: 'Whisper-large-v3 · Silero VAD · Gemini Flash · Local TF-IDF RAG · Offline-First PWAs',
  },
] as const;

function withAlpha(color: string, alpha: number): string {
  const c = color.trim();
  if (/^#[0-9a-f]{6}$/i.test(c)) {
    return `${c}${Math.round(alpha * 255)
      .toString(16)
      .padStart(2, '0')}`;
  }
  return c;
}

function buildRadarPoints(values: number[], maxVal: number, cx: number, cy: number, radius: number) {
  return values
    .map((val, idx) => {
      const angle = (Math.PI * 2 * idx) / values.length - Math.PI / 2;
      const r = (val / maxVal) * radius;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function V3Pipeline() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const skillsRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const lockedStageRef = useRef<number | null>(null);
  const [selectedAxis, setSelectedAxis] = useState(0);
  const [activeComp, setActiveComp] = useState(0);
  const [inView, setInView] = useState(true);
  const [skillScroll, setSkillScroll] = useState(0);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = skillsRef.current;
    if (!el || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setSkillScroll(1);
      return;
    }

    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const next = computeScrollFillProgress(rect.top, window.innerHeight, 0.92, 0.22);
      setSkillScroll((prev) => (Math.abs(prev - next) < 0.004 ? prev : next));
    };

    const onScrollOrResize = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!inView) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let W = 800;
    let H = 200;
    let flow = 0;
    let frame = 0;
    let currentAutoStage = 0;

    const readColors = () => {
      const root = canvas.closest('.v3-root') ?? document.documentElement;
      const cs = getComputedStyle(root);
      return {
        primary: cs.getPropertyValue('--v3-primary').trim() || '#10b981',
        accent: cs.getPropertyValue('--v3-accent').trim() || '#f59e0b',
        cyan: cs.getPropertyValue('--v3-cyan').trim() || '#06b6d4',
        bg: cs.getPropertyValue('--v3-bg').trim() || '#0a0e17',
        ink: cs.getPropertyValue('--v3-ink').trim() || '#f3f5f9',
        ink3: cs.getPropertyValue('--v3-ink-3').trim() || '#8b97b0',
        ink4: cs.getPropertyValue('--v3-ink-4').trim() || '#626e87',
        line: cs.getPropertyValue('--v3-line-strong').trim() || 'rgba(255,255,255,0.16)',
      };
    };

    let colors = readColors();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.offsetWidth || 800;
      H = canvas.offsetHeight || 200;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = () => {
      frame++;
      if (frame % 24 === 0) colors = readColors();

      ctx.clearRect(0, 0, W, H);

      const isCompact = W < 560;
      const midY = H / 2 + 8;
      const pad = isCompact ? Math.max(32, W * 0.08) : Math.max(66, W * 0.075);
      const span = Math.max(100, W - pad * 2);
      const xs = BIG_PIPELINE_STAGES.map(
        (_, i) => pad + (span * i) / (BIG_PIPELINE_STAGES.length - 1),
      );
      const left = xs[0];
      const right = xs[xs.length - 1];

      const grad = ctx.createLinearGradient(left, 0, right, 0);
      grad.addColorStop(0, colors.primary);
      grad.addColorStop(0.5, colors.cyan);
      grad.addColorStop(1, colors.accent);

      // Subtle sine wave above track
      ctx.strokeStyle = withAlpha(colors.primary, 0.2);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = left; x <= right; x += 2) {
        const y =
          midY -
          (isCompact ? 34 : 46) -
          Math.sin((x + flow * 2) / 46) * (isCompact ? 6 : 9) -
          Math.sin((x + flow * 1.1) / 20) * (isCompact ? 3 : 4);
        if (x === left) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Base rail
      ctx.strokeStyle = colors.line;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left, midY);
      ctx.lineTo(right, midY);
      ctx.stroke();

      const autoStage = Math.floor(flow / 68) % BIG_PIPELINE_STAGES.length;
      if (!pausedRef.current && lockedStageRef.current === null && autoStage !== currentAutoStage) {
        currentAutoStage = autoStage;
        setActiveStage(autoStage);
      }
      const highlightIdx = lockedStageRef.current ?? currentAutoStage;

      // Active rail progress
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(left, midY);
      ctx.lineTo(xs[highlightIdx], midY);
      ctx.stroke();

      // Directional chevrons
      ctx.font = `600 ${isCompact ? 10 : 12}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < xs.length - 1; i++) {
        const mx = (xs[i] + xs[i + 1]) / 2;
        ctx.fillStyle = i < highlightIdx ? colors.primary : withAlpha(colors.ink4, 0.55);
        ctx.fillText('→', mx, midY - (isCompact ? 14 : 18));
      }

      // Data packets
      const particleCount = isCompact ? 6 : 10;
      for (let i = 0; i < particleCount; i++) {
        const px = left + ((flow * 1.3 + i * (span / particleCount)) % span);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, midY, isCompact ? 3 : 3.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stage nodes
      xs.forEach((x, i) => {
        const isActive = i === highlightIdx;
        const stage = BIG_PIPELINE_STAGES[i];

        if (isActive) {
          const pulseR = (isCompact ? 15 : 19) + Math.sin(flow * 0.08) * 2.5;
          ctx.strokeStyle = withAlpha(colors.primary, 0.35);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(x, midY, pulseR, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = isActive ? colors.primary : withAlpha(colors.ink4, 0.6);
        ctx.beginPath();
        ctx.arc(x, midY, isActive ? (isCompact ? 11 : 13) : isCompact ? 8 : 9.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = colors.bg;
        ctx.font = `700 ${isCompact ? 10 : 11}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i + 1), x, midY + 0.5);

        if (!isCompact) {
          ctx.fillStyle = isActive ? colors.primary : withAlpha(colors.ink3, 0.85);
          ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(stage.topLabel, x, midY - 28);
        }

        ctx.fillStyle = isActive ? colors.ink : withAlpha(colors.ink3, 0.85);
        ctx.font = `${isActive ? '700' : '600'} ${isCompact ? 9.5 : 11}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(stage.key, x, midY + (isCompact ? 26 : 32));
      });

      if (!reducedMotion && !pausedRef.current) {
        flow += 1.45;
      }
      if (!reducedMotion) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [inView]);

  const cx = 150;
  const cy = 140;
  const radius = 90;

  const axisPoints = radar.labels.map((label, idx) => {
    const angle = (Math.PI * 2 * idx) / radar.labels.length - Math.PI / 2;
    return {
      label,
      value: radar.data[idx],
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      lx: cx + Math.cos(angle) * (radius + 26),
      ly: cy + Math.sin(angle) * (radius + 20),
    };
  });

  const activeLabel = radar.labels[selectedAxis];
  const currentStage = BIG_PIPELINE_STAGES[activeStage];
  const radarEase = easeOutCubic(skillScroll);
  const animatedRadarValues = radar.data.map((val) => Math.max(val * (0.2 + 0.8 * radarEase), 4));

  return (
    <>
      {/* 04: Unified Pipeline DAG Container (V2 structure: Top Bar + Canvas + 5-col Strip + Attached Build Footer) */}
      <section id="pipeline" className="v3-section scroll-mt-24">
        <div ref={wrapRef} className="v3-container space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span
                className="v3-mono text-[11px] font-semibold uppercase tracking-[0.18em] block"
                style={{ color: 'var(--v3-primary)' }}
              >
                04 &middot; Data Architecture
              </span>
              <h2
                className="v3-display v3-section-h2 font-bold tracking-tight"
                style={{ color: 'var(--v3-ink)' }}
              >
                Raw data flows from{' '}
                <span className="v3-text-gradient">Field to Decision</span>
              </h2>
            </div>

            <Link
              href={v3Href('/work/vhsnd-pipeline')}
              className="v3-mono inline-flex items-center gap-1.5 text-xs font-semibold hover:underline shrink-0"
              style={{ color: 'var(--v3-primary)' }}
            >
              <span>Inspect VHSND Case Study</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div
            data-testid="v3-big-pipeline"
            className="v3-card overflow-hidden"
            onMouseLeave={() => {
              lockedStageRef.current = null;
            }}
          >
            {/* Unified Top Control Bar */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
              style={{
                backgroundColor: 'var(--v3-bg-3)',
                borderBottom: '1px solid var(--v3-line)',
              }}
            >
              <div className="v3-mono text-[11px] font-semibold tracking-[0.12em]">
                <span style={{ color: 'var(--v3-primary)' }}>
                  STAGE 0{activeStage + 1} / 0{BIG_PIPELINE_STAGES.length}
                </span>
                <span style={{ color: 'var(--v3-ink-4)' }}> &middot; </span>
                <span style={{ color: 'var(--v3-ink)' }}>{currentStage.name}</span>
              </div>

              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="v3-filter-chip"
              >
                {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                <span>{paused ? 'Resume Flow' : 'Pause Flow'}</span>
              </button>
            </div>

            {/* Canvas DAG */}
            <div className="px-4 sm:px-6 pt-3 pb-2" style={{ backgroundColor: 'var(--v3-bg)' }}>
              <canvas
                ref={canvasRef}
                data-testid="v3-pipeline-canvas"
                className="block h-[160px] w-full sm:h-[200px]"
                aria-label="Animated five-stage FIELD to COLLECT to CLEAN to INSIGHT to DECISION data pipeline"
              />
            </div>

            {/* Attached 5-Column Interactive Stage Selector Strip */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x"
              style={{
                borderTop: '1px solid var(--v3-line)',
                borderColor: 'var(--v3-line)',
              }}
            >
              {BIG_PIPELINE_STAGES.map((st, idx) => {
                const isAct = activeStage === idx;
                return (
                  <button
                    key={st.key}
                    type="button"
                    onMouseEnter={() => {
                      lockedStageRef.current = idx;
                      setActiveStage(idx);
                    }}
                    onFocus={() => {
                      lockedStageRef.current = idx;
                      setActiveStage(idx);
                    }}
                    onClick={() => {
                      lockedStageRef.current = idx;
                      setActiveStage(idx);
                    }}
                    className="p-4 text-left transition-colors"
                    style={{
                      backgroundColor: isAct ? 'var(--v3-primary-soft)' : 'transparent',
                      borderColor: 'var(--v3-line)',
                    }}
                  >
                    <div
                      className="v3-mono text-[10px] font-bold uppercase tracking-[0.14em]"
                      style={{ color: isAct ? 'var(--v3-primary)' : 'var(--v3-ink-4)' }}
                    >
                      0{idx + 1} &middot; {st.key}
                    </div>
                    <p
                      className="mt-1.5 text-[11.5px] leading-relaxed"
                      style={{ color: isAct ? 'var(--v3-ink)' : 'var(--v3-ink-2)' }}
                    >
                      {st.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Attached Production Build Footer (V2 unified architecture proof) */}
            <div
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 sm:p-6 items-center"
              style={{
                backgroundColor: 'var(--v3-bg-3)',
                borderTop: '1px solid var(--v3-line-strong)',
              }}
            >
              <div className="lg:col-span-5 space-y-1.5">
                <div
                  className="v3-mono inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em]"
                  style={{ color: 'var(--v3-primary)' }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Production Build &middot; AES-256-GCM Offline</span>
                </div>
                <h3 className="v3-display text-lg font-bold" style={{ color: 'var(--v3-ink)' }}>
                  VHSND &amp; PMSMA Survey Cleaning Pipeline
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--v3-ink-2)' }}>
                  Zero-upload browser Web Workers with an automated CSP build gate proving zero
                  outbound network calls for maternal-child health records.
                </p>
              </div>

              <div className="lg:col-span-4 grid grid-cols-4 gap-2 text-center">
                {[
                  { v: '253', l: 'Columns' },
                  { v: '37', l: 'Rules' },
                  { v: '212', l: 'Vitest' },
                  { v: '0', l: 'Uploads' },
                ].map((m) => (
                  <div
                    key={m.l}
                    className="rounded-xl px-2 py-2.5"
                    style={{
                      backgroundColor: 'var(--v3-bg-2)',
                      border: '1px solid var(--v3-line)',
                    }}
                  >
                    <div
                      className="v3-display text-base sm:text-lg font-extrabold tabular-nums"
                      style={{ color: 'var(--v3-primary)' }}
                    >
                      {m.v}
                    </div>
                    <div className="text-[10px]" style={{ color: 'var(--v3-ink-3)' }}>
                      {m.l}
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-3 flex flex-wrap lg:flex-col gap-2">
                <Link
                  href={v3Href('/work/vhsnd-pipeline')}
                  className="v3-btn-primary inline-flex min-h-[38px] items-center justify-center gap-1.5 px-3.5 text-xs"
                >
                  <span>Full Architecture</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <div className="flex items-center justify-center gap-3 text-[11px] v3-mono font-semibold">
                  <a
                    href="https://github.com/adityapandey2002/PIPELINE-FOR-VHSND-PMSMA/blob/main/docs/PIPELINE.md"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                    style={{ color: 'var(--v3-primary)' }}
                  >
                    <span>PIPELINE.md</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                  <a
                    href="https://github.com/adityapandey2002/PIPELINE-FOR-VHSND-PMSMA/blob/main/docs/DATA-MODEL.md"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                    style={{ color: 'var(--v3-ink-2)' }}
                  >
                    <span>DATA-MODEL.md</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 05: V2-style Competency Index (5/7 split: Radar Chart + 4 Scroll-Filled Ruler-Tick Bars) */}
      <section
        ref={skillsRef}
        id="skills-radar"
        data-scroll-progress={skillScroll.toFixed(3)}
        className="v3-section scroll-mt-24"
      >
        <div className="v3-container space-y-8">
          <div className="space-y-1.5">
            <span
              className="v3-mono text-[11px] font-semibold uppercase tracking-[0.18em] block"
              style={{ color: 'var(--v3-primary)' }}
            >
              05 &middot; Competency Index
            </span>
            <h2
              className="v3-display v3-section-h2 font-bold tracking-tight"
              style={{ color: 'var(--v3-ink)' }}
            >
              Verified Capability Profile
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 5 cols: SVG Radar + Selected Axis Proof Callout */}
            <div className="lg:col-span-5 v3-card p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="v3-display text-lg font-bold" style={{ color: 'var(--v3-ink)' }}>
                    6-Axis Radar
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--v3-ink-3)' }}>
                    Tap any axis or competency row to inspect proof
                  </p>
                </div>
                <span
                  className="v3-mono text-base font-bold tabular-nums"
                  style={{ color: 'var(--v3-primary)' }}
                >
                  {radar.data[selectedAxis]}%
                </span>
              </div>

              <div className="flex items-center justify-center py-1">
                <svg
                  viewBox="0 0 300 280"
                  className="w-full max-w-[280px] h-auto"
                  role="img"
                  aria-label="6-axis competency radar chart"
                >
                  {[0.33, 0.66, 1].map((scale) => (
                    <polygon
                      key={scale}
                      points={buildRadarPoints(
                        radar.labels.map(() => 100 * scale),
                        100,
                        cx,
                        cy,
                        radius,
                      )}
                      fill="none"
                      stroke="var(--v3-line-strong)"
                      strokeWidth="1"
                    />
                  ))}

                  {axisPoints.map((pt, idx) => (
                    <line
                      key={pt.label}
                      x1={cx}
                      y1={cy}
                      x2={pt.x}
                      y2={pt.y}
                      stroke={idx === selectedAxis ? 'var(--v3-primary)' : 'var(--v3-line)'}
                      strokeWidth={idx === selectedAxis ? '1.8' : '1'}
                    />
                  ))}

                  <polygon
                    points={buildRadarPoints(animatedRadarValues, 100, cx, cy, radius)}
                    fill="var(--v3-primary-soft)"
                    stroke="var(--v3-primary)"
                    strokeWidth="2"
                  />

                  {axisPoints.map((pt, idx) => {
                    const valRatio = animatedRadarValues[idx] / 100;
                    const px = cx + (pt.x - cx) * valRatio;
                    const py = cy + (pt.y - cy) * valRatio;
                    const isSel = idx === selectedAxis;
                    return (
                      <g key={pt.label} className="cursor-pointer" onClick={() => setSelectedAxis(idx)}>
                        <circle
                          cx={px}
                          cy={py}
                          r={isSel ? 6 : 4}
                          fill={isSel ? 'var(--v3-accent)' : 'var(--v3-primary)'}
                        />
                        <text
                          x={pt.lx}
                          y={pt.ly}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill={isSel ? 'var(--v3-primary)' : 'var(--v3-ink-3)'}
                          fontSize="9.5"
                          fontFamily="var(--v3-font-mono)"
                          fontWeight={isSel ? '700' : '500'}
                        >
                          {pt.label.split(' ')[0]}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div
                className="rounded-xl p-3.5 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--v3-bg-3)',
                  border: '1px solid var(--v3-line)',
                  color: 'var(--v3-ink-2)',
                }}
              >
                <span className="v3-mono font-bold" style={{ color: 'var(--v3-primary)' }}>
                  {activeLabel}:
                </span>{' '}
                {RADAR_PROOF[activeLabel]}
              </div>
            </div>

            {/* Right 7 cols: 4 Sculpted Interactive Competency Rows with 10% Ruler Ticks */}
            <div className="lg:col-span-7 v3-card overflow-hidden flex flex-col divide-y" style={{ borderColor: 'var(--v3-line)' }}>
              {COMPETENCY_GROUPS.map((grp, idx) => {
                const isSel = activeComp === idx;
                const rowProgress = computeStaggeredRowProgress(
                  skillScroll,
                  idx,
                  COMPETENCY_GROUPS.length,
                );
                const filledPct = Math.round(grp.score * rowProgress);
                return (
                  <button
                    key={grp.num}
                    type="button"
                    data-testid={`v3-capability-row-${idx}`}
                    data-bar-pct={filledPct}
                    onClick={() => {
                      setActiveComp(idx);
                      setSelectedAxis(grp.axisIdx);
                    }}
                    className="flex-1 w-full text-left px-6 py-5 flex flex-col justify-center gap-2.5 transition-colors"
                    style={{
                      backgroundColor: isSel ? 'var(--v3-primary-soft)' : 'transparent',
                      borderColor: 'var(--v3-line)',
                    }}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="flex items-baseline gap-2.5">
                        <span
                          className="v3-mono text-[11px] font-bold"
                          style={{ color: 'var(--v3-primary)' }}
                        >
                          {grp.num}
                        </span>
                        <span
                          className="v3-display text-base sm:text-lg font-bold"
                          style={{ color: 'var(--v3-ink)' }}
                        >
                          {grp.title}
                        </span>
                      </div>
                      <span
                        className="v3-mono text-sm font-bold tabular-nums"
                        style={{ color: isSel ? 'var(--v3-primary)' : 'var(--v3-ink)' }}
                      >
                        {filledPct}%
                      </span>
                    </div>

                    {/* Scroll-filled ruler-ticked progress bar */}
                    <div
                      className="relative h-2.5 w-full overflow-hidden rounded-full"
                      style={{
                        backgroundColor: 'var(--v3-bg-3)',
                        border: '1px solid var(--v3-line)',
                      }}
                    >
                      <div
                        className="h-full rounded-full transition-[width,background-color] duration-150 ease-out"
                        style={{
                          width: `${filledPct}%`,
                          background: isSel
                            ? 'var(--v3-primary)'
                            : 'linear-gradient(90deg, var(--v3-primary) 0%, var(--v3-accent) 100%)',
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          backgroundImage:
                            'repeating-linear-gradient(90deg, transparent 0 calc(10% - 1px), var(--v3-bg) calc(10% - 1px) 10%)',
                          opacity: 0.45,
                        }}
                      />
                    </div>

                    <p className="v3-mono text-[11px]" style={{ color: 'var(--v3-ink-3)' }}>
                      {grp.skills}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
