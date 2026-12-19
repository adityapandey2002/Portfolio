export type V3Theme = 'cyberpunk' | 'light';

export const V3_THEME_STORAGE_KEY = 'v3-theme-override';
export const V3_PRELOADER_SESSION_KEY = 'v3-preloader-seen';

/**
 * Route-aware default theme matching the original V1 site (`f8cbb1d`):
 * - `/v3/health` (and `/health` if promoted to root) defaults to Warm Archival Field Paper (`light`).
 * - All other routes default to Deep Dev Terminal (`cyberpunk`).
 */
export function getV3RouteDefaultTheme(pathname: string | null | undefined): V3Theme {
  if (!pathname) return 'cyberpunk';
  const normalized = pathname.replace(/^\/v3(?=\/|$)/, '') || '/';
  if (normalized === '/health' || normalized.startsWith('/health/')) {
    return 'light';
  }
  return 'cyberpunk';
}

export function isV3Theme(value: unknown): value is V3Theme {
  return value === 'cyberpunk' || value === 'light';
}

export function resolveV3Theme(
  pathname: string | null | undefined,
  userOverride: V3Theme | null,
): V3Theme {
  return userOverride ?? getV3RouteDefaultTheme(pathname);
}

export function toggleV3Theme(current: V3Theme): V3Theme {
  return current === 'cyberpunk' ? 'light' : 'cyberpunk';
}
