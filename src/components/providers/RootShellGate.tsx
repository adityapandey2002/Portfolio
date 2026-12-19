'use client';

import { usePathname } from 'next/navigation';
import { Providers } from '@/components/providers/Providers';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { MobileHeader } from '@/components/ui/MobileHeader';
import { MobileTabBar } from '@/components/ui/MobileTabBar';
import { DesktopNav } from '@/components/ui/DesktopNav';
import { AmbientBackground } from '@/components/three/AmbientBackground';
import { isV3Path } from '@/v3/lib/routes';

/**
 * Isolates the clean-slate `/v3` codebase from existing V2 global chrome
 * (header padding, V2 nav bars, V2 Three.js ambient background, and V2 theme provider)
 * while leaving every existing V2 route 100% untouched.
 */
export function RootShellGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (isV3Path(pathname)) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-surface dark:bg-surface-dark font-sans text-primary dark:text-on-surface pt-[var(--header-h)]">
      <ThemeProvider>
        <MobileHeader />
        <MobileTabBar />
        <DesktopNav />
        <AmbientBackground />
        <Providers>{children}</Providers>
      </ThemeProvider>
    </div>
  );
}
