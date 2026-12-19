'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import {
  V3_THEME_STORAGE_KEY,
  getV3RouteDefaultTheme,
  isV3Theme,
  resolveV3Theme,
  toggleV3Theme,
  type V3Theme,
} from '@/v3/lib/theme';

interface V3ThemeContextValue {
  theme: V3Theme;
  routeDefault: V3Theme;
  isOverridden: boolean;
  toggleTheme: () => void;
  setTheme: (next: V3Theme) => void;
  resetToRouteDefault: () => void;
}

const V3ThemeContext = createContext<V3ThemeContextValue | null>(null);

export function V3ThemeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const routeDefault = getV3RouteDefaultTheme(pathname);
  const [override, setOverride] = useState<V3Theme | null>(null);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(V3_THEME_STORAGE_KEY);
      if (isV3Theme(saved)) {
        setOverride(saved);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const theme = resolveV3Theme(pathname, override);

  const persistOverride = useCallback((value: V3Theme | null) => {
    setOverride(value);
    try {
      if (value === null) {
        window.sessionStorage.removeItem(V3_THEME_STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(V3_THEME_STORAGE_KEY, value);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const setTheme = useCallback(
    (next: V3Theme) => {
      if (next === routeDefault) {
        persistOverride(null);
      } else {
        persistOverride(next);
      }
    },
    [persistOverride, routeDefault],
  );

  const toggleTheme = useCallback(() => {
    const next = toggleV3Theme(theme);
    setTheme(next);
  }, [setTheme, theme]);

  const resetToRouteDefault = useCallback(() => {
    persistOverride(null);
  }, [persistOverride]);

  const value = useMemo<V3ThemeContextValue>(
    () => ({
      theme,
      routeDefault,
      isOverridden: override !== null,
      toggleTheme,
      setTheme,
      resetToRouteDefault,
    }),
    [override, resetToRouteDefault, routeDefault, setTheme, theme, toggleTheme],
  );

  return (
    <V3ThemeContext.Provider value={value}>
      <div className="v3-root" data-v3-theme={theme}>
        {children}
      </div>
    </V3ThemeContext.Provider>
  );
}

export function useV3Theme(): V3ThemeContextValue {
  const ctx = useContext(V3ThemeContext);
  if (!ctx) {
    throw new Error('useV3Theme must be used inside V3ThemeProvider');
  }
  return ctx;
}
