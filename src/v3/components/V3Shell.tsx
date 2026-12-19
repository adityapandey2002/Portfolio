'use client';

import type { ReactNode } from 'react';
import { V3ThemeProvider } from './V3ThemeProvider';
import { V3PreloaderProvider } from './V3Preloader';
import { V3CommandPaletteProvider } from './V3CommandPalette';
import { V3ScrollProgress } from './V3ScrollProgress';
import { V3Cursor } from './V3Cursor';
import { V3Nav } from './V3Nav';
import { V3AiDrawer } from './V3AiDrawer';

export function V3Shell({ children }: { children: ReactNode }) {
  return (
    <V3ThemeProvider>
      <V3PreloaderProvider>
        <V3CommandPaletteProvider>
          {/* V1 Ambient Mesh Glow & Subtle Grain Texture */}
          <div className="v3-mesh-bg" aria-hidden="true" />
          <div className="v3-noise-overlay" aria-hidden="true" />

          <V3ScrollProgress />
          <V3Cursor />
          <V3Nav />

          <div
            className="relative"
            style={{ paddingTop: 'var(--v3-topbar-h)' }}
          >
            <main>{children}</main>
          </div>

          <V3AiDrawer />
        </V3CommandPaletteProvider>
      </V3PreloaderProvider>
    </V3ThemeProvider>
  );
}
