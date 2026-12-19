'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FolderKanban,
  HeartPulse,
  Home,
  Mail,
  MessageSquareText,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { v3Href } from '@/v3/lib/routes';
import { useV3Theme } from './V3ThemeProvider';
import { useV3CommandPalette } from './V3CommandPalette';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', path: '/', icon: Home },
  { id: 'work', label: 'Work', path: '/work', icon: FolderKanban },
  { id: 'health', label: 'Health', path: '/health', icon: HeartPulse },
  { id: 'ask', label: 'Ask AI', path: '/ask', icon: MessageSquareText },
  { id: 'contact', label: 'Contact', path: '/contact', icon: Mail },
] as const;

function isNavActive(pathname: string | null, itemPath: string): boolean {
  if (!pathname) return false;
  const href = v3Href(itemPath);
  if (itemPath === '/') {
    return pathname === href || pathname === `${href}/`;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function V3Nav() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useV3Theme();
  const { openPalette } = useV3CommandPalette();

  return (
    <>
      {/* Desktop Top Navigation Bar (56px flush via --v3-topbar-h — allows sticky Section Jump Nav to dock with 0px gap) */}
      <header
        className="hidden md:block fixed top-0 left-0 right-0 z-50 v3-glass"
        style={{
          height: 'var(--v3-topbar-h)',
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
        }}
      >
        <div className="v3-container flex h-full items-center justify-between gap-2 lg:gap-4">
          {/* Left: Brand */}
          <Link
            href={v3Href('/')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 group"
          >
            <span
              className="v3-mono inline-flex h-7 w-7 items-center justify-center rounded-md text-[11px] font-bold transition-transform group-hover:scale-105"
              style={{
                backgroundColor: 'var(--v3-primary)',
                color: 'var(--v3-primary-ink)',
              }}
            >
              AP
            </span>
            <span className="v3-display text-[13px] font-bold tracking-tight" style={{ color: 'var(--v3-ink)' }}>
              Aditya Pandey
            </span>
          </Link>

          {/* Center: 5 single-line links */}
          <nav aria-label="Primary navigation" className="flex items-center gap-0.5 lg:gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, item.path);
              return (
                <Link
                  key={item.id}
                  href={v3Href(item.path)}
                  className="whitespace-nowrap rounded-lg px-2 lg:px-3 py-1 text-[12px] lg:text-[13px] font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--v3-primary-soft)' : 'transparent',
                    color: active ? 'var(--v3-primary)' : 'var(--v3-ink-2)',
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Cmd+K, Theme Toggle, Get in Touch */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={openPalette}
              aria-label="Open command palette"
              data-testid="v3-cmdk-btn"
              className="v3-mono inline-flex h-[30px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors"
              style={{
                backgroundColor: 'var(--v3-bg-2)',
                border: '1px solid var(--v3-line-strong)',
                color: 'var(--v3-ink-3)',
              }}
            >
              <Search className="h-3 w-3" />
              <span className="hidden lg:inline">&#8984;K</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'cyberpunk'
                  ? 'Switch to Warm Archival Paper light theme'
                  : 'Switch to Deep Dev Terminal dark theme'
              }
              data-testid="v3-theme-toggle"
              className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-lg transition-colors"
              style={{
                backgroundColor: 'var(--v3-bg-2)',
                border: '1px solid var(--v3-line-strong)',
                color: 'var(--v3-ink-2)',
              }}
            >
              {theme === 'cyberpunk' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>

            <Link
              href={v3Href('/contact')}
              className="v3-btn-primary inline-flex h-[30px] items-center rounded-lg px-3 text-[11.5px] font-semibold whitespace-nowrap"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Top Bar (48px flush via --v3-topbar-h — keeps total sticky chrome compact with 0px gap) */}
      <header
        className="md:hidden fixed top-0 left-0 right-0 z-50 px-3 flex items-center justify-between v3-glass"
        style={{
          height: 'var(--v3-topbar-h)',
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
        }}
      >
        <Link href={v3Href('/')} className="flex items-center gap-2 min-h-[38px] whitespace-nowrap">
          <span
            className="v3-mono inline-flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold"
            style={{ backgroundColor: 'var(--v3-primary)', color: 'var(--v3-primary-ink)' }}
          >
            AP
          </span>
          <span className="v3-display text-[13px] font-bold tracking-tight" style={{ color: 'var(--v3-ink)' }}>
            Aditya Pandey
          </span>
        </Link>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={openPalette}
            aria-label="Open quick search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
            style={{ color: 'var(--v3-ink-2)' }}
          >
            <Search className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            data-testid="v3-mobile-theme-toggle"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
            style={{ color: 'var(--v3-ink-2)' }}
          >
            {theme === 'cyberpunk' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (56px inner row above safe-area inset so icons/labels never clip on real phones) */}
      <nav
        aria-label="Mobile navigation"
        data-testid="v3-mobile-bottom-bar"
        className="md:hidden fixed inset-x-0 bottom-0 z-[110] v3-mobile-bottom-bar"
      >
        <div className="grid h-[56px] w-full grid-cols-5 items-stretch px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(pathname, item.path);
            return (
              <Link
                key={item.id}
                href={v3Href(item.path)}
                aria-current={active ? 'page' : undefined}
                className="relative flex flex-col items-center justify-center gap-[3px] min-h-[48px] my-[4px] mx-[2px] rounded-xl transition-colors"
                style={{
                  backgroundColor: active ? 'var(--v3-primary-soft)' : 'transparent',
                  color: active ? 'var(--v3-primary)' : 'var(--v3-ink-2)',
                }}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-[4px] left-1/2 -translate-x-1/2 h-[2px] w-7 rounded-full"
                    style={{ backgroundColor: 'var(--v3-primary)' }}
                  />
                )}
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={active ? 2.3 : 1.8} />
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
