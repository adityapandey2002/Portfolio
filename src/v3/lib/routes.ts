/**
 * Single route-prefix source of truth for the isolated V3 portfolio build.
 *
 * All internal V3 navigation, citations, command palette entries, and terminal
 * actions route through `v3Href`, so V3 runs self-contained under `/v3` today
 * without touching any existing V2 paths and can be promoted to `/` by changing
 * `V3_BASE` to `''` on a dedicated v3 branch.
 */
export const V3_BASE = '/v3';

export function isV3Path(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return pathname === '/v3' || pathname.startsWith('/v3/');
}

export function v3Href(path: string): string {
  if (!path) return V3_BASE || '/';
  if (/^(https?:|mailto:|tel:)/i.test(path)) return path;

  if (path.startsWith('#')) {
    return `${V3_BASE}${path}`;
  }

  if (path.startsWith('/#')) {
    return `${V3_BASE}${path.slice(1)}`;
  }

  if (path === '/') {
    return V3_BASE || '/';
  }

  if (V3_BASE && (path === V3_BASE || path.startsWith(`${V3_BASE}/`) || path.startsWith(`${V3_BASE}#`))) {
    return path;
  }

  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${V3_BASE}${normalized}`;
}

/**
 * Map a knowledge-base citation href (which uses canonical root paths like
 * `/work/biharkaswaad` or `/health`) into the active V3 namespace.
 */
export function toV3CitationHref(href: string): string {
  return v3Href(href);
}
