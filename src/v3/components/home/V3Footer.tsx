import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { profile } from '@/lib/data/profile';
import { v3Href } from '@/v3/lib/routes';

export function V3Footer() {
  return (
    <footer className="py-12" style={{ backgroundColor: 'var(--v3-bg-2)' }}>
      <div className="v3-container space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span
                className="v3-mono inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold"
                style={{ backgroundColor: 'var(--v3-primary)', color: 'var(--v3-primary-ink)' }}
              >
                AP
              </span>
              <span className="v3-display text-base font-bold" style={{ color: 'var(--v3-ink)' }}>
                Aditya Pandey
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed max-w-sm" style={{ color: 'var(--v3-ink-3)' }}>
              {profile.tagline}. Full-stack developer, public health data engineer, and Gandhi Fellow
              currently posted in Araria, Bihar.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3
              className="v3-mono text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: 'var(--v3-ink-3)' }}
            >
              Routes
            </h3>
            <ul className="space-y-1.5 text-sm">
              {[
                { label: 'Home Overview', path: '/' },
                { label: 'Work & 10 Systems', path: '/work' },
                { label: 'Health Field Ledger', path: '/health' },
                { label: 'Ask AI Console', path: '/ask' },
                { label: 'Contact Dispatch', path: '/contact' },
              ].map((lnk) => (
                <li key={lnk.path}>
                  <Link
                    href={v3Href(lnk.path)}
                    className="transition-colors hover:underline"
                    style={{ color: 'var(--v3-ink-2)' }}
                  >
                    {lnk.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3
              className="v3-mono text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: 'var(--v3-ink-3)' }}
            >
              External Profiles
            </h3>
            <ul className="space-y-1.5 text-sm">
              {[
                { label: 'GitHub — adityapandey2002', href: profile.github },
                { label: 'LinkedIn — Aditya Pandey', href: profile.linkedin },
                { label: 'Live Storefront — biharkaswaad.in', href: profile.liveSite },
              ].map((ext) => (
                <li key={ext.href}>
                  <a
                    href={ext.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:underline"
                    style={{ color: 'var(--v3-ink-2)' }}
                  >
                    <span>{ext.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" style={{ color: 'var(--v3-primary)' }} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 v3-mono text-[11px]"
          style={{
            borderTop: '1px solid var(--v3-line)',
            color: 'var(--v3-ink-4)',
          }}
        >
          <span>&copy; {new Date().getFullYear()} Aditya Pandey &middot; Araria &amp; Muzaffarpur, Bihar</span>
          <span>Portfolio V3 &middot; Press &#8984;K for quick search</span>
        </div>
      </div>
    </footer>
  );
}
