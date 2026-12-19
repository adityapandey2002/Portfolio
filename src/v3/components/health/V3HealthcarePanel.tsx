'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, RotateCw } from 'lucide-react';

const BASE = 'https://india-dashboard-delta.vercel.app';
const EXPLORE = `${BASE}/explore?category=healthcare`;
const SKELETON_COUNT = 8;

const UNITS: Record<string, string> = {
  '0-100': 'score',
  '0-1': 'index',
  years: 'yrs',
  'per 1000': '/1k',
  'per 100k': '/100k',
};

type Item = {
  id: string;
  name: string;
  unit: string;
  description?: string;
  value: number | null;
  year: number | null;
  rank: number | null;
  total: number;
  percentile: number | null;
};

type Payload = { fetchedAt: string; source: string; items: Item[]; failed: string[] };
type State = 'loading' | 'ready' | 'error';

const fmt = (v: number | null) => {
  if (v == null || Number.isNaN(v)) return '—';
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
};

const unitLabel = (u: string) => UNITS[u] ?? u;
const pctOf = (p: number | null) => Math.max(0, Math.min(100, p ?? 0));

function Tile({ it }: { it: Item }) {
  const pct = pctOf(it.percentile);
  return (
    <a
      href={`${BASE}/indicator/${it.id}`}
      target="_blank"
      rel="noopener noreferrer"
      title={it.description}
      aria-label={`${it.name} — open full detail on India in the World`}
      className="group flex min-w-0 flex-col justify-between gap-3 p-4 transition-colors duration-200 lg:p-5"
      style={{ backgroundColor: 'var(--v3-bg-2)' }}
    >
      <span
        className="v3-mono text-[10px] uppercase leading-[1.45] tracking-[0.14em]"
        style={{ color: 'var(--v3-ink-3)' }}
      >
        {it.name}
      </span>

      <span className="block">
        <span className="flex items-baseline gap-1.5">
          <span
            className="v3-serif text-2xl sm:text-3xl font-bold leading-none tracking-tight tabular-nums transition-colors group-hover:opacity-80"
            style={{ color: 'var(--v3-ink)' }}
          >
            {fmt(it.value)}
          </span>
          <span
            className="v3-mono text-[10px] uppercase tracking-[0.14em]"
            style={{ color: 'var(--v3-ink-4)' }}
          >
            {unitLabel(it.unit)}
          </span>
        </span>

        <span
          className="mt-2.5 block h-1.5 overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--v3-bg-3)' }}
        >
          <span
            className="block h-full rounded-full transition-[width] duration-700"
            style={{
              width: `${pct}%`,
              backgroundColor: pct >= 50 ? 'var(--v3-primary)' : 'var(--v3-accent)',
            }}
          />
        </span>

        <span
          className="mt-2 flex items-center justify-between v3-mono text-[10px] uppercase tracking-[0.14em]"
          style={{ color: 'var(--v3-ink-4)' }}
        >
          <span>
            #{it.rank ?? '—'} / {it.total}
          </span>
          <span>{it.year ?? ''}</span>
        </span>
      </span>
    </a>
  );
}

export function V3HealthcarePanel() {
  const [state, setState] = useState<State>('loading');
  const [items, setItems] = useState<Item[]>([]);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let alive = true;
    setState('loading');
    (async () => {
      try {
        const res = await fetch(`/api/healthcare?r=${retry}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as Payload;
        if (!alive) return;
        setItems(json.items ?? []);
        setState(json.items?.length ? 'ready' : 'error');
      } catch (err) {
        if (alive && (err as Error)?.name !== 'AbortError') setState('error');
      }
    })();
    return () => {
      alive = false;
      controller.abort();
    };
  }, [retry]);

  const label = state === 'ready' ? 'LIVE' : state === 'loading' ? 'SYNCING' : 'RETRY';

  return (
    <div
      data-testid="v3-healthcare-panel"
      className="flex min-w-0 flex-1 flex-col"
      style={{ backgroundColor: 'var(--v3-bg-2)' }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 lg:px-5"
        style={{ borderBottom: '1px solid var(--v3-line)' }}
      >
        <span
          className="inline-flex items-center gap-2 v3-mono text-[10.5px] uppercase tracking-[0.18em]"
          style={{ color: 'var(--v3-ink-3)' }}
        >
          <span
            className={`h-2 w-2 rounded-full ${state !== 'error' ? 'v3-blip' : ''}`}
            style={{ backgroundColor: 'var(--v3-primary)' }}
          />
          <span>{label}</span>
          <span style={{ color: 'var(--v3-ink-4)' }}>&middot;</span>
          <span style={{ color: 'var(--v3-ink-4)' }}>Healthcare &middot; India in the world</span>
        </span>
        <a
          href={EXPLORE}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 v3-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] hover:underline"
          style={{ color: 'var(--v3-primary)' }}
        >
          <span>Full dashboard</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {state === 'loading' && (
        <div
          className="grid flex-1 animate-pulse grid-cols-2 gap-px sm:grid-cols-4"
          style={{ backgroundColor: 'var(--v3-line)' }}
          aria-hidden="true"
        >
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col justify-between gap-3 p-4 lg:p-5"
              style={{ backgroundColor: 'var(--v3-bg-2)' }}
            >
              <div className="h-2.5 w-3/4 rounded" style={{ backgroundColor: 'var(--v3-bg-3)' }} />
              <div className="space-y-2.5">
                <div className="h-7 w-1/3 rounded" style={{ backgroundColor: 'var(--v3-bg-3)' }} />
                <div className="h-1.5 w-full rounded-full" style={{ backgroundColor: 'var(--v3-bg-3)' }} />
                <div className="h-2.5 w-1/2 rounded" style={{ backgroundColor: 'var(--v3-bg-3)' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {state === 'ready' && (
        <div
          className="grid flex-1 grid-cols-2 gap-px sm:grid-cols-4"
          style={{ backgroundColor: 'var(--v3-line)' }}
        >
          {items.map((it) => (
            <Tile key={it.id} it={it} />
          ))}
        </div>
      )}

      {state === 'error' && (
        <div className="flex min-h-[220px] flex-1 items-center justify-center px-6 py-8 text-center">
          <div className="space-y-3 max-w-md">
            <p
              className="v3-mono text-[10.5px] uppercase tracking-[0.18em]"
              style={{ color: 'var(--v3-ink-3)' }}
            >
              Live data unavailable right now
            </p>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--v3-ink-4)' }}>
              Pulled fresh from India in the World on every load — the source is briefly out of reach.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setRetry((n) => n + 1)}
                className="v3-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3.5 v3-mono text-[10.5px] uppercase tracking-[0.16em]"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
              <a
                href={EXPLORE}
                target="_blank"
                rel="noopener noreferrer"
                className="v3-mono inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] hover:underline"
                style={{ color: 'var(--v3-primary)' }}
              >
                <span>Open full dashboard</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
