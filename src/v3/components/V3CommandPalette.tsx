'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Compass,
  FolderKanban,
  HeartPulse,
  Mail,
  MessageSquareText,
  Moon,
  Play,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { PORTFOLIO_SYSTEMS } from '@/lib/data/systems';
import { profile } from '@/lib/data/profile';
import { v3Href } from '@/v3/lib/routes';
import { useV3Theme } from './V3ThemeProvider';
import { useV3Preloader } from './V3Preloader';

interface CommandPaletteContextValue {
  open: boolean;
  openPalette: () => void;
  closePalette: () => void;
  togglePalette: () => void;
}

const CommandPaletteContext = createContext<CommandPaletteContextValue>({
  open: false,
  openPalette: () => {},
  closePalette: () => {},
  togglePalette: () => {},
});

export function useV3CommandPalette() {
  return useContext(CommandPaletteContext);
}

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Flagship Systems' | 'Actions';
  label: string;
  subtitle: string;
  keywords: string;
  icon: ReactNode;
  run: () => void;
}

export function V3CommandPaletteProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { theme, toggleTheme } = useV3Theme();
  const { replayPreloader } = useV3Preloader();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const openPalette = useCallback(() => {
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
  }, []);

  const closePalette = useCallback(() => {
    setOpen(false);
  }, []);

  const togglePalette = useCallback(() => {
    setOpen((prev) => {
      if (!prev) {
        setQuery('');
        setActiveIndex(0);
      }
      return !prev;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        togglePalette();
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        closePalette();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closePalette, open, togglePalette]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const go = (path: string) => {
      closePalette();
      router.push(v3Href(path));
    };

    const navItems: CommandItem[] = [
      {
        id: 'nav-home',
        group: 'Navigation',
        label: 'Home Overview',
        subtitle: 'Hero, Profile Dossier, Experience, Pipeline & Terminal',
        keywords: 'home start overview portfolio v3',
        icon: <Compass className="h-4 w-4" />,
        run: () => go('/'),
      },
      {
        id: 'nav-work',
        group: 'Navigation',
        label: 'Work & Production Systems (10)',
        subtitle: 'All full-stack, clinical AI, commerce, and data builds',
        keywords: 'work projects systems portfolio catalog code',
        icon: <FolderKanban className="h-4 w-4" />,
        run: () => go('/work'),
      },
      {
        id: 'nav-health',
        group: 'Navigation',
        label: 'Public Health Field Ledger',
        subtitle: '16,582 KM, 700+ ASHAs, 154 NQAS audits (Araria & Muzaffarpur)',
        keywords: 'health field bihar gandhi fellowship nqas asha piramal',
        icon: <HeartPulse className="h-4 w-4" />,
        run: () => go('/health'),
      },
      {
        id: 'nav-ask',
        group: 'Navigation',
        label: 'Ask AI Console',
        subtitle: 'Grounded RAG Q&A over resume, repos, and field metrics',
        keywords: 'ask ai chat rag groq assistant questions',
        icon: <MessageSquareText className="h-4 w-4" />,
        run: () => go('/ask'),
      },
      {
        id: 'nav-contact',
        group: 'Navigation',
        label: 'Contact & Direct Dispatch',
        subtitle: 'Send a message, copy email, or open Gmail / WhatsApp',
        keywords: 'contact hire email message whatsapp phone',
        icon: <Mail className="h-4 w-4" />,
        run: () => go('/contact'),
      },
    ];

    const projectItems: CommandItem[] = PORTFOLIO_SYSTEMS.slice(0, 6).map((sys) => ({
      id: `sys-${sys.slug}`,
      group: 'Flagship Systems',
      label: sys.title,
      subtitle: `${sys.categoryLabel} · ${sys.deploymentLabel}`,
      keywords: `${sys.slug} ${sys.title} ${sys.stack.join(' ')} ${sys.categoryLabel}`,
      icon: <Sparkles className="h-4 w-4" />,
      run: () => go(`/work/${sys.slug}`),
    }));

    const actionItems: CommandItem[] = [
      {
        id: 'act-theme',
        group: 'Actions',
        label: theme === 'cyberpunk' ? 'Switch to Warm Archival Paper Theme' : 'Switch to Deep Dev Terminal Theme',
        subtitle: 'Toggle light archival paper and dark emerald terminal palettes',
        keywords: 'theme dark light paper terminal color mode',
        icon: theme === 'cyberpunk' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
        run: () => {
          toggleTheme();
          closePalette();
        },
      },
      {
        id: 'act-replay',
        group: 'Actions',
        label: 'Replay V1 Opening Sequence',
        subtitle: 'Re-run the field data → clean outputs SVG animation',
        keywords: 'replay preloader animation intro svg v1',
        icon: <Play className="h-4 w-4" />,
        run: () => {
          closePalette();
          replayPreloader();
        },
      },
      {
        id: 'act-github',
        group: 'Actions',
        label: 'Open GitHub Profile',
        subtitle: profile.github.replace('https://', ''),
        keywords: 'github code repositories open source',
        icon: <ArrowUpRight className="h-4 w-4" />,
        run: () => {
          closePalette();
          window.location.assign(profile.github);
        },
      },
    ];

    return [...navItems, ...projectItems, ...actionItems];
  }, [closePalette, replayPreloader, router, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.label} ${item.subtitle} ${item.keywords}`.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
    }
  };

  return (
    <CommandPaletteContext.Provider value={{ open, openPalette, closePalette, togglePalette }}>
      {children}
      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-20 sm:pt-28"
          style={{ backgroundColor: 'rgba(5, 8, 15, 0.72)', backdropFilter: 'blur(8px)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          data-testid="v3-command-palette"
          onClick={closePalette}
        >
          <div
            className="w-full max-w-xl rounded-2xl overflow-hidden"
            style={{
              backgroundColor: 'var(--v3-bg-2)',
              border: '1px solid var(--v3-line-strong)',
              boxShadow: 'var(--v3-shadow-lg)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Input Row */}
            <div
              className="flex items-center gap-3 px-4 py-3.5"
              style={{ borderBottom: '1px solid var(--v3-line)' }}
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--v3-primary)' }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Jump to a page, project, or action…"
                aria-label="Search commands"
                className="w-full bg-transparent text-sm outline-none"
                style={{ color: 'var(--v3-ink)' }}
              />
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close command palette"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                style={{ color: 'var(--v3-ink-3)', backgroundColor: 'var(--v3-bg-3)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Result List */}
            <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm" style={{ color: 'var(--v3-ink-3)' }}>
                  No matching commands for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isSelected = idx === activeIndex;
                  const showGroup = idx === 0 || filtered[idx - 1].group !== item.group;
                  return (
                    <div key={item.id}>
                      {showGroup && (
                        <div
                          className="v3-mono px-3 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em]"
                          style={{ color: 'var(--v3-ink-4)' }}
                        >
                          {item.group}
                        </div>
                      )}
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={item.run}
                        className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors"
                        style={{
                          backgroundColor: isSelected ? 'var(--v3-primary-soft)' : 'transparent',
                          color: isSelected ? 'var(--v3-ink)' : 'var(--v3-ink-2)',
                        }}
                      >
                        <span
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: isSelected ? 'var(--v3-primary)' : 'var(--v3-bg-3)',
                            color: isSelected ? 'var(--v3-primary-ink)' : 'var(--v3-primary)',
                          }}
                        >
                          {item.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{item.label}</span>
                          <span className="block truncate text-xs" style={{ color: 'var(--v3-ink-3)' }}>
                            {item.subtitle}
                          </span>
                        </span>
                        {isSelected && (
                          <span
                            className="v3-mono text-[10px] uppercase tracking-wider shrink-0"
                            style={{ color: 'var(--v3-primary)' }}
                          >
                            Enter
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer hint */}
            <div
              className="v3-mono flex items-center justify-between px-4 py-2.5 text-[11px]"
              style={{
                borderTop: '1px solid var(--v3-line)',
                backgroundColor: 'var(--v3-bg)',
                color: 'var(--v3-ink-4)',
              }}
            >
              <span>&uarr;&darr; navigate &middot; Enter select</span>
              <span>ESC to close</span>
            </div>
          </div>
        </div>
      )}
    </CommandPaletteContext.Provider>
  );
}
